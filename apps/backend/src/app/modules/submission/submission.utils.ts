import { GrowthBook } from '@growthbook/growthbook'
import { encode as encodeBase64 } from '@stablelib/base64'
import crypto from 'crypto'
import type { Response } from 'express'
import {
  AdminEmailPdfFeatureValue,
  featureFlags,
  MAX_ATTACHMENTS_PER_FIELD,
} from 'formsg-shared/constants'
import { FIELDS_TO_REJECT } from 'formsg-shared/constants/field/basic'
import { MYINFO_ATTRIBUTE_MAP } from 'formsg-shared/constants/field/myinfo'
import {
  BasicField,
  FormAuthType,
  FormField,
  FormResponseMode,
  MyInfoAttribute,
  SubmissionAttachmentsMap,
  SubmissionMrfMetadata,
  SubmittedApprovalStep,
  SubmittedStep,
  WorkflowStatus,
} from 'formsg-shared/types'
import { parseAttachmentId } from 'formsg-shared/utils/attachment'
import * as FileValidation from 'formsg-shared/utils/file-validation'
import StatusCodes from 'http-status-codes'
import {
  chain,
  differenceBy,
  flattenDeep,
  intersectionBy,
  keyBy,
  omit,
  sumBy,
  uniqBy,
} from 'lodash'
import mongoose from 'mongoose'
import { err, ok, Result } from 'neverthrow'
import { z } from 'zod'

import {
  FieldResponse,
  FormFieldSchema,
  IAttachmentInfo,
  IEncryptSubmissionModel,
  IFormDocument,
  IMultirespondentSubmissionModel,
  IMultirespondentSubmissionSchema,
  IPopulatedEncryptedForm,
  IPopulatedForm,
  IPopulatedMultirespondentForm,
  MapRouteErrors,
} from '../../../types'
import {
  ParsedClearAttachmentFieldResponseV4,
  ParsedClearAttachmentResponse,
  ParsedClearFormFieldResponse,
  ParsedClearFormFieldResponseV4,
} from '../../../types/api'
import { MapRouteError } from '../../../types/routing'
import formsgSdk from '../../config/formsg-sdk'
import { createLoggerWithLabel } from '../../config/logger'
import {
  getEncryptSubmissionModel,
  getMultirespondentSubmissionModel,
} from '../../models/submission.server.model'
import {
  CaptchaConnectionError,
  MissingCaptchaError,
  VerifyCaptchaError,
} from '../../services/captcha/captcha.errors'
import { MailSendError } from '../../services/mail/mail.errors'
import { AutoReplyMailData } from '../../services/mail/mail.types'
import {
  MissingTurnstileError,
  TurnstileConnectionError,
  VerifyTurnstileError,
} from '../../services/turnstile/turnstile.errors'
import { CreatePresignedPostError } from '../../utils/aws-s3'
import { genericMapRouteErrorTransform } from '../../utils/error'
import { buildErrorDto } from '../../utils/i18n'
import { ErrorPrefix, i18nKey } from '../../utils/i18n/prefix'
import {
  ApplicationError,
  DatabaseConflictError,
  DatabaseError,
  DatabasePayloadSizeError,
  DatabaseValidationError,
  EmptyErrorFieldError,
  MalformedParametersError,
} from '../core/core.errors'
import { ErrorResponseData } from '../core/core.types'
import {
  ForbiddenFormError,
  FormDeletedError,
  FormNotFoundError,
  FormRespondentNotWhitelistedError,
  FormRespondentSingleSubmissionValidationError,
  FormWhitelistSettingNotFoundError,
  PrivateFormError,
} from '../form/form.errors'
import { isFormEncryptModeOrMultirespondent } from '../form/form.utils'
import { MYINFO_LOGIN_COOKIE_NAME } from '../myinfo/myinfo.constants'
import {
  MyInfoHashDidNotMatchError,
  MyInfoHashingError,
  MyInfoInvalidLoginCookieError,
  MyInfoMissingHashError,
  MyInfoMissingLoginCookieError,
} from '../myinfo/myinfo.errors'
import { MyInfoKey } from '../myinfo/myinfo.types'
import {
  InvalidPaymentProductsError,
  PaymentNotFoundError,
} from '../payments/payments.errors'
import {
  CreateRedirectUrlError,
  InvalidJwtError,
  MissingJwtError,
  VerifyJwtError,
} from '../spcp/spcp.errors'
import { JwtName } from '../spcp/spcp.types'
import { MissingUserError } from '../user/user.errors'
import { MalformedVerifiedContentError } from '../verified-content/verified-content.errors'

