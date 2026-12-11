import { GrowthBook } from '@growthbook/growthbook'
import type { FieldResponsesV4 } from '@opengovsg/formsg-sdk'
import { featureFlags } from 'formsg-shared/constants/feature-flags'
import {
  BasicField,
  FormAuthType,
  FormCompatibilityOptions,
  FormFieldDto,
  FormLogic,
  FormResponseMode,
  FormWebhook,
  FormWorkflowStepDto,
  LogicDto,
  SubmittedApprovalStep,
  SubmittedNonApprovalStep,
  SubmittedStep,
  WorkflowEventType,
  WorkflowStatus,
} from 'formsg-shared/types'
import { getVisibleFieldIdsV4 } from 'formsg-shared/utils/flatten-v4-to-v1'
import { getMultirespondentSubmissionEditPath } from 'formsg-shared/utils/urls'
import { omit } from 'lodash'
import moment from 'moment'
import mongoose from 'mongoose'
import { err, errAsync, ok, okAsync, Result, ResultAsync } from 'neverthrow'
import Mail from 'nodemailer/lib/mailer'

import {
  Environment,
  FormFieldSchema,
  IAttachmentInfo,
  IMultirespondentSubmissionSchema,
  IPopulatedForm,
  IPopulatedMultirespondentForm,
  IWorkflowEvent,
  WebhookView,
} from '../../../../types'
import {
  MultirespondentSubmissionDto,
  SnapshottedFormDef,
} from '../../../../types/api'
import config, { isTest } from '../../../config/config'
import formsgSdk from '../../../config/formsg-sdk'
import {
  createLoggerWithLabel,
  CustomLoggerParams,
} from '../../../config/logger'
import { getMultirespondentPendingSubmissionModel } from '../../../models/pending_submission.server.model'
import { getMultirespondentSubmissionModel } from '../../../models/submission.server.model'
import { EmailType } from '../../../services/mail/mail.constants'
import {
  AutoreplyPdfGenerationError,
  MailSendError,
} from '../../../services/mail/mail.errors'
import MailService from '../../../services/mail/mail.service'
import { generateAutoreplyPdf } from '../../../services/mail/mail.utils'
import { transformMongoError } from '../../../utils/handle-mongo-error'
import { DatabaseError, PossibleDatabaseError } from '../../core/core.errors'
import {
  FormNotFoundError,
  FormRespondentSingleSubmissionValidationError,
} from '../../form/form.errors'
import * as FormService from '../../form/form.service'
import { isFormMultirespondent } from '../../form/form.utils'
import { WebhookPushToQueueError } from '../../webhook/webhook.errors'
import { WebhookFactory } from '../../webhook/webhook.factory'
import { getWebhookType, toConsumerType } from '../../webhook/webhook.service'
import { SnapshotRef } from '../../webhook/webhook.types'
import {
  buildMissingStepSubmittedEvents,
  buildStepSubmittedEvent,
  buildWorkflowEvent,
  getAddedAssignees,
  getEventsSinceLastSendBack,
  getStepOneSendBackRecipients,
} from '../../workflow-event/workflow-event.service'
import {
  AttachmentUploadError,
  ExpectedResponseNotFoundError,
  InvalidApprovalFieldTypeError,
  InvalidWorkflowTypeError,
  MissingSubmitterIdError,
  MrfAssigneeAlreadyAssignedError,
  MrfReminderInvalidWorkflowStepError,
  MrfReminderLimitReachedError,
  MrfReminderRecipientEmailsEmptyError,
  MrfSendBackClearFailedError,
  MrfSendBackInvalidStepError,
  MrfSubmissionStaleError,
  MrfWorkflowNotPendingError,
  MrfWorkflowStoppedError,
  ResponseModeError,
  SubmissionNotFoundError,
  SubmissionSaveError,
} from '../submission.errors'
import {
  logPreviousFormatSubmitterIdMatch,
  uploadAttachments,
} from '../submission.service'
import { AttachmentMetadata } from '../submission.types'
import {
  getMrfSubmissionWorkflowStatus,
  isAdminEmailPdfEnabled,
  isKeepV4ResponseFormatOn,
  shouldIncludeEmailJson,
} from '../submission.utils'
import { reportSubmissionResponseTime } from '../submissions.statsd-client'

import {
  SnapshotWriteError,
  V1ContentMappingError,
  V1SnapshotRequiredError,
} from './webhook/submission-snapshot.errors'
import {
  buildV1Snapshot,
  buildV4Snapshot,
} from './webhook/submission-snapshot.producer'
import {
  SubmissionSnapshot,
  SubmissionSnapshotV4,
} from './webhook/submission-snapshot.schema'
import { writeSnapshot } from './webhook/submission-snapshot.store'
import { encryptAndUploadAttachmentInV1 } from './webhook/v1-attachment.producer'
import {
  buildV1EncryptedContent,
  buildV1VerifiedContent,
} from './webhook/v1-content.producer'
import { assertStorageShapedKeySet } from './webhook/v1-payload'
import { buildWebhookFormFields } from './webhook/webhook-form-fields'
import {
  getWebhookPayloadPolicy,
  mrfVersionToContentFormat,
  resolveWebhookContentFormat,
} from './webhook/webhook-payload-policy'
import {
  reconstructMrfWebhookData,
  reconstructV1WebhookData,
} from './webhook/webhook-reconstruction'
import {
  resolveSnapshotWebhookView,
  SnapshotViewError,
} from './webhook/webhook-retry-view'
import {
  holdsV1FirstStepInvariant,
  shouldSendMrfWebhook,
  shouldWriteMrfSnapshot,
} from './webhook/webhook-send-eligibility'
import { isFixingStep } from './fix-step'
import { MultirespondentSubmissionContent } from './multirespondent-submission.types'
import {
  buildMrfResponseJson,
  extractEmailAnswersFromResponses,
  extractRespondentCopyEmailDatas,
  formatSubmittedStepTimestamp,
  getEmailFromResponses,
  getFormDelimiter,
  getQuestionAnswerPairsForMultipleFields,
  getResponsesDataFromMrfResponses,
  retrieveWorkflowStepEmailAddresses,
} from './multirespondent-submission.utils'
import * as stepToken from './step-token'

const logger = createLoggerWithLabel(module)

const writeStepSubmittedSnapshot = (
  deliveryV4SnapshotKey: string | undefined,
  buildSnapshot: () => SubmissionSnapshotV4,
): ResultAsync<string, SnapshotWriteError> =>
  deliveryV4SnapshotKey
    ? okAsync(deliveryV4SnapshotKey)
    : writeSnapshot(buildSnapshot()).map(({ key }) => key)
const MultirespondentSubmission = getMultirespondentSubmissionModel(mongoose)
const MultirespondentPendingSubmission =
  getMultirespondentPendingSubmissionModel(mongoose)
const appUrl =
  process.env.NODE_ENV === Environment.Dev
    ? config.app.feAppUrl
    : config.app.appUrl

const toPlainFormFields = (
  formFields: IPopulatedMultirespondentForm['form_fields'] | FormFieldDto[],
): FormFieldDto[] => JSON.parse(JSON.stringify(formFields)) as FormFieldDto[]

const toPlainFormLogics = (
  formLogics: IPopulatedMultirespondentForm['form_logics'] | FormLogic[],
): LogicDto[] => JSON.parse(JSON.stringify(formLogics)) as LogicDto[]

export type SavedMultirespondentSubmission = {
  submission: IMultirespondentSubmissionSchema & {
    _id: mongoose.Types.ObjectId
  }
  snapshot?: SubmissionSnapshot
}

/**
 * Builds the first step's V1 snapshot, uploading its V1 attachment copies.
 * Callers decide whether to store this snapshot to the V1 snapshots bucket.
 */
const buildFirstStepV1Snapshot = ({
  form,
  encryptedPayload,
  verifiedContentPlaintext,
  snapshotBase,
  useSharedAttachmentBucket,
  logMeta,
}: {
  form: IPopulatedMultirespondentForm
  encryptedPayload: MultirespondentSubmissionDto
  verifiedContentPlaintext?: Record<string, string>
  useSharedAttachmentBucket: boolean
  snapshotBase: Pick<
    SubmissionSnapshot,
    'formId' | 'submissionId' | 'submissionIndex' | 'workflowStep' | 'createdAt'
  >
  logMeta: CustomLoggerParams['meta']
}) => {
  const content = buildV1EncryptedContent({
    v4Responses: encryptedPayload.responses,
    formFields: toPlainFormFields(form.form_fields),
    formLogics: toPlainFormLogics(form.form_logics),
    formPublicKey: form.publicKey,
    myInfoReadOnlyFieldIds: encryptedPayload.myInfoReadOnlyFields ?? [],
    logMeta,
  })
  if (content.isErr()) return errAsync(content.error)
  const verified = buildV1VerifiedContent({
    verifiedContent: verifiedContentPlaintext,
    formPublicKey: form.publicKey,
    logMeta: {
      ...logMeta,
      formId: snapshotBase.formId,
      submissionId: snapshotBase.submissionId,
    },
  })
  if (verified.isErr()) return errAsync(verified.error)
  return encryptAndUploadAttachmentInV1({
    formId: String(form._id),
    responses: encryptedPayload.responses,
    formPublicKey: form.publicKey,
    useSharedAttachmentBucket,
    logMeta,
  }).map((attachments) =>
    buildV1Snapshot({
      ...snapshotBase,
      encryptedContent: content.value,
      verifiedContent: verified.value,
      attachmentMetadata: Object.fromEntries(attachments),
    }),
  )
}

export const checkFormIsMultirespondent = (
  form: IPopulatedForm,
): Result<IPopulatedMultirespondentForm, ResponseModeError> => {
  return isFormMultirespondent(form)
    ? ok(form)
    : err(
        new ResponseModeError(
          FormResponseMode.Multirespondent,
          form.responseMode,
        ),
      )
}

const checkIsStepApproval = (
  form: Pick<IPopulatedMultirespondentForm, 'workflow'>,
  zeroIndexedStepNumber: number,
): boolean => {
  return form.workflow && !!form.workflow[zeroIndexedStepNumber]?.approval_field
}

const checkIsFormApproval = (
  form: Pick<IPopulatedMultirespondentForm, 'workflow'>,
): boolean => {
  return (
    form.workflow &&
    form.workflow.map((step) => step.approval_field).filter(Boolean).length > 0
  )
}

const checkIsStepRejected = ({
  zeroIndexedStepNumber,
  form,
  responses,
}: {
  zeroIndexedStepNumber: number
  form: Pick<IPopulatedMultirespondentForm, 'workflow'>
  responses: FieldResponsesV4
}): Result<
  boolean,
  ExpectedResponseNotFoundError | InvalidApprovalFieldTypeError
> => {
  const currentStep = form.workflow[zeroIndexedStepNumber]
  if (!currentStep) {
    return ok(false)
  }
  const approvalFieldId = currentStep.approval_field
  const isApprovalStep = !!approvalFieldId

  if (!isApprovalStep) {
    return ok(false)
  }

  const approvalFieldResponse = responses[approvalFieldId]
  if (!approvalFieldResponse || !approvalFieldResponse.answer) {
    return err(new ExpectedResponseNotFoundError())
  }
  if (approvalFieldResponse.fieldType !== BasicField.YesNo) {
    return err(new InvalidApprovalFieldTypeError())
  }

  return ok((approvalFieldResponse.answer as { value: string }).value === 'No')
}

interface sendNextStepEmailProps {
  nextStepNumber: number
  form: Pick<IPopulatedMultirespondentForm, 'workflow'> & {
    form_fields: FormFieldSchema[] | FormFieldDto[]
  }
  formTitle: string
  responseUrl: string
  formId: string
  submissionId: string
  responses: FieldResponsesV4
  growthbook?: GrowthBook
  compatibilityOptions?: FormCompatibilityOptions
}

const sendNextStepEmail = ({
  nextStepNumber,
  form,
  formTitle,
  responseUrl,
  formId,
  submissionId,
  responses,
  growthbook,
  compatibilityOptions,
}: sendNextStepEmailProps): ResultAsync<
  true,
  InvalidWorkflowTypeError | MailSendError