import { MYINFO_PREFIX } from './email-submission/email-submission.constants'
import { ResponseFormattedForEmail } from './email-submission/email-submission.types'
import {
  SnapshotWriteError,
  V1ContentMappingError,
} from './multirespondent-submission/webhook/submission-snapshot.errors'
import {
  AttachmentIdCollisionError,
  AttachmentSizeLimitExceededError,
  AttachmentTooLargeError,
  AttachmentUploadError,
  ConflictError,
  DownloadCleanFileFailedError,
  ExpectedResponseNotFoundError,
  FeatureDisabledError,
  GuardDutyDownloadCleanFileFailedError,
  GuardDutyFileAlreadyScannedError,
  GuardDutyInvalidFileKeyError,
  GuardDutyMaliciousFileDetectedError,
  GuardDutyParseVirusScannerLambdaPayloadError,
  GuardDutyVirusScanFailedError,
  InvalidEncodingError,
  InvalidFieldIdError,
  InvalidFileExtensionError,
  InvalidFileKeyError,
  InvalidMultiAttachmentError,
  InvalidWorkflowTypeError,
  MissingSubmitterIdError,
  MrfAssigneeAlreadyAssignedError,
  MrfFixChangesWorkflowPathError,
  MrfReminderInvalidWorkflowStepError,
  MrfReminderLimitReachedError,
  MrfReminderRecipientEmailsEmptyError,
  MrfSendBackClearFailedError,
  MrfSendBackInvalidStepError,
  MrfStepLinkSupersededError,
  MrfStepLoginSuspendedError,
  MrfSubmissionStaleError,
  MrfWorkflowActionsUnavailableError,
  MrfWorkflowNotPendingError,
  MrfWorkflowOverflowError,
  MrfWorkflowStoppedError,
  ParseVirusScannerLambdaPayloadError,
  ProcessingError,
  ResponseModeError,
  StepTokenVerificationError,
  SubmissionFailedError,
  SubmissionNotFoundError,
  SubmissionSaveError,
  UnsupportedSettingsError,
  ValidateFieldError,
  ValidateFieldErrorV4,
  VirusScanFailedError,
} from './submission.errors'
import {
  FilteredResponse,
  ProcessedChildrenResponse,
  ProcessedFieldResponse,
  ProcessedSingleAnswerResponse,
} from './submission.types'

const logger = createLoggerWithLabel(module)

type ResponseModeFilterParam = {
  fieldType: BasicField
}

const MB_MULTIPLIER = 1000000

export const sendRouteError = (
  res: Response,
  routeError: ErrorResponseData,
  extraBody: Record<string, unknown> = {},
) => {
  return res.status(routeError.statusCode).json({
    ...buildErrorDto(routeError),
    ...extraBody,
  })
}

/**
 * Names the login an expired or missing login cookie belongs to, so
 * respondents are told which login to redo. Myinfo forms log in with Singpass.
 */
const getLoginName = (error: ApplicationError) => {
  if (
    error instanceof MyInfoMissingLoginCookieError ||
    error instanceof MyInfoInvalidLoginCookieError
  ) {
    return 'Singpass'
  }
  const authType = 'authType' in error ? error.authType : undefined
  switch (authType) {
    case FormAuthType.SP:
    case FormAuthType.MyInfo:
      return 'Singpass'
    case FormAuthType.CP:
      return 'Corppass'
    default:
      return undefined
  }
}

/**
 * Handler to map ApplicationErrors to their correct status code and error
 * messages.
 * @param error The error to retrieve the status codes and error messages
 */
const errorMapper: MapRouteError = (
  error,
  coreErrorMessage = 'Sorry, something went wrong. Please try again.',
) => {
  switch (error.constructor) {
    case AttachmentUploadError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage:
          'Could not upload attachments for submission. For assistance, please contact the person who asked you to fill in this form.',
        errorMessageKey: i18nKey(ErrorPrefix.Submission, 'files.uploadFailed'),
      }
    case SnapshotWriteError:
    case V1ContentMappingError:
    case SubmissionSaveError:
      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        errorMessage: error.message,
        errorMessageKey: i18nKey(ErrorPrefix.Submission, 'saveFailed'),
      }
    case CreateRedirectUrlError:
      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        errorMessage: coreErrorMessage,
        errorMessageKey: i18nKey(ErrorPrefix.Submission, 'loginFailed'),
      }
    case FormRespondentNotWhitelistedError:
      return {
        statusCode: StatusCodes.FORBIDDEN,
        errorMessage: error.message,
      }
    case MrfStepLinkSupersededError:
    case StepTokenVerificationError:
      return {
        statusCode: StatusCodes.FORBIDDEN,
        errorMessage: error.message,
      }
    case MrfSubmissionStaleError:
      return {
        statusCode: StatusCodes.CONFLICT,
        errorMessage: error.message,
      }
    case MrfStepLoginSuspendedError:
      return {
        statusCode: StatusCodes.UNPROCESSABLE_ENTITY,
        errorMessage: error.message,
      }
    case FormRespondentSingleSubmissionValidationError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage: error.message,
      }
    case MissingJwtError:
    case VerifyJwtError:
    case InvalidJwtError:
    case MyInfoMissingLoginCookieError:
    case MyInfoInvalidLoginCookieError:
    case MalformedVerifiedContentError: {
      const loginName = getLoginName(error)
      return loginName
        ? {
            statusCode: StatusCodes.UNAUTHORIZED,
            errorMessage: `Your ${loginName} login has expired. Please log in again to submit your form.`,
            errorMessageKey: i18nKey(
              ErrorPrefix.Submission,
              `loginExpired.${loginName.toLowerCase()}`,
            ),
          }
        : {
            statusCode: StatusCodes.UNAUTHORIZED,
            errorMessage:
              'Your login has expired. Please log in again to submit your form.',
            errorMessageKey: i18nKey(ErrorPrefix.Submission, 'loginFailed'),
          }
    }
    case MyInfoMissingHashError:
      return {
        statusCode: StatusCodes.GONE,
        errorMessage:
          'Your Myinfo verification has expired. Refresh the page and submit again.',
        errorMessageKey: i18nKey(ErrorPrefix.Submission, 'myInfo.expired'),
      }
    case MyInfoHashDidNotMatchError:
      return {
        statusCode: StatusCodes.UNAUTHORIZED,
        errorMessage:
          'Your Myinfo details could not be verified. Refresh the page and submit again.',
        errorMessageKey: i18nKey(ErrorPrefix.Submission, 'myInfo.failed'),
      }
    case MyInfoHashingError:
      return {
        statusCode: StatusCodes.SERVICE_UNAVAILABLE,
        errorMessage:
          'Your Myinfo details cannot be verified right now. Please try again later.',
        errorMessageKey: i18nKey(ErrorPrefix.Submission, 'myInfo.unavailable'),
      }
    case MissingUserError:
      return {
        statusCode: StatusCodes.UNPROCESSABLE_ENTITY,
        errorMessage: error.message,
      }
    case FormNotFoundError:
      return {
        statusCode: StatusCodes.NOT_FOUND,
        errorMessage: error.message,
        errorMessageKey: i18nKey(ErrorPrefix.PublicFormPage, 'notFound'),
      }
    case ResponseModeError:
    case InvalidPaymentProductsError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage: error.message,
      }
    case FeatureDisabledError:
    case ForbiddenFormError:
      return {
        statusCode: StatusCodes.FORBIDDEN,
        errorMessage: error.message,
      }
    case FormDeletedError:
      return {
        statusCode: StatusCodes.GONE,
        errorMessage: error.message,
        errorMessageKey: i18nKey(ErrorPrefix.PublicFormPage, 'deleted'),
      }
    case PrivateFormError:
      return {
        statusCode: StatusCodes.NOT_FOUND,
        errorMessage:
          'This form has been taken down. For assistance, please contact the person who asked you to fill in this form.',
        errorMessageKey: i18nKey(ErrorPrefix.PublicFormPage, 'takenDown'),
      }
    case CaptchaConnectionError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage:
          'The captcha could not be verified. Please submit again in a few minutes.',
        errorMessageKey: i18nKey(ErrorPrefix.Submission, 'captcha.connection'),
      }
    case VerifyCaptchaError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage: 'Captcha was incorrect. Please submit again.',
        errorMessageKey: i18nKey(ErrorPrefix.Submission, 'captcha.incorrect'),
      }
    case MissingCaptchaError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage: 'Captcha was missing. Please refresh and submit again.',
        errorMessageKey: i18nKey(ErrorPrefix.Submission, 'captcha.missing'),
      }
    case TurnstileConnectionError:
      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        errorMessage:
          'The captcha could not be verified. Please submit again in a few minutes.',
        errorMessageKey: i18nKey(
          ErrorPrefix.Submission,
          'turnstile.connection',
        ),
      }
    case VerifyTurnstileError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage: 'Captcha was incorrect. Please refresh and submit again.',
        errorMessageKey: i18nKey(
          ErrorPrefix.Submission,
          'turnstile.incorrectParameters',
        ),
      }
    case MissingTurnstileError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage: 'Captcha was missing. Please refresh and submit again.',
        errorMessageKey: i18nKey(
          ErrorPrefix.Submission,
          'turnstile.missingChallenge',
        ),
      }
    case MalformedParametersError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage: error.message,
      }
    case UnsupportedSettingsError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage: error.message,
        errorMessageKey: error.messageKey,
      }
    case SubmissionNotFoundError:
      return {
        statusCode: StatusCodes.NOT_FOUND,
        errorMessage: error.message,
      }
    case InvalidEncodingError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage:
          'Your form could not be submitted. Check your answers and submit again.',
        errorMessageKey: i18nKey(
          ErrorPrefix.Submission,
          'validation.invalidData',
        ),
      }
    case DatabasePayloadSizeError:
      return {
        statusCode: StatusCodes.REQUEST_TOO_LONG,
        errorMessage:
          'Submission too large to be saved. Please reduce the size of your submission and try again.',
        errorMessageKey: i18nKey(
          ErrorPrefix.Submission,
          'validation.submissionTooLarge',
        ),
      }
    case ValidateFieldError:
    case ValidateFieldErrorV4:
    case DatabaseValidationError:
    case InvalidFileExtensionError:
    case InvalidMultiAttachmentError:
    case AttachmentTooLargeError:
    case ProcessingError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage:
          'There is something wrong with your form submission. Please check your responses and try again. If the problem persists, please refresh the page.',
        errorMessageKey: i18nKey(
          ErrorPrefix.Submission,
          'validation.invalidSubmission',
        ),
      }
    case DatabaseConflictError:
    case ConflictError:
      return {
        statusCode: StatusCodes.CONFLICT,
        errorMessage:
          'The form has been updated. Please refresh and submit again.',
        errorMessageKey: i18nKey(
          ErrorPrefix.Submission,
          'validation.formUpdated',
        ),
      }
    case MissingSubmitterIdError:
      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        errorMessage: error.message,
        errorMessageKey: i18nKey(
          ErrorPrefix.Submission,
          'mrf.missingSubmitterId',
        ),
      }
    case VirusScanFailedError:
    case GuardDutyVirusScanFailedError:
      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        errorMessage: error.message,
        errorMessageKey: i18nKey(
          ErrorPrefix.Submission,
          'files.virusScanFailed',
        ),
      }
    case DownloadCleanFileFailedError:
    case GuardDutyDownloadCleanFileFailedError:
      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        errorMessage: error.message,
        errorMessageKey: i18nKey(
          ErrorPrefix.Submission,
          'files.cleanFileDownloadFailed',
        ),
      }
    case FormWhitelistSettingNotFoundError:
    case PaymentNotFoundError:
    case CreatePresignedPostError:
    case DatabaseError:
    case EmptyErrorFieldError:
    case ParseVirusScannerLambdaPayloadError:
    case GuardDutyParseVirusScannerLambdaPayloadError:
      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        errorMessage: error.message,
      }
    case SubmissionFailedError:
    case InvalidFieldIdError:
    case InvalidFileKeyError:
    case GuardDutyInvalidFileKeyError:
    case GuardDutyFileAlreadyScannedError:
    case GuardDutyMaliciousFileDetectedError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage: error.message,
      }
    case AttachmentSizeLimitExceededError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage: error.message,
        errorMessageKey: i18nKey(
          ErrorPrefix.Submission,
          'files.totalSizeExceeded',
        ),
      }
    case ExpectedResponseNotFoundError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage: error.message,
        errorMessageKey: i18nKey(
          ErrorPrefix.Submission,
          'mrf.expectedResponseNotFound',
        ),
      }
    case InvalidWorkflowTypeError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage: error.message,
        errorMessageKey: i18nKey(
          ErrorPrefix.Submission,
          'mrf.invalidWorkflowType',
        ),
      }
    case MrfReminderInvalidWorkflowStepError:
    case MrfReminderLimitReachedError:
    case MrfReminderRecipientEmailsEmptyError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage: error.message,
      }
    case MrfWorkflowStoppedError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage:
          'This workflow has been stopped. Contact the form admin who gave you this form link.',
        errorMessageKey: i18nKey(ErrorPrefix.Submission, 'mrf.workflowStopped'),
      }
    case MrfSendBackInvalidStepError:
    case MrfSendBackClearFailedError:
    case MrfFixChangesWorkflowPathError:
    case MrfAssigneeAlreadyAssignedError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage: error.message,
      }
    case MrfWorkflowActionsUnavailableError:
      return {
        statusCode: StatusCodes.FORBIDDEN,
        errorMessage: error.message,
      }
    case MrfWorkflowNotPendingError:
      return {
        statusCode: StatusCodes.CONFLICT,
        errorMessage:
          'This workflow is no longer pending. Refresh to see its latest status.',
        errorMessageKey: i18nKey(ErrorPrefix.Submission, 'mrf.noLongerPending'),
      }
    case MrfWorkflowOverflowError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage:
          'The link you used is no longer valid. Please contact the form admin that gave you this link.',
        errorMessageKey: i18nKey(ErrorPrefix.Submission, 'mrf.invalidLink'),
      }
    case AttachmentIdCollisionError:
    case MailSendError:
      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        errorMessage: error.message,
        errorMessageKey: i18nKey(ErrorPrefix.Submission, 'generic'),
      }
    default:
      logger.error({
        message: 'Unknown route error observed',
        meta: {
          action: 'mapRouteError',
        },
        error,
      })

      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        errorMessage: 'Something went wrong. Please try again.',
        errorMessageKey: i18nKey(ErrorPrefix.Submission, 'generic'),
      }
  }
}