> => {
  const logMeta = {
    action: 'sendNextStepEmail',
    formId: formId.toString(),
    submissionId,
    nextWorkflowStep: nextStepNumber,
  }

  const nextStep = form.workflow[nextStepNumber]
  if (!nextStep) {
    return okAsync(true)
  }

  const formQuestionAnswers = getQuestionAnswerPairsForMultipleFields({
    formFields: form.form_fields,
    responses,
    keepV4ResponseFormat: isKeepV4ResponseFormatOn(
      growthbook,
      compatibilityOptions?.emails?.prefixes,
    ),
  })

  return (
    // Step 1: Retrieve email addresses for current workflow step
    retrieveWorkflowStepEmailAddresses(form, nextStep, responses)
      .mapErr((error) => {
        logger.error({
          message: 'Failed to retrieve workflow step email addresses',
          meta: logMeta,
          error,
        })
        return error
      })
      // Step 2: send out next workflow step email
      .asyncAndThen((emails) => {
        if (emails.length <= 0) {
          logger.info({
            message: 'No destination email found for MRF next step email',
            meta: logMeta,
          })
          return okAsync(true)
        }
        return MailService.sendMRFWorkflowStepEmail({
          emails,
          formTitle,
          formId,
          responseId: submissionId,
          responseUrl,
          formQuestionAnswers,
        }).orElse((error) => {
          logger.error({
            message: 'Failed to send workflow email',
            meta: { ...logMeta, emails },
            error,
          })
          return errAsync(error)
        })
      })
  )
}

// RATIONALE: each reminder is logged on the submission, so this bounds how
// large a single submission's workflowEvents can grow.
export const MAX_REMINDERS_PER_STEP = 50

export const getPendingStepRecipientEmailsFromSubmittedStepsMeta = ({
  submissionId,
}: {
  submissionId: string
}): ResultAsync<
  { recipientEmails: string[]; reminderStepNumber: number },
  | DatabaseError
  | SubmissionNotFoundError
  | MrfReminderInvalidWorkflowStepError
  | MrfReminderLimitReachedError
  | MrfReminderRecipientEmailsEmptyError
> => {
  return getMultirespondentSubmission(submissionId).andThen(
    ({ workflow, workflowStep, submittedSteps, stoppedAt, workflowEvents }) => {
      if (stoppedAt) return errAsync(new MrfWorkflowStoppedError())

      const logMeta = {
        action: 'getPendingStepRecipientEmailsFromSubmittedStepsMeta',
        submissionId,
        submittedSteps,
      }

      const isPending =
        !!submittedSteps &&
        getMrfSubmissionWorkflowStatus(
          submittedSteps as SubmittedStep[],
          workflow.length,
          workflowStep,
        ) === WorkflowStatus.PENDING

      if (
        !isPending ||
        !submittedSteps ||
        isFixingStep({ workflowStep, submittedSteps })
      ) {
        logger.error({
          message:
            'Failed to find details for pending step to send mrf next step submission reminder email',
          meta: { ...logMeta, isPending },
        })
        return errAsync(new MrfReminderInvalidWorkflowStepError())
      }

      const reminderStepNumber = submittedSteps.length + 1
      const remindersSent = getEventsSinceLastSendBack(workflowEvents).filter(
        (event) =>
          event.type === WorkflowEventType.ReminderSent &&
          event.stepNumber === reminderStepNumber,
      ).length
      if (remindersSent >= MAX_REMINDERS_PER_STEP) {
        return errAsync(
          new MrfReminderLimitReachedError(MAX_REMINDERS_PER_STEP),
        )
      }

      const recipientEmails = Array.from(
        new Set([
          ...(submittedSteps.length > 0
            ? (submittedSteps[submittedSteps.length - 1]
                .nextStepRecipientEmails ?? [])
            : getStepOneSendBackRecipients(workflowEvents)),
          ...getAddedAssignees(workflowEvents, reminderStepNumber),
        ]),
      )

      if (recipientEmails.length === 0) {
        logger.error({
          message:
            'No recipient emails found to send mrf next step submission reminder email',
          meta: logMeta,
        })
        return errAsync(new MrfReminderRecipientEmailsEmptyError())
      }

      return okAsync({ recipientEmails, reminderStepNumber })
    },
  )
}

interface SendNextStepReminderEmailProps {
  senderEmail: string
  submissionId: string
  emails: string[]
  formTitle: string
  responseUrl: string
  formId: string
  reminderStepNumber: number
  remarks?: string
}

export const sendNextStepReminderEmail = ({
  senderEmail,
  submissionId,
  emails,
  responseUrl,
  formId,
  formTitle,
  reminderStepNumber,
  remarks,
}: SendNextStepReminderEmailProps) => {
  const logMeta = {
    action: 'sendNextStepReminderEmail',
    formId: formId.toString(),
    submissionId,
    recipientEmails: emails,
    reminderStepNumber,
    senderEmail,
  }

  logger.info({
    message: 'Sending reminder emails to pending step for MRF submission',
    meta: logMeta,
  })

  return MailService.sendMRFWorkflowStepEmail({
    emails,
    formId,
    formTitle,
    responseId: submissionId,
    responseUrl,
    adminAction: 'reminder',
    remarks,
  }).orElse((error) => {
    logger.error({
      message: 'Failed to send reminder workflow email',
      meta: { ...logMeta, emails },
      error,
    })
    return errAsync(error)
  })
}

const getEmailsToNotifyAboutMrfOutcome = ({
  form,
  responses,
  currentStepNumber,
  submissionId,
  workflowEvents,
}: {
  form: Pick<
    IPopulatedMultirespondentForm,
    | '_id'
    | 'emails'
    | 'stepOneEmailNotificationFieldId'
    | 'stepsToNotify'
    | 'workflow'
  > & {
    form_fields: FormFieldSchema[] | FormFieldDto[]
  }
  responses: FieldResponsesV4
  currentStepNumber: number
  submissionId: string
  workflowEvents?: IWorkflowEvent[]
}): Result<string[], InvalidWorkflowTypeError> => {
  const logMeta = {
    action: 'getMrfOutcomeEmailsToNotify',
    formId: form._id?.toString(),
    submissionId,
  }

  // Emails to notify under the 'Any email address you choose' setting
  const othersEmailsToNotify =
    form.emails && Array.isArray(form.emails) ? form.emails : []

  // Emails to notify under the 'An email address collected from an email field' setting
  const stepOneEmailNotificationFieldId = form.stepOneEmailNotificationFieldId
  const respondentInStepOneToNotify = stepOneEmailNotificationFieldId
    ? getEmailFromResponses(stepOneEmailNotificationFieldId, responses)
    : null

  const respondentInStepOneEmailToNotify = respondentInStepOneToNotify
    ? [respondentInStepOneToNotify]
    : []

  // Emails to notify under the 'People who are filling up a workflow step' setting
  const stepsToNotifyUpToCurrentStep = form.workflow.slice(
    1, // exclude first step since notification is indicated by `stepOneEmailNotificationFieldId`
    currentStepNumber + 1,
  )
  const validWorkflowStepsToNotify = (form.stepsToNotify ?? [])
    .map((stepId) =>
      stepsToNotifyUpToCurrentStep.find(
        (step) => step._id.toString() === stepId,
      ),
    )
    .filter(
      (workflowStep) => workflowStep !== undefined,
    ) as FormWorkflowStepDto[]

  const otherRespondentsInYourWorkflowEmailsToNotifyResult = Result.combine(
    validWorkflowStepsToNotify.flatMap((workflowStep) => {
      return retrieveWorkflowStepEmailAddresses(form, workflowStep, responses)
    }),
  ).map((emails) => emails.flat())

  if (otherRespondentsInYourWorkflowEmailsToNotifyResult.isErr()) {
    logger.error({
      message:
        'Failed to retrieve workflow step email addresses from non-step 1 workflow steps',
      meta: logMeta,
      error: otherRespondentsInYourWorkflowEmailsToNotifyResult.error,
    })
    return err(otherRespondentsInYourWorkflowEmailsToNotifyResult.error)
  }

  const otherRespondentsInYourWorkflowEmailsToNotify =
    otherRespondentsInYourWorkflowEmailsToNotifyResult.value
  const emailsToNotify = [
    ...othersEmailsToNotify,
    ...respondentInStepOneEmailToNotify,
    ...otherRespondentsInYourWorkflowEmailsToNotify,
  ]

  // Emails added to a notified step through Reassign
  const alreadyNotified = new Set(
    emailsToNotify.map((email) => email.toLowerCase()),
  )
  const reassignedEmailsToNotify = validWorkflowStepsToNotify
    .flatMap((workflowStep) =>
      getAddedAssignees(
        workflowEvents,
        form.workflow.indexOf(workflowStep) + 1,
      ),
    )
    .filter((email) => !alreadyNotified.has(email))

  return ok([...emailsToNotify, ...new Set(reassignedEmailsToNotify)])
}

const checkIsWorkflowCompleted = ({
  currentStepNumber,
  form,
  isRejected,
}: {
  currentStepNumber: number
  form: Pick<IPopulatedMultirespondentForm, 'workflow'>
  isRejected: boolean
}) => {
  const lastStepNumber = form.workflow.length - 1
  const isLastStepSubmitted = currentStepNumber === lastStepNumber

  return !form.workflow.length || isRejected || isLastStepSubmitted
}

const sendMrfOutcomeEmails = ({
  currentStepNumber,
  form,
  responses,
  latestSubmissionTimestamp,
  submissionId,
  isApproval = false,
  isRejected = false,
  attachments,
  pdfResult,
  growthbook,
  workflowEvents,
  isEmailJsonDisabled,
  compatibilityOptions,
}: {
  currentStepNumber: number
  form: Pick<
    IPopulatedMultirespondentForm,
    | '_id'
    | 'title'
    | 'emails'
    | 'metadata'
    | 'stepOneEmailNotificationFieldId'
    | 'stepsToNotify'
    | 'workflow'
  > & {
    form_fields: FormFieldSchema[] | FormFieldDto[]
    form_logics: IPopulatedMultirespondentForm['form_logics'] | FormLogic[]
  }
  responses: FieldResponsesV4
  latestSubmissionTimestamp: string
  submissionId: string
  isApproval?: boolean
  isRejected?: boolean
  attachments?: IAttachmentInfo[]
  pdfResult: ResultAsync<
    Mail.Attachment | undefined,
    AutoreplyPdfGenerationError
  >
  growthbook?: GrowthBook
  workflowEvents?: IWorkflowEvent[]
  isEmailJsonDisabled: boolean
  compatibilityOptions?: FormCompatibilityOptions
}): ResultAsync<
  true,
  InvalidWorkflowTypeError | MailSendError | AutoreplyPdfGenerationError