export const mapRouteError: MapRouteErrors =
  genericMapRouteErrorTransform(errorMapper)

/**
 * Returns the file size limit in MB based on whether request is an email-mode submission
 * @param isEmailMode boolean flag of whether request is in email-mode
 * @returns 7 if email mode, 20 if not
 */
export const fileSizeLimit = (responseMode: FormResponseMode) => {
  switch (responseMode) {
    case FormResponseMode.Email:
      return 7
    case FormResponseMode.Encrypt:
    case FormResponseMode.Multirespondent:
      return 20
  }
}

export const checkFormIsEncryptModeOrMultirespondent = (
  form: IPopulatedForm,
): Result<
  IPopulatedEncryptedForm | IPopulatedMultirespondentForm,
  ResponseModeError
> => {
  return isFormEncryptModeOrMultirespondent(form)
    ? ok(form)
    : err(
        new ResponseModeError(
          [FormResponseMode.Encrypt, FormResponseMode.Multirespondent],
          form.responseMode,
        ),
      )
}

export const getEncryptedSubmissionModelByResponseMode = (
  responseMode: FormResponseMode,
): Result<
  IEncryptSubmissionModel | IMultirespondentSubmissionModel,
  ResponseModeError
> => {
  const EncryptSubmissionModel = getEncryptSubmissionModel(mongoose)
  const MultirespondentSubmissionModel =
    getMultirespondentSubmissionModel(mongoose)

  switch (responseMode) {
    case FormResponseMode.Encrypt:
      return ok(EncryptSubmissionModel)
    case FormResponseMode.Multirespondent:
      return ok(MultirespondentSubmissionModel)
    default:
      return err(
        new ResponseModeError(
          [FormResponseMode.Encrypt, FormResponseMode.Multirespondent],
          responseMode,
        ),
      )
  }
}

// TODO (FRM-1232): Refactor once encryption boundary has been shifted.
// Exported for testing.
export const getResponseModeFilter = (
  isEncrypted: boolean,
): (<T extends ResponseModeFilterParam>(responses: T[]) => T[]) => {
  if (isEncrypted) return encryptedResponseModeFilter
  else return clearResponseModeFilter
}

const clearResponseModeFilter = <T extends ResponseModeFilterParam>(
  responses: T[],
) => {
  return responses.filter(
    ({ fieldType }) => !FIELDS_TO_REJECT.includes(fieldType),
  )
}

// TODO (FRM-1232): Remove once encryption boundary has been shifted.
const encryptedResponseModeFilter = <T extends ResponseModeFilterParam>(
  responses: T[] = [],
) => {
  // To filter for autoreply-able fields.
  return responses.filter(({ fieldType }) =>
    [BasicField.Mobile, BasicField.Email].includes(fieldType),
  )
}

// TODO (FRM-1232): Remove once encryption boundary has been shifted.
const encryptedFormFieldModeFilter = <T extends FormField>(
  responses: T[] = [],
) => {
  // To filter for autoreply-able fields.
  return responses.filter((response) => {
    switch (response.fieldType) {
      case BasicField.Mobile:
        return response.isVerifiable
      case BasicField.Email:
        return response.autoReplyOptions.hasAutoReply || response.isVerifiable
      default:
        return false
    }
  })
}

// TODO (FRM-1232): Refactor once encryption boundary has been shifted.
// Exported for testing.
export const getFormFieldModeFilter = (
  isEncrypted: boolean,
): (<T extends FormField>(responses: T[]) => T[]) => {
  if (isEncrypted) return encryptedFormFieldModeFilter
  else return clearResponseModeFilter
}

/**
 * Extracts response data to be sent in email confirmations
 * @param responses Responses from form filler
 * @param formFields Fields from form object
 * @returns Array of data for email confirmations
 */
export const extractEmailConfirmationData = (
  responses: FieldResponse[],
  formFields: FormFieldSchema[] | undefined,
): AutoReplyMailData[] => {
  const fieldsById = keyBy(formFields, '_id')
  return responses.reduce<AutoReplyMailData[]>((acc, response) => {
    const field = fieldsById[response._id]
    if (
      field &&
      field.fieldType === BasicField.Email &&
      response.fieldType === BasicField.Email &&
      response.answer
    ) {
      const options = field.autoReplyOptions
      if (options.hasAutoReply) {
        acc.push({
          email: response.answer,
          subject: options.autoReplySubject,
          sender: options.autoReplySender,
          body: options.autoReplyMessage,
          includeFormSummary: options.includeFormSummary,
        })
      }
    }
    return acc
  }, [])
}

/**
 * Filter allowed form field responses from given responses and return the
 * array of responses with duplicates removed.
 *
 * @param form The form document
 * @param responses the responses that corresponds to the given form
 * @returns neverthrow ok() filtered list of allowed responses with duplicates (if any) removed
 * @returns neverthrow err(ConflictError) if the given form's form field ids count do not match given responses'
 */