> => {
  const logMeta = {
    action: 'sendMrfOutcomeEmails',
    formId: form._id?.toString(),
    submissionId,
  }

  return (
    // Step 1: Fetch email address from all workflow steps that are selected to notify
    getEmailsToNotifyAboutMrfOutcome({
      form,
      responses,
      currentStepNumber,
      submissionId,
      workflowEvents,
    })
      .asyncAndThen((destinationEmails) => {
        return pdfResult
          .orElse(() => okAsync(undefined))
          .map((responsePdf) => {
            return {
              destinationEmails,
              responsePdf,
            }
          })
      })
      // Step 3: Send outcome emails based on type
      .andThen(({ destinationEmails, responsePdf }) => {
        if (!destinationEmails || destinationEmails.length <= 0) {
          logger.info({
            message: 'No destination email found for MRF outcome email',
            meta: logMeta,
          })
          return okAsync(true as const)
        }

        const isWorkflowCompleted = checkIsWorkflowCompleted({
          currentStepNumber,
          form,
          isRejected,
        })

        if (!isWorkflowCompleted) {
          return okAsync(true as const)
        }

        const formQuestionAnswers = getQuestionAnswerPairsForMultipleFields({
          formFields: form.form_fields,
          responses,
          keepV4ResponseFormat: isKeepV4ResponseFormatOn(
            growthbook,
            compatibilityOptions?.emails?.prefixes,
          ),
        })

        // TODO (formid-json): remove when Form ID in response JSON is GA
        const includeFormIdInResponseJson: boolean =
          growthbook?.getFeatureValue(featureFlags.formIdJson, false) ?? false

        const includeResponseJson = shouldIncludeEmailJson({
          growthbook,
          isEmailJsonDisabled,
        })

        const responseJson = includeResponseJson
          ? buildMrfResponseJson({
              formFields: form.form_fields,
              responses,
              formId: includeFormIdInResponseJson
                ? String(form._id)
                : undefined,
              responseId: submissionId,
              timestamp: latestSubmissionTimestamp,
              delimiter: getFormDelimiter(form.metadata),
              getVisibleFieldIds: () =>
                getVisibleFieldIdsV4({
                  v4Responses: responses,
                  formFields: toPlainFormFields(form.form_fields),
                  formLogics: toPlainFormLogics(form.form_logics ?? []),
                }),
              keepV4ResponseFormat: isKeepV4ResponseFormatOn(
                growthbook,
                compatibilityOptions?.json?.prefixes,
              ),
            })
          : undefined

        const emailAttachments = []
        emailAttachments.push(...(attachments ?? []))
        if (responsePdf) {
          emailAttachments.push(responsePdf)
        }

        if (isApproval) {
          return MailService.sendMrfApprovalEmail({
            emails: destinationEmails,
            formId: String(form._id),
            formTitle: form.title,
            responseId: submissionId,
            submissionId,
            timestamp: latestSubmissionTimestamp,
            isRejected,
            formQuestionAnswers,
            responseJson,
            attachments: emailAttachments,
            replyTo:
              extractEmailAnswersFromResponses(responses).join(', ') ||
              undefined,
          }).orElse((error) => {
            logger.error({
              message: 'Failed to send approval email',
              meta: {
                action: 'sendMrfApprovalEmail',
                formId: form._id,
                submissionId,
              },
              error,
            })
            return errAsync(error)
          })
        }

        return MailService.sendMrfWorkflowCompletionEmail({
          emails: destinationEmails,
          // With no steps this is the form's admin notification, and the bounce
          // handler only acts on that type, so the form still closes when every
          // recipient bounces, as a storage form would.
          emailType: form.workflow.length
            ? EmailType.WorkflowCompletion
            : EmailType.AdminResponse,
          formId: String(form._id),
          formTitle: form.title,
          responseId: submissionId,
          submissionId,
          timestamp: latestSubmissionTimestamp,
          formQuestionAnswers,
          responseJson,
          attachments: emailAttachments,
          replyTo:
            extractEmailAnswersFromResponses(responses).join(', ') || undefined,
        }).orElse((error) => {
          logger.error({
            message: 'Failed to send workflow completion email',
            meta: {
              action: 'sendMrfWorkflowCompletionEmail',
              formId: form._id,
              submissionId,
            },
            error,
          })
          return errAsync(error)
        })
      })
  )
}

const sendMrfRespondentCopyEmails = ({
  form,
  responses,
  submission,
  attachments,
  formFields,
  currentStepActiveFields,
  pdfResult,
  growthbook,
  compatibilityOptions,
}: {
  form: Pick<
    IPopulatedMultirespondentForm | SnapshottedFormDef,
    '_id' | 'title' | 'admin' | 'hasStatusTracker'
  > & {
    form_fields: FormFieldSchema[] | FormFieldDto[]
  }
  responses: FieldResponsesV4
  submission: IMultirespondentSubmissionSchema
  attachments?: IAttachmentInfo[]
  formFields: FormFieldSchema[] | FormFieldDto[]
  currentStepActiveFields: string[]
  pdfResult: ResultAsync<
    Mail.Attachment | undefined,
    AutoreplyPdfGenerationError
  >
  growthbook?: GrowthBook
  compatibilityOptions?: FormCompatibilityOptions
}): ResultAsync<
  true,
  InvalidWorkflowTypeError | MailSendError | AutoreplyPdfGenerationError
> => {
  const respondentCopyEmailDatas = extractRespondentCopyEmailDatas({
    responses,
    formFields,
    currentStepActiveFields,
  })
  // if no respondent copy email data, continue without sending any emails
  if (!respondentCopyEmailDatas) {
    return okAsync(true)
  }

  const submissionId: string = submission.id

  const latestSubmissionTimestamp = submission.submittedSteps
    ? moment(
        submission.submittedSteps[submission.submittedSteps.length - 1]
          .submittedAt,
      )
        .tz('Asia/Singapore')
        .format('ddd, DD MMM YYYY hh:mm:ss A')
    : ''

  const formQuestionAnswers = getQuestionAnswerPairsForMultipleFields({
    formFields: form.form_fields,
    responses,
    keepV4ResponseFormat: isKeepV4ResponseFormatOn(
      growthbook,
      compatibilityOptions?.emails?.prefixes,
    ),
  })

  return pdfResult
    .orElse(() => okAsync(undefined))
    .andThen((responsePdf) => {
      const recipientAttachments = [
        ...(attachments ?? []),
        ...(responsePdf ? [responsePdf] : []),
      ]
      return ResultAsync.combine(
        respondentCopyEmailDatas.map((autoReplyMailData) => {
          return MailService.sendRespondentCopyEmail({
            formId: form._id,
            formTitle: form.title,
            responseId: submissionId,
            timestamp: latestSubmissionTimestamp,
            attachments: autoReplyMailData.includeFormSummary
              ? recipientAttachments
              : [],
            autoReplyMailData,
            agencyName: form.admin.agency.fullName,
            hasStatusTracker: form.hasStatusTracker,
            ...(autoReplyMailData.includeFormSummary && {
              formQuestionAnswers,
            }),
          }).orElse((error) => {
            logger.error({
              message: 'Failed to send respondent copy email',
              meta: {
                action: 'sendMrfRespondentCopyEmail',
                formId: form._id,
                submissionId,
                autoReplyMailData,
              },
              error,
            })
            return okAsync(true) //continue even if one email fails
          })
        }),
      ).map(() => true) as ResultAsync<
        true,
        InvalidWorkflowTypeError | MailSendError | AutoreplyPdfGenerationError
      >
    })
}

const saveAttachmentsToDbIfExists = ({
  formId,
  attachments,
}: {
  formId: string
  attachments: MultirespondentSubmissionDto['attachments']
}): ResultAsync<AttachmentMetadata, AttachmentUploadError> => {
  return attachments
    ? uploadAttachments(formId, attachments)
    : okAsync(new Map<string, string>())
}

export const createMultiRespondentFormSubmission = ({
  form,
  encryptedPayload,
  verifiedContentPlaintext,
  logMeta,
  growthbook,
}: {
  form: IPopulatedMultirespondentForm
  encryptedPayload: MultirespondentSubmissionDto
  verifiedContentPlaintext?: Record<string, string>
  logMeta: CustomLoggerParams['meta']
  growthbook?: GrowthBook
}): ResultAsync<
  SavedMultirespondentSubmission,
  | AttachmentUploadError
  | SubmissionSaveError
  | SnapshotWriteError
  | V1ContentMappingError
> => {
  logMeta = {
    ...logMeta,
    action: 'createMultiRespondentFormSubmission',
  }

  return saveAttachmentsToDbIfExists({
    formId: form._id,
    attachments: encryptedPayload.attachments,
  })
    .andThen((attachmentMetadata) => {
      // Create Incoming Submission
      const {
        submissionPublicKey,
        encryptedSubmissionSecretKey,
        encryptedContent,
        verifiedContent,
        responseMetadata,
        version,
        mrfVersion,
        hashedSubmitterId,
        legacyHashedSubmitterId,
        stepTokenHash,
        encryptedStepToken,
      } = encryptedPayload

      const nextStepNumber = 1 // since current step is 0
      const nextStep =
        form.workflow.length >= 1 ? form.workflow[nextStepNumber] : null

      const nextStepRecipientEmailsResult = nextStep
        ? retrieveWorkflowStepEmailAddresses(
            form,
            nextStep,
            encryptedPayload.responses,
          )
        : undefined

      if (
        nextStepRecipientEmailsResult &&
        nextStepRecipientEmailsResult.isErr()
      ) {
        logger.error({
          message: 'Error occurred when retrieiving next step recipient emails',
          meta: logMeta,
          error: nextStepRecipientEmailsResult.error,
        })
      }

      const nextStepRecipientEmails =
        nextStep && nextStepRecipientEmailsResult
          ? nextStepRecipientEmailsResult.unwrapOr(undefined)
          : undefined

      const submittedStepMeta: SubmittedNonApprovalStep = {
        isApproval: false, // first step cannot be approval step
        submittedAt: new Date().toISOString(),
        nextStepRecipientEmails,
        submitterId: hashedSubmitterId,
      }

      // RATIONALE: Generate the submissionId up front so the S3 snapshot key can be built
      // BEFORE the row is persisted (Snapshot saves to S3 first ordering).
      const submissionObjectId = new mongoose.Types.ObjectId()

      const submissionContent: MultirespondentSubmissionContent & {
        _id: mongoose.Types.ObjectId
      } = {
        _id: submissionObjectId,
        form: form._id,
        authType: form.authType,
        myInfoFields: form.getUniqueMyInfoAttrs(),
        myInfoReadOnlyFields: encryptedPayload.myInfoReadOnlyFields,
        form_fields: form.form_fields,
        form_logics: form.form_logics,
        workflow: form.workflow,
        submissionPublicKey,
        encryptedSubmissionSecretKey,
        encryptedContent,
        verifiedContent,
        attachmentMetadata,
        version,
        workflowStep: 0,
        mrfVersion,
        submittedSteps: [submittedStepMeta],
        stepTokenHash,
        encryptedStepToken,
      }

      const webhook = form.webhook
      const webhookConsumerType = webhook?.url
        ? toConsumerType(getWebhookType(webhook.url))
        : 'generic'
      const webhookContentFormat = resolveWebhookContentFormat({
        webhookType: webhookConsumerType,
        webhookFormat: webhook?.webhookFormat,
      })
      const shouldSend =
        !!webhook?.url &&
        shouldSendMrfWebhook({
          webhookConsumerType,
          contentFormat: webhookContentFormat,
          isMrfWebhooksEnabled:
            growthbook?.isOn(featureFlags.enableMrfWebhooks) ?? false,
          workflowStepCount: form.workflow?.length ?? 0,
        })
      const shouldWriteSnapshot = shouldWriteMrfSnapshot({
        mrfVersion,
        shouldSend,
        isRetryEnabled: webhook?.isRetryEnabled,
        contentFormat: webhookContentFormat,
        submissionIndex: 0,
        logMeta,
      })

      const saveSubmission = async () => {
        if (form.isSingleSubmission && form.authType !== FormAuthType.NIL) {
          if (!hashedSubmitterId) {
            const missingSubmitterIdError = new MissingSubmitterIdError()
            logger.error({
              message:
                'Failed to find submitterId which is mandatory for isSingleSubmission enabled forms',
              meta: logMeta,
              error: missingSubmitterIdError,
            })
            return Promise.reject(missingSubmitterIdError)
          }
          const uniqueSavedSubmission =
            await MultirespondentSubmission.saveIfSubmitterIdIsUnique(
              form._id,
              hashedSubmitterId,
              0,
              submissionContent,
              legacyHashedSubmitterId,
            )
          if (!uniqueSavedSubmission) {
            await logPreviousFormatSubmitterIdMatch({
              formId: String(form._id),
              legacySubmitterId: legacyHashedSubmitterId,
              logMeta,
            })
            const formSingleSubmissionError =
              new FormRespondentSingleSubmissionValidationError()
            logger.error({
              message: formSingleSubmissionError.message,
              meta: logMeta,
              error: formSingleSubmissionError,
            })
            return Promise.reject(formSingleSubmissionError)
          }
          return uniqueSavedSubmission
        }
        const submission = new MultirespondentSubmission(submissionContent)
        return submission.save()
      }

      const snapshotBase = {
        formId: String(form._id),
        submissionId: String(submissionObjectId),
        submissionIndex: 0,
        workflowStep: 0,
        createdAt: submittedStepMeta.submittedAt,
      }

      const v4OnlyContent = {
        verifiedContent,
        attachmentMetadata: Object.fromEntries(attachmentMetadata ?? new Map()),
      }

      const isV1Snapshot =
        mrfVersion === 2 && shouldSend && webhookContentFormat === 'v1'

      const buildSnapshotForDelivery = (): ResultAsync<
        SubmissionSnapshot | undefined,
        V1ContentMappingError | AttachmentUploadError
      > => {
        if (isV1Snapshot) {
          return buildFirstStepV1Snapshot({
            form,
            encryptedPayload,
            verifiedContentPlaintext,
            logMeta,
            snapshotBase,
            useSharedAttachmentBucket:
              growthbook?.isOn(featureFlags.mrfV1AttachmentsSharedBucket) ??
              false,
          })
        }
        if (webhookContentFormat === 'v4' && shouldWriteSnapshot) {
          return okAsync(buildFirstStepV4Snapshot())
        }
        return okAsync(undefined)
      }

      const buildFirstStepV4Snapshot = () =>
        buildV4Snapshot({
          ...snapshotBase,
          ...v4OnlyContent,
          formFields: buildWebhookFormFields(
            form.form_fields,
            encryptedPayload.myInfoReadOnlyFields ?? [],
          ),
          encryptedContent,
          encryptedSubmissionSecretKey,
        })

      return buildSnapshotForDelivery().andThen((snapshot) => {
        const snapshotToWrite = shouldWriteSnapshot ? snapshot : undefined
        const writeSnapshotIfNeeded: ResultAsync<
          string | undefined,
          SnapshotWriteError
        > = snapshotToWrite
          ? writeSnapshot(snapshotToWrite).map(({ token, key }) => {
              submittedStepMeta.snapshotTokens = {
                [snapshotToWrite.contentFormat]: token,
              }
              return snapshotToWrite.contentFormat === 'v4' ? key : undefined
            })
          : okAsync(undefined)

        return writeSnapshotIfNeeded
          .andThen((deliveryV4Key) =>
            writeStepSubmittedSnapshot(deliveryV4Key, buildFirstStepV4Snapshot),
          )
          .andThen((snapshotKey) => {
            submissionContent.workflowEvents = [
              buildStepSubmittedEvent({
                stepNumber: 1,
                step: submittedStepMeta,
                snapshotKey,
              }),
            ]
            return ResultAsync.fromPromise(
              saveSubmission().then((submission) => ({
                submission,
                responseMetadata,
                snapshot,
              })),
              (error) => {
                if (
                  error instanceof FormRespondentSingleSubmissionValidationError
                ) {
                  return error
                }
                logger.error({
                  message: 'Multirespondent submission save error',
                  meta: logMeta,
                  error,
                })
                return new SubmissionSaveError()
              },
            )
          })
      })
    })
    .map(({ submission, responseMetadata, snapshot }) => {
      const submissionId = submission.id
      logger.info({
        message: 'Saved submission to MongoDB',
        meta: { ...logMeta, submissionId, responseMetadata },
      })

      // TODO 6395 make responseMetadata mandatory
      if (responseMetadata) {
        reportSubmissionResponseTime(responseMetadata, {
          mode: 'multirespodent',
          payment: 'false',
        })
      }

      return { submission, snapshot }
    })
}