export const getFilteredResponses = (
  form: IFormDocument,
  responses: FieldResponse[],
  isEncryptedMode: boolean,
): Result<FilteredResponse[], ConflictError> => {
  const responseModeFilter = getResponseModeFilter(isEncryptedMode)
  const formFieldModeFilter = getFormFieldModeFilter(isEncryptedMode)

  if (!form.form_fields) {
    return err(new ConflictError('Form fields are missing'))
  }
  // _id must be transformed to string as form response is jsonified.
  const fieldIds = formFieldModeFilter(form.form_fields).map((field) => ({
    _id: String(field._id),
  }))
  const uniqueResponses = uniqBy(responseModeFilter(responses), '_id')
  const results = intersectionBy(uniqueResponses, fieldIds, '_id')

  if (results.length < fieldIds.length) {
    const onlyInForm = differenceBy(fieldIds, results, '_id').map(
      ({ _id }) => _id,
    )

    return err(
      new ConflictError('Some form fields are missing', {
        formId: form._id,
        onlyInForm,
      }),
    )
  }
  return ok(results as FilteredResponse[])
}

export const getNormalisedResponseTime = (
  responseTimeMs: number,
  numVisibleFields: number,
) => {
  return (10 * responseTimeMs) / numVisibleFields
}

export const isAttachmentResponse = (
  response: ParsedClearFormFieldResponse,
): response is ParsedClearAttachmentResponse => {
  return (
    response.fieldType === BasicField.Attachment &&
    response.content !== undefined
  )
}

export const isAttachmentResponseV4 = (
  response: ParsedClearFormFieldResponseV4,
): response is ParsedClearAttachmentFieldResponseV4 => {
  return (
    response.fieldType === BasicField.Attachment &&
    'content' in response.answer &&
    response.answer.content !== undefined
  )
}

/**
 * Checks if a response is a quarantined attachment response to be processed by the virus scanner.
 */
export const isQuarantinedAttachmentResponse = (
  response: ParsedClearFormFieldResponse,
): response is ParsedClearAttachmentResponse => {
  return response.fieldType === BasicField.Attachment && response.answer !== ''
}

/**
 * Checks an array of attachments to see ensure that every
 * one of them is valid. The validity is determined by an
 * internal isInvalidFileExtension checker function, and
 * zip files are checked recursively.
 *
 * @param attachments - Array of file objects
 * @returns Whether all attachments are valid
 */
export const getInvalidFileExtensions = (
  attachments: IAttachmentInfo[],
  zipBudget?: FileValidation.ZipBudget,
): Promise<string[]> => {
  // Turn it into an array of promises that each resolve
  // to an array of file extensions that are invalid (if any)
  const promises = attachments.map((attachment) => {
    const { filename } = attachment
    // Special case where we found instances where the filename was not a string
    // See https://www.notion.so/opengov/TypeError-Cannot-read-properties-of-undefined-reading-split-in-file-validation-js-6f4dcc17e6fc48319d8f7f0f997685c2?pvs=4
    // We can remove this handling when the issue is found and fixed
    if (filename == null) {
      logger.error({
        message: 'A string is expected, but received null or undefined',
        meta: {
          action: 'getInvalidFileExtensions',
          filename,
        },
      })
      return Promise.reject(new Error('filename is required'))
    }
    const extension = FileValidation.getFileExtension(filename)
    if (FileValidation.isInvalidFileExtension(extension)) {
      return Promise.resolve([extension])
    }
    if (extension !== '.zip') return Promise.resolve([])
    return FileValidation.getInvalidFileExtensionsInZip(
      attachment.content,
      zipBudget,
    )
  })

  return Promise.all(promises).then((results) => flattenDeep(results))
}

export const isValidAttachmentId = (id: string) => {
  const parsed = parseAttachmentId(id)
  return (
    !!parsed &&
    mongoose.isObjectIdOrHexString(parsed.fieldId) &&
    (parsed.index ?? 0) < MAX_ATTACHMENTS_PER_FIELD
  )
}

export const fileSizeLimitBytes = (responseMode: FormResponseMode) => {
  return MB_MULTIPLIER * fileSizeLimit(responseMode)
}

/**
 * Checks whether the total size of attachments exceeds 7MB
 * @param attachments List of attachments
 * @returns true if total attachment size exceeds 7MB
 */
export const areAttachmentsMoreThanLimit = (
  attachments: IAttachmentInfo[],
  responseMode: FormResponseMode,
): boolean => {
  // Check if total attachments size is < 7mb
  const totalAttachmentSize = sumBy(attachments, (a) => a.content.byteLength)
  return totalAttachmentSize > fileSizeLimitBytes(responseMode)
}

/**
 * Extracts attachment fields from form responses
 * @param responses Form responses
 */
export const mapAttachmentsFromResponses = (
  responses: ParsedClearFormFieldResponse[],
): IAttachmentInfo[] => {
  // look for attachments in parsedResponses
  // Could be undefined if it is not required, or hidden
  return responses
    .filter(isAttachmentResponse)
    .flatMap(({ _id: fieldId, filename, content }) =>
      Buffer.isBuffer(content)
        ? [{ fieldId, filename, content }]
        : content.map((file) => ({ ...file, fieldId })),
    )
}

export const storedAttachmentSchema = z.object({
  encryptedFile: z.object({
    submissionPublicKey: z.string(),
    nonce: z.string(),
    binary: z.string(),
  }),
})