/**
 * Saves an incoming payment-form submission as a *pending* submission: it is
 * only promoted to a real submission when the Stripe webhook confirms the
 * payment. Payment-enabled multirespondent forms are necessarily zero-step
 * (no next-step recipients) and cannot enforce single submission, so this is
 * a simpler variant of createMultiRespondentFormSubmission.
 */
export const createMultiRespondentFormPendingSubmission = ({
  form,
  encryptedPayload,
  verifiedContentPlaintext,
  paymentId,
  growthbook,
  logMeta,
}: {
  form: IPopulatedMultirespondentForm
  encryptedPayload: MultirespondentSubmissionDto
  verifiedContentPlaintext?: Record<string, string>
  paymentId: string
  growthbook?: GrowthBook
  logMeta: CustomLoggerParams['meta']
}): ResultAsync<
  IMultirespondentSubmissionSchema & { _id: mongoose.Types.ObjectId },
  | AttachmentUploadError
  | SubmissionSaveError
  | SnapshotWriteError
  | V1ContentMappingError
> => {
  logMeta = {
    ...logMeta,
    action: 'createMultiRespondentFormPendingSubmission',
  }

  return saveAttachmentsToDbIfExists({
    formId: form._id,
    attachments: encryptedPayload.attachments,
  }).andThen((attachmentMetadata) => {
    const {
      submissionPublicKey,
      encryptedSubmissionSecretKey,
      encryptedContent,
      verifiedContent,
      responseMetadata,
      version,
      mrfVersion,
      hashedSubmitterId,
      stepTokenHash,
      encryptedStepToken,
    } = encryptedPayload

    const submittedStepMeta: SubmittedNonApprovalStep = {
      isApproval: false, // first step cannot be approval step
      submittedAt: new Date().toISOString(),
      submitterId: hashedSubmitterId,
    }

    const submissionContent: MultirespondentSubmissionContent = {
      form: form._id,
      authType: form.authType,
      myInfoFields: form.getUniqueMyInfoAttrs(),
      myInfoReadOnlyFields: encryptedPayload.myInfoReadOnlyFields,
      form_fields: form.form_fields,
      form_logics: form.form_logics,
      workflow: form.workflow,
      submissionPublicKey,
      encryptedSubmissionSecretKey,
      encryptedContent,
      verifiedContent,
      attachmentMetadata,
      version,
      workflowStep: 0,
      mrfVersion,
      submittedSteps: [submittedStepMeta],
      stepTokenHash,
      encryptedStepToken,
      paymentId,
    }

    const pendingSubmission = new MultirespondentPendingSubmission(
      submissionContent,
    )

    const snapshotBase = {
      formId: String(form._id),
      submissionId: String(pendingSubmission._id),
      submissionIndex: 0,
      workflowStep: 0,
      createdAt: submittedStepMeta.submittedAt,
    }

    return buildFirstStepV1Snapshot({
      form,
      encryptedPayload,
      verifiedContentPlaintext,
      logMeta,
      snapshotBase,
      useSharedAttachmentBucket:
        growthbook?.isOn(featureFlags.mrfV1AttachmentsSharedBucket) ?? false,
    })
      .andThen(writeSnapshot)
      .andThen(({ token }) =>
        writeStepSubmittedSnapshot(undefined, () =>
          buildV4Snapshot({
            ...snapshotBase,
            formFields: buildWebhookFormFields(
              form.form_fields,
              encryptedPayload.myInfoReadOnlyFields ?? [],
            ),
            encryptedContent,
            encryptedSubmissionSecretKey,
            verifiedContent,
            attachmentMetadata: Object.fromEntries(
              attachmentMetadata ?? new Map(),
            ),
          }),
        ).map((snapshotKey) => ({ token, snapshotKey })),
      )
      .andThen(({ token, snapshotKey }) => {
        pendingSubmission.submittedSteps = [
          { ...submittedStepMeta, snapshotTokens: { v1: token } },
        ]
        pendingSubmission.workflowEvents = [
          buildStepSubmittedEvent({
            stepNumber: 1,
            step: submittedStepMeta,
            snapshotKey,
          }),
        ]
        return ResultAsync.fromPromise(pendingSubmission.save(), (error) => {
          logger.error({
            message: 'Multirespondent pending submission save error',
            meta: logMeta,
            error,
          })
          return new SubmissionSaveError()
        }).map((pendingSubmission) => {
          logger.info({
            message: 'Saved pending submission to MongoDB',
            meta: {
              ...logMeta,
              pendingSubmissionId: pendingSubmission.id,
              responseMetadata,
            },
          })

          if (responseMetadata) {
            reportSubmissionResponseTime(responseMetadata, {
              mode: 'multirespodent',
              payment: 'true',
            })
          }

          return pendingSubmission
        })
      })
  })
}

interface CheckIfRespondentFormSummaryIsRequiredArgs {
  responses: FieldResponsesV4
  formFields: FormFieldSchema[] | FormFieldDto[]
  currentStepActiveFields: string[]
}

const checkIfRespondentFormSummaryIsRequired = ({
  responses,
  formFields,
  currentStepActiveFields,
}: CheckIfRespondentFormSummaryIsRequiredArgs): boolean => {
  const respondentCopyEmailDatas = extractRespondentCopyEmailDatas({
    responses,
    formFields,
    currentStepActiveFields,
  })
  return (
    respondentCopyEmailDatas &&
    respondentCopyEmailDatas.some((emailData) => emailData.includeFormSummary)
  )
}

interface CheckIsWorkflowCompletionEmailPdfRequiredArgs {
  currentStepNumber: number
  form: Pick<
    IPopulatedMultirespondentForm,
    | '_id'
    | 'workflow'
    | 'emails'
    | 'stepsToNotify'
    | 'stepOneEmailNotificationFieldId'
  > & {
    form_fields: FormFieldSchema[] | FormFieldDto[]
  }
  responses: FieldResponsesV4
  isRejected: boolean
  submissionId: string
  growthbook?: GrowthBook
  workflowEvents?: IWorkflowEvent[]
}

const checkIsWorkflowCompletionEmailPdfRequired = ({
  currentStepNumber,
  form,
  responses,
  isRejected,
  submissionId,
  growthbook,
  workflowEvents,
}: CheckIsWorkflowCompletionEmailPdfRequiredArgs) => {
  const isGbFlagEnabled =
    isAdminEmailPdfEnabled({
      growthbook,
      formFields: form.form_fields as FormFieldSchema[],
    }) || isTest

  if (!isGbFlagEnabled) {
    return false
  }
  const isWorkflowCompleted = checkIsWorkflowCompleted({
    currentStepNumber,
    form,
    isRejected,
  })

  const hasEmailsToSendMrfOutcomeNotification =
    getEmailsToNotifyAboutMrfOutcome({
      form,
      responses,
      currentStepNumber,
      submissionId,
      workflowEvents,
    })

  return (
    isWorkflowCompleted &&
    hasEmailsToSendMrfOutcomeNotification.isOk() &&
    hasEmailsToSendMrfOutcomeNotification.value.length > 0
  )
}

type CheckIsPdfGenerationRequiredArgs = Omit<
  CheckIfRespondentFormSummaryIsRequiredArgs,
  'formFields'
> &
  CheckIsWorkflowCompletionEmailPdfRequiredArgs

const generatePdfAttachmentIfRequired = ({
  submission,
  form,
  responses,
  currentStepActiveFields,
  currentStepNumber,
  isRejected,
  growthbook,
  compatibilityOptions,
}: CheckIsPdfGenerationRequiredArgs & {
  submission: IMultirespondentSubmissionSchema
  compatibilityOptions?: FormCompatibilityOptions
  form: Pick<
    IPopulatedMultirespondentForm,
    | '_id'
    | 'title'
    | 'workflow'
    | 'emails'
    | 'stepsToNotify'
    | 'stepOneEmailNotificationFieldId'
  > & {
    form_fields: FormFieldSchema[] | FormFieldDto[]
  }
}): ResultAsync<Mail.Attachment | undefined, AutoreplyPdfGenerationError> => {
  const submissionId = submission.id

  const isRespondentCopyPdfRequired = checkIfRespondentFormSummaryIsRequired({
    responses,
    formFields: form.form_fields,
    currentStepActiveFields,
  })
  const isWorkflowCompletionEmailPdfRequired =
    checkIsWorkflowCompletionEmailPdfRequired({
      currentStepNumber,
      form,
      responses,
      isRejected,
      submissionId,
      growthbook,
      workflowEvents: submission.workflowEvents,
    })

  if (!isRespondentCopyPdfRequired && !isWorkflowCompletionEmailPdfRequired) {
    return okAsync(undefined)
  }

  const responsesData = getResponsesDataFromMrfResponses({
    formFields: form.form_fields,
    responses,
    keepV4ResponseFormat: isKeepV4ResponseFormatOn(
      growthbook,
      compatibilityOptions?.emails?.prefixes,
    ),
  })

  const autoReplyData = {
    refNo: submissionId,
    formTitle: form.title,
    submissionDateTime: submission.created ?? new Date(),
    responsesData,
    formUrl: `${config.app.appUrl}/${form._id}`,
  }

  const pdfResult = generateAutoreplyPdf(autoReplyData)
    .map((pdfBuffer) => ({
      filename: `RefNo ${submissionId}.pdf`,
      content: Buffer.copyBytesFrom(pdfBuffer),
    }))
    .mapErr((error) => {
      logger.error({
        message:
          'Failed to include required PDF attachment for email notifications',
        meta: {
          action: 'generatePdfAttachmentIfRequired',
          submissionId,
          formId: form._id,
          formResponseMode: FormResponseMode.Multirespondent,
          isRespondentCopyPdfRequired,
          isWorkflowCompletionEmailPdfRequired,
        },
        error,
      })
      return error
    })

  return pdfResult
}

const resolveInitialV1View = ({
  submission,
  liveView,
  snapshot,
  snapshotRef,
  pendingSubmissionId,
  logMeta,
}: {
  submission: IMultirespondentSubmissionSchema
  liveView: WebhookView
  snapshot?: SubmissionSnapshot
  snapshotRef: SnapshotRef
  pendingSubmissionId?: string
  logMeta: CustomLoggerParams['meta']
}): ResultAsync<WebhookView, SnapshotViewError | V1SnapshotRequiredError> => {
  // Payment confirmation runs after the submit request has ended. Read the
  // required V1 snapshot using the token carried over from pending.
  if (submission.paymentId) {
    return resolveSnapshotWebhookView({
      liveView,
      submissionId: String(submission._id),
      pendingSubmissionId,
      snapshotRef,
      submittedStepSnapshotTokens: submission.submittedSteps?.map(
        (step) => step.snapshotTokens,
      ),
    })
  }
  if (snapshot?.contentFormat === 'v1') {
    return okAsync({
      data: reconstructV1WebhookData({ liveData: liveView.data, snapshot }),
    })
  }
  return errAsync(
    new V1SnapshotRequiredError(undefined, {
      ...logMeta,
      submissionIndex: snapshotRef.submissionIndex,
      snapshotContentFormat: snapshot?.contentFormat,
    }),
  )
}

const sendMrfInitialWebhookIfEligible = ({
  submission,
  snapshot,
  pendingSubmissionId,
  webhookUrl,
  webhookFormat,
  workflowStepCount,
  isRetryEnabled,
  growthbook,
  logMeta,
  errorMessage = 'Multirespondent submission webhook error',
}: {
  submission: IMultirespondentSubmissionSchema
  snapshot?: SubmissionSnapshot
  /** Id the first step's snapshot is stored under for payment submissions. */
  pendingSubmissionId?: string
  webhookUrl: string
  webhookFormat: FormWebhook['webhookFormat']
  workflowStepCount: number
  isRetryEnabled: boolean
  growthbook?: GrowthBook
  logMeta: CustomLoggerParams['meta']
  errorMessage?: string
}): void => {
  const webhookConsumerType = toConsumerType(getWebhookType(webhookUrl))

  const shouldSend = shouldSendMrfWebhook({
    webhookConsumerType,
    contentFormat: resolveWebhookContentFormat({
      webhookType: webhookConsumerType,
      webhookFormat,
    }),
    isMrfWebhooksEnabled:
      growthbook?.isOn(featureFlags.enableMrfWebhooks) ?? false,
    workflowStepCount,
  })
  if (!shouldSend) {
    return
  }

  logger.info({
    message: 'Sending initial webhook for multirespondent submission',
    meta: { ...logMeta, webhookConsumerType },
  })

  const submissionIndex = (submission.submittedSteps?.length ?? 1) - 1

  // For V3 legacy, we load from the live row without a reconstructing from snapshot.
  if (mrfVersionToContentFormat(submission.mrfVersion) === 'v3') {
    WebhookFactory.sendInitialWebhook(
      submission,
      webhookUrl,
      isRetryEnabled,
    ).mapErr((error) => {
      logger.error({
        message: errorMessage,
        meta: logMeta,
        error,
      })
    })
    return
  }

  ResultAsync.fromPromise(
    submission.getWebhookView(),
    () => new DatabaseError(),
  )
    .andThen((liveView) => {
      const policy = getWebhookPayloadPolicy({
        webhookType: webhookConsumerType,
        webhookFormat,
        logMeta,
      })

      const send = (
        data: WebhookView['data'],
        snapshotRef?: SnapshotRef,
      ): ResultAsync<undefined, WebhookPushToQueueError> =>
        WebhookFactory.sendInitialWebhook(
          submission,
          webhookUrl,
          isRetryEnabled,
          { data },
          snapshotRef,
        ).map(() => undefined)

      if (policy.contentFormat === 'v1') {
        if (!holdsV1FirstStepInvariant({ submissionIndex, logMeta })) {
          return errAsync(
            new V1SnapshotRequiredError(
              'V1 delivery declined: the submission is past its first step',
              { ...logMeta, submissionIndex },
            ),
          )
        }
        const snapshotRef: SnapshotRef = {
          submissionIndex,
          contentFormat: 'v1',
          token:
            submission.submittedSteps?.[submissionIndex]?.snapshotTokens?.v1,
        }
        return resolveInitialV1View({
          submission,
          liveView,
          snapshot,
          snapshotRef,
          pendingSubmissionId,
          logMeta,
        })
          .andThen(({ data }) => assertStorageShapedKeySet(data, logMeta))
          .andThen((data) => send(data, snapshotRef))
      }

      const snapshotDetails =
        snapshot?.contentFormat === 'v4'
          ? {
              snapshot,
              submissionIndex,
            }
          : {
              snapshot: undefined,
              submissionIndex: undefined,
            }
      return reconstructMrfWebhookData({
        liveData: liveView.data,
        policy,
        ...snapshotDetails,
      }).asyncAndThen((data) =>
        send(
          data,
          snapshotDetails.snapshot
            ? {
                submissionIndex,
                contentFormat: 'v4',
                token:
                  submission.submittedSteps?.[submissionIndex]?.snapshotTokens
                    ?.v4,
              }
            : undefined,
        ),
      )
    })
    .mapErr((error) => {
      logger.error({
        message: errorMessage,
        meta: logMeta,
        error,
      })
    })
}

export const performMultiRespondentPostSubmissionCreateActions = ({
  submission,
  snapshot,
  submissionId,
  form,
  encryptedPayload,
  logMeta,
  attachments,
  growthbook,
}: {
  submission: IMultirespondentSubmissionSchema
  snapshot?: SubmissionSnapshot
  submissionId: string
  form: IPopulatedMultirespondentForm
  encryptedPayload: MultirespondentSubmissionDto
  logMeta: CustomLoggerParams['meta']
  attachments?: IAttachmentInfo[]
  growthbook?: GrowthBook
}): ResultAsync<boolean, InvalidWorkflowTypeError | MailSendError> => {
  const { submissionSecretKey, responses, stepToken } = encryptedPayload
  const currentStepNumber = 0

  // if there is no workflow, every field is an active field
  const currentStepActiveFields: string[] = form.workflow.length
    ? (form.workflow[currentStepNumber]?.edit ?? [])
    : form.form_fields.map((field) => field._id)

  logMeta = {
    ...logMeta,
    action: 'performMultiRespondentPostSubmissionCreateActions',
    currentWorkflowStep: currentStepNumber,
    formId: form._id,
    submissionId,
  }

  const pdfResult = generatePdfAttachmentIfRequired({
    submission,
    form,
    responses,
    currentStepActiveFields,
    currentStepNumber,
    isRejected: false, // first step cannot be an approval step and thus cannot be rejected.
    submissionId,
    growthbook,
    compatibilityOptions: form.compatibilityOptions,
  })

  const latestSubmissionTimestamp = formatSubmittedStepTimestamp({
    submittedSteps: submission.submittedSteps,
    stepIndex: currentStepNumber,
  })

  const sendMrfRespondentCopyEmailsPdfResult =
    checkIfRespondentFormSummaryIsRequired({
      responses,
      formFields: form.form_fields,
      currentStepActiveFields,
    })
      ? pdfResult
      : okAsync(undefined)

  const sendMrfOutcomeEmailsPdfResult =
    checkIsWorkflowCompletionEmailPdfRequired({
      currentStepNumber,
      form,
      responses,
      isRejected: false,
      submissionId,
      growthbook,
      workflowEvents: submission.workflowEvents,
    })
      ? pdfResult
      : okAsync(undefined)

  sendMrfRespondentCopyEmails({
    form,
    responses,
    submission,
    attachments,
    formFields: form.form_fields,
    currentStepActiveFields,
    pdfResult: sendMrfRespondentCopyEmailsPdfResult,
    growthbook,
    compatibilityOptions: form.compatibilityOptions,
  }).mapErr((error) => {
    logger.error({
      message: 'Send multirespondent respondent copy email error',
      meta: logMeta,
      error,
    })
  })

  const webhookUrl = form.webhook?.url
  if (webhookUrl) {
    sendMrfInitialWebhookIfEligible({
      submission,
      snapshot,
      webhookUrl,
      webhookFormat: form.webhook?.webhookFormat,
      workflowStepCount: submission.workflow?.length ?? 0,
      isRetryEnabled: !!form.webhook?.isRetryEnabled,
      growthbook,
      logMeta,
    })
  }

  return sendNextStepEmail({
    nextStepNumber: currentStepNumber + 1, // we want to send emails to the addresses linked to the next step of the workflow
    form,
    formTitle: form.title,
    responseUrl: `${appUrl}/${getMultirespondentSubmissionEditPath(
      form._id,
      submissionId,
      { key: submissionSecretKey, stepToken },
    )}`,
    formId: form._id,
    submissionId,
    responses,
    growthbook,
    compatibilityOptions: form.compatibilityOptions,
  })
    .mapErr((error) => {
      logger.error({
        message: 'Send multirespondent workflow email error',
        meta: logMeta,
        error,
      })
      return error
    })
    .andThen(() => {
      return sendMrfOutcomeEmails({
        currentStepNumber,
        form,
        responses,
        latestSubmissionTimestamp,
        submissionId,
        attachments,
        pdfResult: sendMrfOutcomeEmailsPdfResult,
        growthbook,
        workflowEvents: submission.workflowEvents,
        isEmailJsonDisabled: form.isEmailJsonDisabled,
        compatibilityOptions: form.compatibilityOptions,
      })
    })
    .mapErr((error) => {
      logger.error({
        message: 'Send mrf outcome email error',
        meta: logMeta,
        error,
      })
      return error
    })
}

/**
 * Performs post-submission actions for a multirespondent submission promoted
 * from a pending submission on payment confirmation. A payment-enabled MRF
 * sends no form-configured emails, so the only action mirrored from
 * submission creation is the initial webhook — routed through the same
 * eligibility gate and payload policy as non-payment submissions; the
 * payer's receipt email is sent by the payments machinery.
 * @param submission the promoted multirespondent submission
 * @param growthbook growthbook instance of the triggering request, used to
 * evaluate the MRF webhook rollout flags (absent means flags-off, so only
 * plumber webhooks fire)
 */
export const performMultirespondentPaymentPostSubmissionActions = (
  submission: IMultirespondentSubmissionSchema,
  pendingSubmissionId: string,
  growthbook?: GrowthBook,
): ResultAsync<true, FormNotFoundError | PossibleDatabaseError> => {
  const logMeta = {
    action: 'performMultirespondentPaymentPostSubmissionActions',
    submissionId: submission.id,
    pendingSubmissionId,
    formId: String(submission.form),
  }

  return FormService.retrieveFullFormById(submission.form).map((form) => {
    const webhookUrl = form.webhook?.url
    if (!webhookUrl) return true as const

    // Mirror the submission paths: target the rollout flags by form and
    // admin before evaluating webhook eligibility.
    void growthbook?.setAttributes({
      ...growthbook.getAttributes(),
      formId: String(form._id),
      adminEmail: form.admin.email,
    })

    sendMrfInitialWebhookIfEligible({
      submission,
      pendingSubmissionId,
      webhookUrl,
      webhookFormat: form.webhook?.webhookFormat,
      workflowStepCount: submission.workflow?.length ?? 0,
      isRetryEnabled: !!form.webhook?.isRetryEnabled,
      growthbook,
      logMeta,
      errorMessage: 'Multirespondent payment submission webhook error',
    })
    return true as const
  })
}