const encryptAttachment = async (
  attachment: Buffer,
  { id, publicKey }: { id: string; publicKey: string },
  version: number,
): Promise<z.infer<typeof storedAttachmentSchema> & { id: string }> => {
  let label

  try {
    label = 'Read file content'

    const fileContentsView = new Uint8Array(attachment)

    label = 'Encrypt content'
    // Crypto floor is fixed at the V3 cutover: submissions below wire version 3
    // predate cryptoV3. Deliberately a literal — the MRF wire version constant
    // moves on (4+), and shim-adapted stale-FE bodies keep version 3, so tying
    // this to the constant would flip their crypto class as the wire advances.
    const formsgSdkCrypto = version < 3 ? formsgSdk.crypto : formsgSdk.cryptoV3
    const encryptedAttachment = await formsgSdkCrypto.encryptFile(
      fileContentsView,
      publicKey,
    )

    label = 'Base64-encode encrypted content'
    const encodedEncryptedAttachment = {
      ...encryptedAttachment,
      binary: encodeBase64(encryptedAttachment.binary),
    }

    return { id, encryptedFile: encodedEncryptedAttachment }
  } catch (error) {
    logger.error({
      message: 'Error encrypting attachment',
      meta: {
        action: 'encryptAttachment',
        label,
        error,
      },
    })
    throw error
  }
}

export const getEncryptedAttachmentsMapFromAttachmentsMap = async (
  attachmentsMap: Record<string, Buffer>,
  publicKey: string,
  version: number,
): Promise<SubmissionAttachmentsMap> => {
  const attachmentPromises = Object.entries(attachmentsMap).map(
    ([id, attachment]) =>
      encryptAttachment(attachment, { id, publicKey }, version),
  )

  return Promise.all(attachmentPromises).then((encryptedAttachmentsMeta) =>
    chain(encryptedAttachmentsMeta)
      .keyBy('id')
      // Remove id from object.
      .mapValues((v) => omit(v, 'id'))
      .value(),
  )
}

/**
 * Determines the prefix for a question based on whether it is verified
 * by MyInfo.
 * @param response
 * @param hashedFields Field ids of hashed fields.
 * @returns the prefix
 */
export const getMyInfoPrefix = (
  response: ResponseFormattedForEmail | ProcessedFieldResponse,
  hashedFields: Set<MyInfoKey>,
): string => {
  /* encrypt mode children fields have ids e.g. childrenbirthrecords.67585515e1ced6d790a91e14.childname.0
   * without the suffixed child name. So we check if any hashed fields starts with response id
   */
  const isResponseMyInfoChildren =
    response.fieldType === BasicField.Children &&
    Array.from(hashedFields).some((field) => field.startsWith(response._id))

  return !!response.myInfo?.attr &&
    (hashedFields.has(response._id) || isResponseMyInfoChildren)
    ? MYINFO_PREFIX
    : ''
}

/**
 * Expands child subfields into individual fields, so that they are no longer nested under
 * 1 parent field.
 * @param response
 * @returns
 */
export const getAnswersForChild = (
  response: ProcessedChildrenResponse,
): ProcessedSingleAnswerResponse[] => {
  const subFields = response.childSubFieldsArray
  const qnChildIdx = response.childIdx ?? 0
  if (!subFields) {
    return []
  }
  return response.answerArray.flatMap((arr, childIdx) => {
    return arr.map((answer, idx) => {
      const subfield = subFields[idx]
      return {
        // Recreates the individual _id of the child field based on the parent field's _id and the subfield
        // e.g., childrenbirthrecords.67585515e1ced6d790a91e14.childname.0
        _id: `${MyInfoAttribute.ChildrenBirthRecords}.${response._id}.${subFields[idx]}.${childIdx}`,
        fieldType: response.fieldType,
        // qnChildIdx represents the index of the MyInfo field
        // childIdx represents the index of the child in this MyInfo field.
        // New submissions have one child; responses stored before v2.0 can have
        // more and must keep exploding the same way.
        question: `Child ${qnChildIdx + childIdx + 1} ${
          MYINFO_ATTRIBUTE_MAP[subfield].description
        }`,
        myInfo: {
          attr: subFields[idx] as unknown as MyInfoAttribute,
        },
        isVisible: response.isVisible,
        isUserVerified: response.isUserVerified,
        answer,
      }
    })
  })
}

/**
 * Generates a hash to mask the original submitterId.
 * @param id
 * @returns
 */

export const generateHashedSubmitterId = (id: string, salt: string) => {
  return crypto
    .createHash('sha256')
    .update(id + salt)
    .digest('hex')
}

export const generateLegacyHashedSubmitterId = (id: string) =>
  generateHashedSubmitterId(id, 'undefined')

export const matchSubmitterId = (
  submitterId: string,
  legacySubmitterId?: string,
) =>
  legacySubmitterId ? { $in: [submitterId, legacySubmitterId] } : submitterId