export const updateMultiRespondentFormSubmission = ({
  submissionId,
  snapshottedFormDef,
  encryptedPayload,
  expectedPrevious,
  logMeta,
  growthbook,
}: {
  submissionId: string
  snapshottedFormDef: SnapshottedFormDef
  encryptedPayload: MultirespondentSubmissionDto
  // Stored step state the request was checked against. The update only
  // applies while the submission is still at that step.
  expectedPrevious?: { workflowStep: number; stepTokenHash?: string }
  logMeta: CustomLoggerParams['meta']
  growthbook?: GrowthBook
}): ResultAsync<
  SavedMultirespondentSubmission,
  | AttachmentUploadError
  | SubmissionSaveError
  | SubmissionNotFoundError
  | MrfSubmissionStaleError
  | PossibleDatabaseError
  | SnapshotWriteError
> => {
  logMeta = {
    ...logMeta,
    action: 'updateMultiRespondentFormSubmission',
  }

  return saveAttachmentsToDbIfExists({
    formId: snapshottedFormDef._id,
    attachments: encryptedPayload.attachments,
  })
    .map(async (attachmentMetadata) => {
      const submission = await MultirespondentSubmission.findById(submissionId)
      return { submission, attachmentMetadata }
    })
    .andThen(({ submission, attachmentMetadata }) => {
      if (!submission) {
        logger.error({
          message: 'Submission not found',
          meta: { ...logMeta, submissionId },
        })
        return errAsync(new SubmissionNotFoundError())
      }
      if (submission.stoppedAt) {
        return errAsync(new MrfWorkflowStoppedError())
      }
      if (
        expectedPrevious &&
        (submission.workflowStep !== expectedPrevious.workflowStep ||
          submission.stepTokenHash !== expectedPrevious.stepTokenHash)
      ) {
        logger.warn({
          message: 'Submission advanced since the request was checked',
          meta: { ...logMeta, submissionId },
        })
        return errAsync(new MrfSubmissionStaleError())
      }
      return okAsync({ submission, attachmentMetadata })
    })
    .andThen(({ submission, attachmentMetadata }) => {
      const {
        responseMetadata,
        submissionPublicKey,
        encryptedSubmissionSecretKey,
        encryptedContent,
        verifiedContent,
        version,
        workflowStep,
        mrfVersion,
        stepTokenHash,
        encryptedStepToken,
      } = encryptedPayload

      const nextStepNumber = workflowStep + 1
      const nextStep =
        snapshottedFormDef.workflow.length > nextStepNumber
          ? snapshottedFormDef.workflow[nextStepNumber]
          : null
      const nextStepRecipientEmailsResult = nextStep
        ? retrieveWorkflowStepEmailAddresses(
            snapshottedFormDef,
            nextStep,
            encryptedPayload.responses,
          )
        : undefined

      if (
        nextStepRecipientEmailsResult &&
        nextStepRecipientEmailsResult.isErr()
      ) {
        logger.error({
          message: 'Error occurred when retrieiving next step recipient emails',
          meta: logMeta,
          error: nextStepRecipientEmailsResult.error,
        })
      }
      const nextStepRecipientEmails = nextStepRecipientEmailsResult
        ? nextStepRecipientEmailsResult.unwrapOr(undefined)
        : undefined

      const isStepRejectedResult = checkIsStepRejected({
        zeroIndexedStepNumber: workflowStep,
        form: snapshottedFormDef,
        responses: encryptedPayload.responses,
      })
      if (isStepRejectedResult.isErr()) {
        logger.error({
          message: 'Error occurred when checking if step is rejected',
          meta: logMeta,
          error: isStepRejectedResult.error,
        })
        return errAsync(isStepRejectedResult.error)
      }

      const isStepRejected = isStepRejectedResult.value

      const submittedStepMetaCommons = {
        stepNumber: workflowStep,
        submittedAt: new Date().toISOString(),
        nextStepRecipientEmails,
      }
      const submittedStepMeta = checkIsStepApproval(
        snapshottedFormDef,
        workflowStep,
      )
        ? ({
            ...submittedStepMetaCommons,
            status: isStepRejected
              ? WorkflowStatus.REJECTED
              : WorkflowStatus.APPROVED,
            isApproval: true,
          } as SubmittedApprovalStep)
        : ({
            ...submittedStepMetaCommons,
            isApproval: false,
          } as SubmittedNonApprovalStep)

      const submissionIndex = submission.submittedSteps?.length ?? 0

      if (workflowStep < submissionIndex) {
        return saveFixedStep({
          submission,
          encryptedPayload,
          attachmentMetadata,
          expectedPrevious,
          logMeta,
        })
      }

      submission.responseMetadata = responseMetadata
      submission.submissionPublicKey = submissionPublicKey
      submission.encryptedSubmissionSecretKey = encryptedSubmissionSecretKey
      submission.encryptedContent = encryptedContent
      submission.verifiedContent = verifiedContent
      submission.version = version
      submission.workflowStep = workflowStep
      submission.attachmentMetadata = attachmentMetadata
      submission.mrfVersion = mrfVersion
      submission.stepTokenHash = stepTokenHash
      submission.encryptedStepToken = encryptedStepToken
      // Omitted when this step verified no login answers; keeps the stored list.
      if (encryptedPayload.myInfoReadOnlyFields) {
        submission.myInfoReadOnlyFields = encryptedPayload.myInfoReadOnlyFields
      }

      const webhook = snapshottedFormDef.webhook
      const webhookConsumerType = webhook?.url
        ? toConsumerType(getWebhookType(webhook.url))
        : 'generic'
      const webhookContentFormat = resolveWebhookContentFormat({
        webhookType: webhookConsumerType,
        webhookFormat: webhook?.webhookFormat,
      })
      const shouldSend =
        !!webhook?.url &&
        shouldSendMrfWebhook({
          webhookConsumerType,
          contentFormat: webhookContentFormat,
          isMrfWebhooksEnabled:
            growthbook?.isOn(featureFlags.enableMrfWebhooks) ?? false,
          workflowStepCount: snapshottedFormDef.workflow?.length ?? 0,
        })
      const shouldWriteSnapshot = shouldWriteMrfSnapshot({
        mrfVersion,
        shouldSend,
        isRetryEnabled: webhook?.isRetryEnabled,
        contentFormat: webhookContentFormat,
        submissionIndex,
        logMeta: { ...logMeta, submissionId },
      })

      const buildStepV4Snapshot = () =>
        buildV4Snapshot({
          formId: String(snapshottedFormDef._id),
          submissionId: String(submission._id),
          submissionIndex,
          workflowStep,
          encryptedContent,
          encryptedSubmissionSecretKey,
          formFields: buildWebhookFormFields(
            snapshottedFormDef.form_fields,
            submission.myInfoReadOnlyFields ?? [],
          ),
          verifiedContent,
          attachmentMetadata: Object.fromEntries(
            attachmentMetadata ?? new Map(),
          ),
          createdAt: submittedStepMeta.submittedAt,
        })

      const snapshot =
        webhookContentFormat === 'v4' && shouldWriteSnapshot
          ? buildStepV4Snapshot()
          : undefined

      const writeSnapshotIfNeeded: ResultAsync<
        string | undefined,
        SnapshotWriteError
      > = snapshot
        ? writeSnapshot(snapshot).map(({ token, key }) => {
            submittedStepMeta.snapshotTokens = {
              [snapshot.contentFormat]: token,
            }
            return key
          })
        : okAsync(undefined)

      return writeSnapshotIfNeeded
        .andThen((deliveryV4Key) =>
          writeStepSubmittedSnapshot(deliveryV4Key, buildStepV4Snapshot),
        )
        .andThen((snapshotKey) => {
          const previousSteps = submission.submittedSteps ?? []
          const stepSubmittedEvents = [
            ...buildMissingStepSubmittedEvents(
              previousSteps,
              submission.workflowEvents,
            ),
            buildStepSubmittedEvent({
              stepNumber: submissionIndex + 1,
              step: submittedStepMeta,
              snapshotKey,
            }),
          ]

          // NOTE: Append AFTER the token is recorded so the value survives mongoose's
          // subdocument cast (which copies the plain object into the array).
          submission.submittedSteps = [...previousSteps, submittedStepMeta]
          submission.workflowEvents.push(...stepSubmittedEvents)

          // Saves only if no concurrent request has advanced the submission.
          if (expectedPrevious) {
            submission.$where = {
              workflowStep: expectedPrevious.workflowStep,
              stepTokenHash: expectedPrevious.stepTokenHash ?? {
                $exists: false,
              },
            }
          }
          return ResultAsync.fromPromise(
            submission
              .save()
              .then(() => ({ submission, responseMetadata, snapshot })),
            (error) => {
              // The array edits version the save, so mongoose reports a
              // $where miss as a VersionError rather than DocumentNotFound.
              if (
                expectedPrevious &&
                (error instanceof mongoose.Error.DocumentNotFoundError ||
                  error instanceof mongoose.Error.VersionError)
              ) {
                logger.warn({
                  message: 'Submission advanced by a concurrent request',
                  meta: { ...logMeta, submissionId },
                })
                return new MrfSubmissionStaleError()
              }
              if (error instanceof mongoose.Error.VersionError) {
                return transformMongoError(error)
              }
              logger.error({
                message: 'Multirespondent submission save error',
                meta: logMeta,
                error,
              })
              return new SubmissionSaveError()
            },
          )
        })
    })
    .map(({ submission, responseMetadata, snapshot }) => {
      logger.info({
        message: 'Saved submission to MongoDB',
        meta: { ...logMeta, submissionId: submission.id, responseMetadata },
      })

      return { submission, snapshot }
    })
}

export const performMultiRespondentPostSubmissionUpdateActions = ({
  submission,
  snapshot,
  submissionId,
  snapshottedFormDef,
  currentStepNumber,
  encryptedPayload,
  logMeta,
  attachments,
  growthbook,
  isEmailJsonDisabled,
  compatibilityOptions,
}: {
  submission: IMultirespondentSubmissionSchema
  snapshot?: SubmissionSnapshot
  submissionId: string
  snapshottedFormDef: SnapshottedFormDef
  currentStepNumber: number
  encryptedPayload: MultirespondentSubmissionDto
  logMeta: CustomLoggerParams['meta']
  attachments?: IAttachmentInfo[]
  growthbook?: GrowthBook
  isEmailJsonDisabled: boolean
  compatibilityOptions?: FormCompatibilityOptions
}): ResultAsync<
  boolean,
  | InvalidWorkflowTypeError
  | MailSendError
  | ExpectedResponseNotFoundError
  | InvalidApprovalFieldTypeError
> => {
  const { responses, submissionSecretKey, stepToken } = encryptedPayload

  logMeta = {
    ...logMeta,
    action: 'performMultiRespondentPostSubmissionUpdateActions',
    currentWorkflowStep: currentStepNumber,
    formId: snapshottedFormDef._id,
    submissionId,
  }

  const isStepRejectedResult = checkIsStepRejected({
    zeroIndexedStepNumber: currentStepNumber,
    form: snapshottedFormDef,
    responses,
  }).mapErr((error) => {
    logger.error({
      message: 'Error checking if step is rejected',
      meta: logMeta,
      error,
    })
    return error
  })

  if (isStepRejectedResult.isErr()) {
    logger.error({
      message: 'Error checking if step is rejected',
      meta: logMeta,
      error: isStepRejectedResult.error,
    })
    return errAsync(isStepRejectedResult.error)
  }

  const isStepRejected = isStepRejectedResult.value

  const webhookUrl = snapshottedFormDef.webhook?.url
  if (webhookUrl) {
    sendMrfInitialWebhookIfEligible({
      submission,
      snapshot,
      webhookUrl,
      webhookFormat: snapshottedFormDef.webhook?.webhookFormat,
      workflowStepCount: snapshottedFormDef.workflow?.length ?? 0,
      isRetryEnabled: !!snapshottedFormDef.webhook?.isRetryEnabled,
      growthbook,
      logMeta,
    })
  }

  const pdfResult = generatePdfAttachmentIfRequired({
    submission,
    form: snapshottedFormDef,
    responses,
    currentStepNumber,
    isRejected: isStepRejected,
    submissionId,
    currentStepActiveFields:
      snapshottedFormDef.workflow[currentStepNumber]?.edit ?? [],
    growthbook,
    compatibilityOptions,
  })

  const latestSubmissionTimestamp = formatSubmittedStepTimestamp({
    submittedSteps: submission.submittedSteps,
    stepIndex: currentStepNumber,
  })

  const sendMrfRespondentCopyEmailsPdfResult =
    checkIfRespondentFormSummaryIsRequired({
      responses,
      formFields: snapshottedFormDef.form_fields,
      currentStepActiveFields:
        snapshottedFormDef.workflow[currentStepNumber]?.edit ?? [],
    })
      ? pdfResult
      : okAsync(undefined)

  const sendMrfOutcomeEmailsPdfResult =
    checkIsWorkflowCompletionEmailPdfRequired({
      currentStepNumber,
      form: snapshottedFormDef,
      responses,
      isRejected: isStepRejected,
      submissionId,
      growthbook,
      workflowEvents: submission.workflowEvents,
    })
      ? pdfResult
      : okAsync(undefined)

  sendMrfRespondentCopyEmails({
    form: snapshottedFormDef,
    responses,
    submission,
    attachments,
    formFields: snapshottedFormDef.form_fields,
    currentStepActiveFields:
      snapshottedFormDef.workflow[currentStepNumber]?.edit ?? [],
    pdfResult: sendMrfRespondentCopyEmailsPdfResult,
    growthbook,
    compatibilityOptions,
  }).mapErr((error) => {
    logger.error({
      message: 'Send multirespondent respondent copy email error',
      meta: logMeta,
      error,
    })
  })

  if (isStepRejected) {
    return sendMrfOutcomeEmails({
      currentStepNumber,
      form: snapshottedFormDef,
      responses,
      latestSubmissionTimestamp,
      submissionId,
      isApproval: true,
      isRejected: true,
      attachments: attachments,
      pdfResult: sendMrfOutcomeEmailsPdfResult,
      growthbook,
      workflowEvents: submission.workflowEvents,
      isEmailJsonDisabled,
      compatibilityOptions,
    }).mapErr((error) => {
      logger.error({
        message: 'Send mrf outcome email error',
        meta: logMeta,
        error,
      })
      return error
    })
  }
  return sendMrfOutcomeEmails({
    currentStepNumber,
    form: snapshottedFormDef,
    responses,
    latestSubmissionTimestamp,
    submissionId,
    isApproval: checkIsFormApproval(snapshottedFormDef),
    attachments: attachments,
    pdfResult: sendMrfOutcomeEmailsPdfResult,
    growthbook,
    isEmailJsonDisabled,
    compatibilityOptions,
    workflowEvents: submission.workflowEvents,
  })
    .mapErr((error) => {
      logger.error({
        message: 'Send mrf outcome email error',
        meta: logMeta,
        error,
      })
      return error
    })
    .andThen(() =>
      sendNextStepEmail({
        nextStepNumber: currentStepNumber + 1,
        form: snapshottedFormDef,
        formTitle: snapshottedFormDef.title,
        responseUrl: `${appUrl}/${getMultirespondentSubmissionEditPath(
          snapshottedFormDef._id,
          submissionId,
          { key: submissionSecretKey, stepToken },
        )}`,
        formId: snapshottedFormDef._id,
        submissionId,
        responses,
        growthbook,
        compatibilityOptions,
      }).mapErr((error) => {
        logger.error({
          message: 'Send multirespondent workflow email error',
          meta: logMeta,
          error,
        })
        return error
      }),
    )
}

export const getMultirespondentSubmission = (
  submissionId: string,
): ResultAsync<
  IMultirespondentSubmissionSchema,
  DatabaseError | SubmissionNotFoundError