/**
 * Returns the cookie name based on auth type
 * Valid AuthTypes are SP / CP / MyInfo
 */
export const getCookieNameByAuthType = (
  authType: FormAuthType.SP | FormAuthType.CP | FormAuthType.MyInfo,
): string => {
  switch (authType) {
    case FormAuthType.MyInfo:
      return MYINFO_LOGIN_COOKIE_NAME
    default:
      return JwtName[authType]
  }
}

/**
 * Determines the workflow status of a submission based on the submitted steps and the total number of steps.
 * @param submittedSteps - The submitted steps of the submission.
 * @param numTotalSteps - The total number of steps in the workflow.
 * @returns The workflow status of the submission based on the enum `WorkflowStatus`.
 * Otherwise, returns `undefined` if no submitted steps or total steps are found or when no workflow has been defined by the form admin.
 */
export const getMrfSubmissionWorkflowStatus = (
  submittedSteps: SubmittedStep[],
  numTotalSteps: number,
  workflowStep?: number,
): WorkflowStatus | undefined => {
  if (submittedSteps.length <= 0 && numTotalSteps > 0 && workflowStep === -1) {
    return WorkflowStatus.PENDING
  }
  if (submittedSteps.length <= 0 || numTotalSteps <= 0) {
    // NOTE: this occurs when no steps are recorded for submissions prior to this change or when no workflow is defined.
    return undefined
  }
  const latestSubmittedStep = submittedSteps[submittedSteps.length - 1]
  if (
    latestSubmittedStep.isApproval &&
    latestSubmittedStep.status === WorkflowStatus.REJECTED
  ) {
    return WorkflowStatus.REJECTED
  }
  if (submittedSteps.length === numTotalSteps) {
    const latestApprovalStep = submittedSteps
      .slice()
      .reverse()
      .find((step) => step.isApproval) as SubmittedApprovalStep | undefined
    if (
      latestApprovalStep &&
      latestApprovalStep.status === WorkflowStatus.APPROVED
    ) {
      return WorkflowStatus.APPROVED
    }
    return WorkflowStatus.COMPLETED
  }
  return WorkflowStatus.PENDING
}

/**
 * Builds the metadata for a multirespondent form submission.
 */
export const buildMrfMetadata = ({
  workflow,
  workflowStep,
  submittedSteps,
  stoppedAt,
}: Pick<
  IMultirespondentSubmissionSchema,
  'workflow' | 'workflowStep' | 'submittedSteps' | 'stoppedAt'
>): SubmissionMrfMetadata => {
  const workflowCurrentStepNumber = workflowStep + 1 // since workflowStep is zero indexed.
  const workflowNumTotalSteps = workflow.length
  const workflowStatus = getMrfSubmissionWorkflowStatus(
    submittedSteps ?? [],
    workflow.length,
    workflowStep,
  )

  const lastSubmittedAt =
    submittedSteps && submittedSteps.length > 0
      ? submittedSteps[submittedSteps.length - 1].submittedAt.toString()
      : undefined

  const nextStepRecipientEmails =
    submittedSteps && submittedSteps.length > 0
      ? submittedSteps[submittedSteps.length - 1].nextStepRecipientEmails
      : []
  const hasNextStepRecipientEmails =
    !!nextStepRecipientEmails && nextStepRecipientEmails.length > 0

  return {
    workflowCurrentStepNumber,
    workflowNumTotalSteps,
    workflowStatus,
    lastSubmittedAt,
    hasNextStepRecipientEmails,
    ...(stoppedAt ? { stoppedAt: new Date(stoppedAt).toISOString() } : {}),
  }
}

// TODO (settings-integrations-json): return !isEmailJsonDisabled alone when GA
export const shouldIncludeEmailJson = ({
  growthbook,
  isEmailJsonDisabled,
}: {
  growthbook?: GrowthBook
  isEmailJsonDisabled?: boolean
}): boolean =>
  !(
    growthbook?.isOn(featureFlags.settingsIntegrationsJson) &&
    isEmailJsonDisabled
  )

// TODO (keep-v4-response-format): remove once no admin relies on the old format
export const isKeepV4ResponseFormatOn = (growthbook?: GrowthBook): boolean =>
  growthbook?.isOn(featureFlags.keepV4ResponseFormat) ?? false

export const isAdminEmailPdfEnabled = ({
  growthbook,
  formFields,
}: {
  growthbook?: GrowthBook
  formFields: FormFieldSchema[]
}) => {
  if (!growthbook) {
    return false
  }
  const adminEmailPdfFeatureValue = growthbook.getFeatureValue(
    featureFlags.adminEmailPdf,
    AdminEmailPdfFeatureValue.OFF,
  )
  if (adminEmailPdfFeatureValue === AdminEmailPdfFeatureValue.ON) {
    return true
  }
  if (adminEmailPdfFeatureValue === AdminEmailPdfFeatureValue.SIGNATURES_ONLY) {
    return formFields.some((field) => field.fieldType === BasicField.Signature)
  }
  return false
}