> =>
  ResultAsync.fromPromise(
    MultirespondentSubmission.findById(submissionId).exec(),
    (error) => {
      logger.error({
        message:
          'Error encountered while retrieving multirespondent submission',
        meta: {
          action: 'getMultirespondentSubmission',
          submissionId,
        },
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((submission) => {
    if (!submission) {
      return errAsync(new SubmissionNotFoundError())
    }
    return okAsync(submission)
  })

export const stopMultirespondentSubmission = ({
  formId,
  formPublicKey,
  submissionId,
  actor,
  emails,
  remarks,
}: {
  formId: string
  formPublicKey: string
  submissionId: string
  actor: { _id?: unknown; email: string }
  /** People emailed about the stop, recorded on the stopped event. */
  emails: string[]
  remarks?: string
}): ResultAsync<
  IMultirespondentSubmissionSchema,
  DatabaseError | SubmissionNotFoundError | MrfWorkflowNotPendingError
> =>
  getMultirespondentSubmission(submissionId)
    .andThen((submission) => {
      if (String(submission.form) !== formId) {
        return errAsync(new SubmissionNotFoundError())
      }
      const isPending =
        !submission.stoppedAt &&
        getMrfSubmissionWorkflowStatus(
          (submission.submittedSteps ?? []) as SubmittedStep[],
          submission.workflow.length,
          submission.workflowStep,
        ) === WorkflowStatus.PENDING
      if (!isPending) return errAsync(new MrfWorkflowNotPendingError())
      return okAsync(submission)
    })
    .andThen((submission) =>
      ResultAsync.fromPromise(
        MultirespondentSubmission.findOneAndUpdate(
          {
            _id: submission._id,
            __v: submission.__v,
            stoppedAt: { $exists: false },
          },
          {
            $set: { stoppedAt: new Date(), stoppedBy: actor._id },
            $push: {
              workflowEvents: buildWorkflowEvent({
                type: WorkflowEventType.Stopped,
                actor,
                stepNumber: (submission.submittedSteps?.length ?? 0) + 1,
                emails,
                remarks: { text: remarks, formPublicKey },
              }),
            },
            $inc: { __v: 1 },
          },
          { new: true },
        ).exec(),
        (error) => {
          logger.error({
            message: 'Error stopping multirespondent submission',
            meta: {
              action: 'stopMultirespondentSubmission',
              formId,
              submissionId,
            },
            error,
          })
          return transformMongoError(error)
        },
      ),
    )
    .andThen((stopped) =>
      stopped ? okAsync(stopped) : errAsync(new MrfWorkflowNotPendingError()),
    )

export const getFieldIdsClearedBySendBack = (
  workflow: { edit?: unknown[] }[],
  targetStepNumber: number,
): string[] => {
  const editableIn = (steps: { edit?: unknown[] }[]) =>
    steps.flatMap((step) => (step.edit ?? []).map(String))
  const keptFieldIds = new Set(
    editableIn(workflow.slice(0, targetStepNumber - 1)),
  )
  return Array.from(
    new Set(editableIn(workflow.slice(targetStepNumber - 1))),
  ).filter((fieldId) => !keptFieldIds.has(fieldId))
}

type SendBackClearUpdate = {
  $set?: { encryptedContent: string }
  $unset?: Record<string, ''>
}

const clearSentBackResponses = ({
  submission,
  targetStepNumber,
  submissionSecretKey,
}: {
  submission: IMultirespondentSubmissionSchema
  targetStepNumber: number
  submissionSecretKey: string
}): Result<SendBackClearUpdate, MrfSendBackClearFailedError> => {
  const decrypted = formsgSdk.cryptoV3.decryptFromSubmissionKey(
    submissionSecretKey,
    {
      encryptedContent: submission.encryptedContent,
      version: submission.version,
    },
  )
  if (!decrypted) {
    return err(new MrfSendBackClearFailedError())
  }
  const clearedFieldIds = getFieldIdsClearedBySendBack(
    submission.workflow,
    targetStepNumber,
  )
  return ok({
    $set: {
      encryptedContent: formsgSdk.crypto.encrypt(
        omit(decrypted.responses, clearedFieldIds),
        submission.submissionPublicKey,
      ),
    },
    $unset: Object.fromEntries(
      clearedFieldIds.map((fieldId) => [`attachmentMetadata.${fieldId}`, '']),
    ),
  })
}

export const sendBackMultirespondentSubmission = ({
  formId,
  formPublicKey,
  submissionId,
  targetStepNumber,
  expectedStepNumber,
  remarks,
  stepOneRecipientEmail,
  canSendBackToStepOne,
  clearResponses,
  submissionSecretKey,
  actor,
}: {
  formId: string
  formPublicKey: string
  submissionId: string
  targetStepNumber: number
  expectedStepNumber: number
  remarks?: string
  stepOneRecipientEmail?: string
  canSendBackToStepOne: boolean
  clearResponses: boolean
  submissionSecretKey: string
  actor: { _id?: unknown; email: string }
}): ResultAsync<
  { stepNumber: number; emails: string[]; stepToken: string },
  | DatabaseError
  | SubmissionNotFoundError
  | MrfWorkflowNotPendingError
  | MrfSendBackInvalidStepError
  | MrfSendBackClearFailedError
> =>
  getMultirespondentSubmission(submissionId)
    .andThen((submission) => {
      if (String(submission.form) !== formId) {
        return errAsync(new SubmissionNotFoundError())
      }
      const submittedSteps = (submission.submittedSteps ??
        []) as SubmittedStep[]
      const pendingStepNumber = submittedSteps.length + 1
      const isPending =
        !submission.stoppedAt &&
        getMrfSubmissionWorkflowStatus(
          submittedSteps,
          submission.workflow.length,
          submission.workflowStep,
        ) === WorkflowStatus.PENDING
      if (
        !isPending ||
        pendingStepNumber !== expectedStepNumber ||
        submission.workflowStep !== submittedSteps.length - 1
      ) {
        return errAsync(new MrfWorkflowNotPendingError())
      }
      const isToStepOne = targetStepNumber === 1
      if (
        targetStepNumber < 1 ||
        targetStepNumber >= pendingStepNumber ||
        (isToStepOne &&
          (!canSendBackToStepOne ||
            !stepOneRecipientEmail ||
            !!submission.verifiedContent))
      ) {
        return errAsync(new MrfSendBackInvalidStepError())
      }
      const keptSteps = submittedSteps.slice(0, targetStepNumber - 1)
      const emails = Array.from(
        new Set(
          [
            ...(isToStepOne
              ? [stepOneRecipientEmail as string]
              : (keptSteps[keptSteps.length - 1].nextStepRecipientEmails ??
                [])),
            ...(isToStepOne
              ? []
              : getAddedAssignees(submission.workflowEvents, targetStepNumber)),
          ].map((email) => email.toLowerCase()),
        ),
      )
      const clear = clearResponses
        ? clearSentBackResponses({
            submission,
            targetStepNumber,
            submissionSecretKey,
          })
        : ok<SendBackClearUpdate>({})
      return clear.isErr()
        ? errAsync(clear.error)
        : okAsync({
            submission,
            keptSteps,
            pendingStepNumber,
            emails,
            clear: clear.value,
          })
    })
    .andThen(({ submission, keptSteps, pendingStepNumber, emails, clear }) => {
      const newStepToken = stepToken.generate()
      return ResultAsync.fromPromise(
        MultirespondentSubmission.findOneAndUpdate(
          {
            _id: submission._id,
            form: formId,
            __v: submission.__v,
            stoppedAt: { $exists: false },
            submittedSteps: { $size: pendingStepNumber - 1 },
          },
          {
            $set: {
              ...clear.$set,
              submittedSteps: keptSteps,
              workflowStep: targetStepNumber - 2,
              stepTokenHash: stepToken.hash(newStepToken),
              encryptedStepToken: stepToken.wrap(newStepToken, formPublicKey),
            },
            ...(clear.$unset ? { $unset: clear.$unset } : {}),
            $push: {
              workflowEvents: {
                $each: [
                  ...buildMissingStepSubmittedEvents(
                    (submission.submittedSteps ?? []) as SubmittedStep[],
                    submission.workflowEvents,
                  ),
                  buildWorkflowEvent({
                    type: WorkflowEventType.SentBack,
                    actor,
                    stepNumber: targetStepNumber,
                    fromStepNumber: pendingStepNumber,
                    emails,
                    remarks: { text: remarks, formPublicKey },
                  }),
                ],
              },
            },
            $inc: { __v: 1 },
          },
          { new: true },
        ).exec(),
        (error) => {
          logger.error({
            message: 'Error sending back multirespondent submission',
            meta: {
              action: 'sendBackMultirespondentSubmission',
              formId,
              submissionId,
            },
            error,
          })
          return transformMongoError(error)
        },
      ).andThen((updated) =>
        updated
          ? okAsync({
              stepNumber: targetStepNumber,
              emails,
              stepToken: newStepToken,
            })
          : errAsync(new MrfWorkflowNotPendingError()),
      )
    })

const saveFixedStep = <T extends IMultirespondentSubmissionSchema>({
  submission,
  encryptedPayload,
  attachmentMetadata,
  expectedPrevious,
  logMeta,
}: {
  submission: T
  encryptedPayload: MultirespondentSubmissionDto
  attachmentMetadata?: Map<string, string>
  expectedPrevious?: { workflowStep: number; stepTokenHash?: string }
  logMeta: CustomLoggerParams['meta']
}): ResultAsync<
  {
    submission: T
    responseMetadata: MultirespondentSubmissionDto['responseMetadata']
    snapshot: undefined
  },
  SubmissionSaveError | MrfSubmissionStaleError | PossibleDatabaseError
> => {
  const submittedSteps = (submission.submittedSteps ?? []) as SubmittedStep[]
  const fixedStep = submittedSteps[encryptedPayload.workflowStep]

  submission.responseMetadata = encryptedPayload.responseMetadata
  submission.submissionPublicKey = encryptedPayload.submissionPublicKey
  submission.encryptedSubmissionSecretKey =
    encryptedPayload.encryptedSubmissionSecretKey
  submission.encryptedContent = encryptedPayload.encryptedContent
  submission.verifiedContent = encryptedPayload.verifiedContent
  submission.version = encryptedPayload.version
  submission.correctionClearFieldIds = undefined
  submission.workflowStep = submittedSteps.length - 1
  submission.attachmentMetadata = attachmentMetadata
  submission.mrfVersion = encryptedPayload.mrfVersion
  submission.stepTokenHash = encryptedPayload.stepTokenHash
  submission.encryptedStepToken = encryptedPayload.encryptedStepToken
  if (encryptedPayload.myInfoReadOnlyFields) {
    submission.myInfoReadOnlyFields = encryptedPayload.myInfoReadOnlyFields
  }
  submission.workflowEvents.push({
    ...buildStepSubmittedEvent({
      stepNumber: encryptedPayload.workflowStep + 1,
      step: fixedStep,
    }),
    created: new Date(),
    emails: [],
  })
  if (expectedPrevious) {
    submission.$where = {
      workflowStep: expectedPrevious.workflowStep,
      stepTokenHash: expectedPrevious.stepTokenHash ?? { $exists: false },
    }
  }
  return ResultAsync.fromPromise(
    submission.save().then(() => ({
      submission,
      responseMetadata: encryptedPayload.responseMetadata,
      snapshot: undefined,
    })),
    (error) => {
      if (
        expectedPrevious &&
        (error instanceof mongoose.Error.DocumentNotFoundError ||
          error instanceof mongoose.Error.VersionError)
      ) {
        return new MrfSubmissionStaleError()
      }
      logger.error({
        message: 'Multirespondent fixed step save error',
        meta: logMeta,
        error,
      })
      return new SubmissionSaveError()
    },
  )
}

/**
 * @returns who the pending step is assigned to, including people added to it
 */
export const getPendingStepAssignees = (
  submission: Pick<
    IMultirespondentSubmissionSchema,
    'submittedSteps' | 'workflowEvents'
  >,
): string[] => {
  const submittedSteps = (submission.submittedSteps ?? []) as SubmittedStep[]
  return Array.from(
    new Set(
      [
        ...(submittedSteps.length > 0
          ? (submittedSteps[submittedSteps.length - 1]
              .nextStepRecipientEmails ?? [])
          : getStepOneSendBackRecipients(submission.workflowEvents)),
        ...getAddedAssignees(
          submission.workflowEvents,
          submittedSteps.length + 1,
        ),
      ].map((email) => email.toLowerCase()),
    ),
  )
}

export const startFixingStep = ({
  formId,
  formPublicKey,
  submissionId,
  targetStepNumber,
  expectedStepNumber,
  remarks,
  clearResponses = false,
  stepOneRecipientEmail,
  canFixStepOne,
  actor,
}: {
  formId: string
  formPublicKey: string
  submissionId: string
  targetStepNumber: number
  expectedStepNumber: number
  clearResponses?: boolean
  remarks?: string
  stepOneRecipientEmail?: string
  canFixStepOne: boolean
  actor: { _id?: unknown; email: string }
}): ResultAsync<
  { stepNumber: number; emails: string[]; stepToken: string },
  | DatabaseError
  | SubmissionNotFoundError
  | MrfWorkflowNotPendingError
  | MrfSendBackInvalidStepError
> =>
  getMultirespondentSubmission(submissionId)
    .andThen((submission) => {
      if (String(submission.form) !== formId) {
        return errAsync(new SubmissionNotFoundError())
      }
      const submittedSteps = (submission.submittedSteps ??
        []) as SubmittedStep[]
      const pendingStepNumber = submittedSteps.length + 1
      const isPending =
        !submission.stoppedAt &&
        getMrfSubmissionWorkflowStatus(
          submittedSteps,
          submission.workflow.length,
          submission.workflowStep,
        ) === WorkflowStatus.PENDING
      if (
        !isPending ||
        pendingStepNumber !== expectedStepNumber ||
        submission.workflowStep !== submittedSteps.length - 1
      ) {
        return errAsync(new MrfWorkflowNotPendingError())
      }
      const isToStepOne = targetStepNumber === 1
      if (
        targetStepNumber < 1 ||
        targetStepNumber >= pendingStepNumber ||
        (isToStepOne &&
          (!canFixStepOne ||
            !stepOneRecipientEmail ||
            !!submission.verifiedContent))
      ) {
        return errAsync(new MrfSendBackInvalidStepError())
      }
      const emails = Array.from(
        new Set(
          [
            ...(isToStepOne
              ? [stepOneRecipientEmail as string]
              : (submittedSteps[targetStepNumber - 2].nextStepRecipientEmails ??
                [])),
            ...getAddedAssignees(submission.workflowEvents, targetStepNumber),
          ].map((email) => email.toLowerCase()),
        ),
      )
      return okAsync({ submission, pendingStepNumber, emails })
    })
    .andThen(({ submission, pendingStepNumber, emails }) => {
      const newStepToken = stepToken.generate()
      return ResultAsync.fromPromise(
        MultirespondentSubmission.findOneAndUpdate(
          {
            _id: submission._id,
            form: formId,
            __v: submission.__v,
            stoppedAt: { $exists: false },
            workflowStep: pendingStepNumber - 2,
            submittedSteps: { $size: pendingStepNumber - 1 },
          },
          {
            $set: {
              correctionClearFieldIds: clearResponses
                ? (submission.workflow[targetStepNumber - 1]?.edit ?? []).map(
                    String,
                  )
                : [],
              workflowStep: targetStepNumber - 2,
              stepTokenHash: stepToken.hash(newStepToken),
              encryptedStepToken: stepToken.wrap(newStepToken, formPublicKey),
            },
            $push: {
              workflowEvents: {
                $each: [
                  ...buildMissingStepSubmittedEvents(
                    (submission.submittedSteps ?? []) as SubmittedStep[],
                    submission.workflowEvents,
                  ),
                  buildWorkflowEvent({
                    type: WorkflowEventType.FixStep,
                    actor,
                    stepNumber: targetStepNumber,
                    fromStepNumber: pendingStepNumber,
                    emails,
                    remarks: { text: remarks, formPublicKey },
                  }),
                ],
              },
            },
            $inc: { __v: 1 },
          },
          { new: true },
        ).exec(),
        (error) => {
          logger.error({
            message: 'Error starting to fix a multirespondent step',
            meta: { action: 'startFixingStep', formId, submissionId },
            error,
          })
          return transformMongoError(error)
        },
      ).andThen((updated) =>
        updated
          ? okAsync({
              stepNumber: targetStepNumber,
              emails,
              stepToken: newStepToken,
            })
          : errAsync(new MrfWorkflowNotPendingError()),
      )
    })

export const addAssigneesToPendingStep = ({
  formId,
  formPublicKey,
  submissionId,
  emails,
  expectedStepNumber,
  actor,
  remarks,
}: {
  formId: string
  formPublicKey: string
  submissionId: string
  emails: string[]
  remarks?: string
  /** The pending step the admin saw, so a stale page cannot add to a later step. */
  expectedStepNumber: number
  actor: { _id?: unknown; email: string }
}): ResultAsync<
  { submission: IMultirespondentSubmissionSchema; stepNumber: number },
  | DatabaseError
  | SubmissionNotFoundError
  | MrfWorkflowNotPendingError
  | MrfAssigneeAlreadyAssignedError
> =>
  getMultirespondentSubmission(submissionId)
    .andThen((submission) => {
      if (String(submission.form) !== formId) {
        return errAsync(new SubmissionNotFoundError())
      }
      const submittedSteps = (submission.submittedSteps ??
        []) as SubmittedStep[]
      const isPending =
        !submission.stoppedAt &&
        getMrfSubmissionWorkflowStatus(
          submittedSteps,
          submission.workflow.length,
          submission.workflowStep,
        ) === WorkflowStatus.PENDING
      const stepNumber = submittedSteps.length + 1
      if (
        !isPending ||
        stepNumber !== expectedStepNumber ||
        isFixingStep(submission)
      ) {
        return errAsync(new MrfWorkflowNotPendingError())
      }

      const assigned = new Set([
        ...(submittedSteps.length > 0
          ? (submittedSteps[submittedSteps.length - 1]
              .nextStepRecipientEmails ?? [])
          : getStepOneSendBackRecipients(submission.workflowEvents)
        ).map((email) => email.toLowerCase()),
        ...getAddedAssignees(submission.workflowEvents, stepNumber),
      ])
      const alreadyAssigned = emails.filter((email) => assigned.has(email))
      return alreadyAssigned.length > 0
        ? errAsync(new MrfAssigneeAlreadyAssignedError(alreadyAssigned))
        : okAsync(stepNumber)
    })
    .andThen((stepNumber) =>
      ResultAsync.fromPromise(
        // RATIONALE: the filter re-checks, in the same write, that the
        // workflow is still pending on this step and nobody added these
        // emails since the read, so a concurrent stop, step submit or
        // duplicate add fails instead of adding to the wrong step.
        MultirespondentSubmission.findOneAndUpdate(
          {
            _id: submissionId,
            form: formId,
            stoppedAt: { $exists: false },
            submittedSteps: { $size: stepNumber - 1 },
            workflowEvents: {
              $not: {
                $elemMatch: {
                  type: WorkflowEventType.AssigneesAdded,
                  stepNumber,
                  emails: { $in: emails },
                },
              },
            },
          },
          {
            $push: {
              workflowEvents: buildWorkflowEvent({
                type: WorkflowEventType.AssigneesAdded,
                actor,
                stepNumber,
                emails,
                remarks: { text: remarks, formPublicKey },
              }),
            },
          },
          { new: true },
        ).exec(),
        (error) => {
          logger.error({
            message: 'Error adding assignees to pending step',
            meta: {
              action: 'addAssigneesToPendingStep',
              formId,
              submissionId,
            },
            error,
          })
          return transformMongoError(error)
        },
      ).andThen((submission) =>
        submission
          ? okAsync({ submission, stepNumber })
          : errAsync(new MrfWorkflowNotPendingError()),
      ),
    )
