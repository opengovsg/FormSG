import type {
  ChildrenAnswerV4,
  FieldResponsesV4,
  FieldResponseV4,
  StringAnswerV4,
  TableAnswerV4,
} from '@opengovsg/formsg-sdk'
import {
  ATTACHMENT_QUESTION_PREFIX,
  CLIENT_CHECKBOX_OTHERS_INPUT_VALUE,
} from 'formsg-shared/constants'
import {
  MYINFO_ATTRIBUTE_MAP,
  MYINFO_CHILD_TYPE_LABELS,
} from 'formsg-shared/constants/field/myinfo'
import {
  BasicField,
  ChildrenCompoundFieldBase,
  FormAuthType,
  FormFieldDto,
  FormMetadata,
  FormWorkflowStepDto,
  MultirespondentSubmissionDto,
  MyInfoChildAttributes,
  MyInfoChildrenScope,
  PublicMultirespondentSubmissionDto,
  SubmissionPaymentDto,
  SubmissionType,
  TableFieldDto,
  WorkflowType,
} from 'formsg-shared/types'
import {
  answerKey as addressAnswerKeys,
  handleAddressResponseDisplay,
} from 'formsg-shared/utils/address'
import {
  toAddressInput,
  toTableInput,
} from 'formsg-shared/utils/flatten-v4-to-v1'
import { applyMyInfoPrefixToFormFields } from 'formsg-shared/utils/myinfo-prefix'
import {
  computeAddressAnswerValue,
  computeCheckboxAnswerValue,
  computeDateAnswerValue,
  computeTableAnswerValue,
} from 'formsg-shared/utils/response-value-rules'
import { SIGNATURE_CAPTURED_STRING } from 'formsg-shared/utils/signature'
import { stripDropdownFieldOptionsToRecipientsMap } from 'formsg-shared/utils/strip-dropdown-field-optionsToRecipientsMap'
import { stripWorkflowEmails } from 'formsg-shared/utils/strip-workflow-emails'
import type { AddressAnswerV4 } from 'formsg-shared/utils/v4-answer'
import jwt from 'jsonwebtoken'
import { get, once, uniqBy } from 'lodash'
import moment from 'moment'
import { err, ok, Result } from 'neverthrow'

import {
  EmailRespondentConfirmationField,
  FormFieldSchema,
  IMultirespondentSubmissionSchema,
  ISubmissionSchema,
  ITableFieldSchema,
  MultirespondentSubmissionData,
} from '../../../../types'
import {
  ParsedClearFormFieldResponsesV4,
  ParsedClearFormFieldResponseV4,
} from '../../../../types/api'
import config from '../../../config/config'
import { spcpMyInfoConfig } from '../../../config/features/spcp-myinfo.config'
import { AutoReplyMailData } from '../../../services/mail/mail.types'
import { convertToSignaturePngDataUri } from '../../../utils/convert-vector-array-to-png'
import { validateFieldV4 } from '../../../utils/field-validation'
import { checkIsResponseChangedV4 } from '../../../utils/field-validation/field-validation.utils'
import { FieldIdSet } from '../../../utils/logic-adaptor'
import { MyInfoHashDidNotMatchError } from '../../myinfo/myinfo.errors'
import { MyInfoKey } from '../../myinfo/myinfo.types'
import { getMyInfoChildHashKey } from '../../myinfo/myinfo.util'
import { startsWithSPCPFieldTitle } from '../../spcp/spcp.util'
import { toWorkflowEventDtos } from '../../workflow-event/workflow-event.service'
import {
  MYINFO_PREFIX,
  SIGNATURE_PREFIX,
  TABLE_PREFIX,
} from '../email-submission/email-submission.constants'
import {
  InvalidWorkflowTypeError,
  ProcessingError,
  ValidateFieldErrorV4,
} from '../submission.errors'
import {
  ProcessedChildrenResponse,
  ProcessedFieldResponse,
} from '../submission.types'
import { buildMrfMetadata } from '../submission.utils'
import { projectSubmittedStepForAdmin } from '../submitted-step-visibility'

import { MrfJwtPayload } from './multirespondent-submission.types'
import { isMyInfoVerifiedFieldId } from './myinfo-read-only-fields'

export const isSubmissionMultirespondentMode = (
  submission: ISubmissionSchema,
): submission is IMultirespondentSubmissionSchema => {
  return submission.submissionType === SubmissionType.Multirespondent
}

export const createMultirespondentSubmissionDto = (
  submissionData: MultirespondentSubmissionData,
  attachmentPresignedUrls: Record<string, string>,
  payment?: SubmissionPaymentDto,
): MultirespondentSubmissionDto => {
  return {
    submissionType: SubmissionType.Multirespondent,
    refNo: submissionData._id,
    payment,
    submissionTime: moment(submissionData.created)
      .tz('Asia/Singapore')
      .format('ddd, D MMM YYYY, hh:mm:ss A'),

    form_fields: applyMyInfoPrefixToFormFields(
      submissionData.form_fields,
      submissionData.myInfoReadOnlyFields ?? [],
    ),
    form_logics: submissionData.form_logics,
    authType: submissionData.authType,
    workflow: submissionData.workflow,

    submissionPublicKey: submissionData.submissionPublicKey,
    encryptedContent: submissionData.encryptedContent,
    verifiedContent: submissionData.verifiedContent,
    encryptedSubmissionSecretKey: submissionData.encryptedSubmissionSecretKey,
    encryptedStepToken: submissionData.encryptedStepToken,
    attachmentMetadata: attachmentPresignedUrls,
    version: submissionData.version,
    workflowStep: submissionData.workflowStep,
    mrfVersion: submissionData.mrfVersion,
    mrfMeta: buildMrfMetadata({
      workflow: submissionData.workflow,
      workflowStep: submissionData.workflowStep,
      submittedSteps: submissionData.submittedSteps,
      stoppedAt: submissionData.stoppedAt,
    }),
    submittedSteps: submissionData.submittedSteps?.map(
      projectSubmittedStepForAdmin,
    ),
    workflowEvents: toWorkflowEventDtos(submissionData.workflowEvents),
  }
}

/**
 * Strips sensitive information from multirespondent submission data for public view
 * @param submissionData Multirespondent submission data to strip sensitive information from
 * @param attachmentPresignedUrls Attachment presigned URLs to include in the public multirespondent submission data
 * @returns Public multirespondent submission data with stripped sensitive information
 */
export const createPublicMultirespondentSubmissionDto = (
  submissionData: MultirespondentSubmissionData,
  attachmentPresignedUrls: Record<string, string>,
): PublicMultirespondentSubmissionDto => {
  const multirespondentSubmissionDto = createMultirespondentSubmissionDto(
    submissionData,
    attachmentPresignedUrls,
  )
  return {
    ...multirespondentSubmissionDto,
    ...(submissionData.workflowStep <
      (submissionData.submittedSteps?.length ?? 0) - 1 &&
    submissionData.correctionClearFieldIds?.length
      ? { correctionClearFieldIds: submissionData.correctionClearFieldIds }
      : {}),
    form_fields: stripDropdownFieldOptionsToRecipientsMap(
      submissionData.form_fields,
    ),
    workflow: stripWorkflowEmails(submissionData.workflow),
    encryptedStepToken: undefined,
    submittedSteps: undefined,
    // Events name the admins who acted, so they never reach respondents.
    workflowEvents: undefined,
  }
}

export const getEmailFromResponses = (
  fieldId: string,
  responses: FieldResponsesV4,
): string | null => {
  const field = responses[fieldId]
  if (!field || field.fieldType !== BasicField.Email) return null // Not an error, misconfigured or respondent has not filled.
  return (field.answer as { value: string }).value
}

export const extractEmailAnswersFromResponses = (
  responses: FieldResponsesV4,
): string[] => {
  if (!responses) return []
  return Object.values(responses)
    .filter((response) => response.fieldType === BasicField.Email)
    .map((response) => (response.answer as { value: string }).value)
    .filter(Boolean)
}

const getConditionalFieldEmailRecipient = (
  form_fields: FormFieldSchema[] | FormFieldDto[],
  fieldId: string | undefined,
  responses: FieldResponsesV4,
): string[] => {
  if (!fieldId) return [] // Not an error, the step was never finished.

  const conditionalField = form_fields.find(
    (field) => field._id.toString() === fieldId.toString(),
  )
  const conditionalFieldResponse = responses[fieldId]

  const isFieldValid =
    !!conditionalField &&
    conditionalField.fieldType === BasicField.Dropdown &&
    !!conditionalField.optionsToRecipientsMap

  const isResponseValid =
    !!conditionalFieldResponse &&
    conditionalFieldResponse.fieldType === BasicField.Dropdown

  if (!isFieldValid || !isResponseValid) {
    return [] // Not an error, misconfigured or respondent has not filled.
  }

  const answerValue = (conditionalFieldResponse.answer as { value: string })
    .value
  const emailRecipients =
    conditionalField?.optionsToRecipientsMap?.[answerValue] ?? []

  return emailRecipients
}

export const retrieveWorkflowStepEmailAddresses = (
  form: { form_fields: FormFieldSchema[] | FormFieldDto[] },
  step: FormWorkflowStepDto,
  responses: FieldResponsesV4,
): Result<string[], InvalidWorkflowTypeError> => {
  if (!step) return ok([]) // Not an error, just that the form has gone past its predefined workflow
  switch (step.workflow_type) {
    case WorkflowType.Static: {
      return ok(step.emails)
    }
    case WorkflowType.Dynamic: {
      const email = getEmailFromResponses(step.field, responses)
      if (!email) return ok([])
      return ok([email])
    }
    case WorkflowType.Conditional: {
      return ok(
        getConditionalFieldEmailRecipient(
          form.form_fields,
          step.conditional_field,
          responses,
        ),
      )
    }
    case WorkflowType.Hybrid: {
      const emails = [
        ...step.emails,
        ...step.email_fields.flatMap(
          (fieldId) => getEmailFromResponses(fieldId, responses) || [],
        ),
        ...step.dropdown_fields.flatMap((fieldId) =>
          getConditionalFieldEmailRecipient(
            form.form_fields,
            fieldId,
            responses,
          ),
        ),
      ]
      return ok(uniqBy(emails, (email) => email.toLowerCase()))
    }
    default: {
      return err(new InvalidWorkflowTypeError())
    }
  }
}

/**
 * Validates each field by individual field rules.
 * @param formId formId, used for logging
 * @param formFields all form fields in the form. Purpose: used to validate responses against the form field properties.
 * @param responses responses to validate
 * @param workflowStep the workflow step this submission targets (0 = initial submission)
 * @param stepAuthType login of the step being submitted (Step 1: the form's)
 * @param formAuthType the form's auth type, from the form definition
 * @param hasMyInfoLogin whether Step 1 or a later step of the submission's saved workflow logs in with MyInfo
 * @param stepFieldIds fields the step being submitted may fill in
 * @param isMrfChildrenEnabled whether the mrf-children feature flag is on; fail closed when unknown
 * @returns initial responses if all responses are valid, else an error.
 */
const isFieldRequired = (field: FormFieldDto): boolean => {
  switch (field.fieldType) {
    case BasicField.Section:
    case BasicField.Statement:
    case BasicField.Image:
      return false
    case BasicField.Table:
      return field.columns.some((column) => column.required)
    default:
      return !!field.required
  }
}

export const validateMrfFieldResponses = ({
  formId,
  visibleFieldIds,
  formFields,
  responses,
  previousResponses,
  workflowStep,
  stepAuthType,
  formAuthType,
  hasMyInfoLogin = false,
  stepFieldIds = new Set(),
  isMrfChildrenEnabled,
}: {
  formId: string
  visibleFieldIds: FieldIdSet
  formFields: FormFieldDto[]
  responses: ParsedClearFormFieldResponsesV4
  previousResponses?: ParsedClearFormFieldResponsesV4
  workflowStep: number
  stepAuthType: FormAuthType
  formAuthType: FormAuthType
  hasMyInfoLogin?: boolean
  stepFieldIds?: ReadonlySet<string>
  isMrfChildrenEnabled: boolean
}): Result<
  ParsedClearFormFieldResponsesV4,
  ValidateFieldErrorV4 | ProcessingError
> => {
  const idToFieldMap = formFields.reduce<{
    [fieldId: string]: FormFieldDto
  }>((acc, field) => {
    acc[field._id] = field
    return acc
  }, {})

  const missingRequiredField = formFields.find((field) => {
    const fieldId = String(field._id)
    return (
      stepFieldIds.has(fieldId) &&
      visibleFieldIds.has(fieldId) &&
      !responses[fieldId] &&
      isFieldRequired(field)
    )
  })
  if (missingRequiredField) {
    return err(
      new ValidateFieldErrorV4('Required field is missing').withField(
        missingRequiredField,
      ),
    )
  }

  for (const [responseId, response] of Object.entries(responses)) {
    const formField = idToFieldMap[responseId]
    if (!formField) {
      return err(
        new ProcessingError('Response Id does not match form field Ids'),
      )
    }

    // Children (MyInfo child records) responses are only accepted while the
    // mrf-children feature flag is on, and either filled in by a step after
    // its own MyInfo login, or carried forward unchanged from an earlier
    // step. A tampered carried-forward answer is still rejected here.
    if (response.fieldType === BasicField.Children) {
      const prevResponse = previousResponses?.[responseId]
      const isFilledByThisStep =
        stepAuthType === FormAuthType.MyInfo &&
        (workflowStep === 0 || stepFieldIds.has(responseId))
      // Only a Myinfo login, on Step 1 or a later step, can have filled it.
      const isCarriedForward =
        workflowStep > 0 &&
        (hasMyInfoLogin || formAuthType === FormAuthType.MyInfo) &&
        !!prevResponse &&
        !checkIsResponseChangedV4({ response, prevResponse })
      const isChildrenResponseAllowed =
        isMrfChildrenEnabled && (isFilledByThisStep || isCarriedForward)
      if (!isChildrenResponseAllowed) {
        return err(
          new ValidateFieldErrorV4(
            'Children field type is not supported for this MRF submission',
          ).withField(formField),
        )
      }
    }

    const validateFieldV4Result = validateFieldV4({
      formId,
      formField,
      response,
      prevResponse: previousResponses?.[responseId],
      isVisible: visibleFieldIds.has(responseId),
    })
    if (validateFieldV4Result.isErr()) {
      return err(validateFieldV4Result.error.withField(formField))
    }
  }

  return ok(responses)
}

/**
 * Every MyInfo-prefillable field type allowed on MRF (Children excluded)
 * carries a V4 answer of shape `{ value: string, ... }`. Extracts the string
 * value, or undefined for any other shape.
 */
const extractV4StringAnswer = (
  response: ParsedClearFormFieldResponseV4,
): string | undefined => {
  const value = get(response.answer, 'value')
  return typeof value === 'string' ? value : undefined
}

/**
 * Adapts a Children V4 response into the ProcessedChildrenResponse shape that
 * handleMyInfoChildHashResponse consumes: a positional answerArray (one
 * subarray per child, values ordered by the *field definition's*
 * childrenSubFields, name first) plus childSubFieldsArray. The per-child hash
 * keys derive from (fieldId, subField, childIndex, childName), so values are
 * compared as-submitted — child DOBs were hashed in the frontend display
 * format at prefill (hashChildrenFieldValues applies formatMyinfoDate), which
 * is the same format the V4 answer carries. Missing or malformed subfield
 * values become '' and can never satisfy a stored hash.
 */
const adaptV4ChildrenResponseForMyInfoHashCheck = ({
  field,
  response,
  attr,
}: {
  field: FormFieldSchema | FormFieldDto
  response: ParsedClearFormFieldResponseV4
  attr: string
}): ProcessedFieldResponse => {
  const childrenSubFields =
    (field as ChildrenCompoundFieldBase).childrenSubFields ?? []
  const answer = (response.answer ?? {}) as ChildrenAnswerV4

  const answerArray = Object.keys(answer)
    .sort()
    .map((childKey) =>
      childrenSubFields.map((subField) => {
        const subFieldAnswer: unknown = answer[childKey]?.value?.[subField]
        const value =
          typeof subFieldAnswer === 'object' && subFieldAnswer !== null
            ? (subFieldAnswer as { value: unknown }).value
            : undefined
        return typeof value === 'string' ? value : ''
      }),
    )

  return {
    _id: field._id.toString(),
    question: field.title,
    fieldType: BasicField.Children,
    answerArray,
    childSubFieldsArray: childrenSubFields,
    myInfo: { attr },
    // Responses on hidden fields are rejected upstream in
    // validateMultirespondentSubmission, so any response present here is on
    // a visible field.
    isVisible: true,
  } as ProcessedChildrenResponse
}

/**
 * Adapts parsed V4 clear responses (keyed by field id) into the
 * ProcessedFieldResponse shape that MyInfoService.checkMyInfoHashes expects,
 * to verify MyInfo prefill hashes exactly as encrypt mode does.
 * The MyInfo attribute and fieldType are sourced from the *form definition*,
 * never from the client payload — a respondent must not be able to skip the
 * hash check by stripping or mislabelling the myInfo meta on a response.
 *
 * Children fields adapt to the per-child hash key scheme encrypt mode uses
 * (handleMyInfoChildHashResponse / getMyInfoChildHashKey).
 *
 * @param responses parsed V4 clear responses, keyed by field id
 * @param formFields the form's field definitions
 * @returns responses on MyInfo fields, in checkMyInfoHashes-compatible shape
 */
export const adaptV4ResponsesForMyInfoHashCheck = (
  responses: ParsedClearFormFieldResponsesV4,
  formFields: FormFieldSchema[] | FormFieldDto[],
): ProcessedFieldResponse[] => {
  const adapted: ProcessedFieldResponse[] = []
  for (const field of formFields) {
    // Table fields have no myInfo key in the DTO union, hence the 'in' guard.
    const attr = 'myInfo' in field ? field.myInfo?.attr : undefined
    if (!attr) continue

    const response = responses[field._id.toString()]
    if (!response) continue

    if (field.fieldType === BasicField.Children) {
      adapted.push(
        adaptV4ChildrenResponseForMyInfoHashCheck({ field, response, attr }),
      )
      continue
    }

    const rawValue = extractV4StringAnswer(response)
    // Fail closed: a malformed answer on a MyInfo field compares as an empty
    // string, which can never satisfy a stored hash.
    let answer = rawValue ?? ''
    if (field.fieldType === BasicField.Date && rawValue) {
      // V4 dates arrive as 'DD/MM/YYYY'; convert to the 'DD MMM YYYY' wire
      // format encrypt mode receives, which checkMyInfoHashes' transform
      // turns back into the 'YYYY-MM-DD' form hashed at prefill.
      const parsed = moment(rawValue, 'DD/MM/YYYY', true)
      if (parsed.isValid()) {
        answer = parsed.format('DD MMM YYYY')
      }
    }

    adapted.push({
      _id: field._id.toString(),
      question: field.title,
      fieldType: field.fieldType,
      answer,
      myInfo: { attr },
      // Responses on hidden fields are rejected upstream in
      // validateMultirespondentSubmission, so any response present here is on
      // a visible field.
      isVisible: true,
    } as ProcessedFieldResponse)
  }
  return adapted
}

/**
 * Stamps provenance.myinfoVerified on responses whose answers were actually
 * verified against the MyInfo hashes saved at prefill time. verifiedKeys is
 * checkMyInfoHashes' result: only keys that were compared AND matched appear
 * in it (a mismatch fails the whole submission upstream); answers with no
 * stored hash (e.g. user-filled child records) pass through unstamped. Hash
 * keys are form-definition-driven, so a client cannot spoof a stamp by
 * mislabelling its own payload. Mutates responses in place.
 */
export const stampMyInfoVerifiedOnResponses = (
  responses: ParsedClearFormFieldResponsesV4,
  verifiedKeys: Set<MyInfoKey>,
): void => {
  // NOTE: MyInfo Children subfields are all assumed to be uneditable, so the
  // myinfoVerified stamp applies to the root children field rather than to
  // each individual subfield.
  for (const [fieldId, response] of Object.entries(responses)) {
    if (isMyInfoVerifiedFieldId(fieldId, verifiedKeys)) {
      response.provenance = { ...response.provenance, myinfoVerified: true }
    }
  }
}

const CHILD_TYPE_LABEL_TO_SCOPE: Record<string, MyInfoChildrenScope> =
  Object.fromEntries(
    Object.entries(MYINFO_CHILD_TYPE_LABELS).map(([scope, label]) => [
      label,
      scope as MyInfoChildrenScope,
    ]),
  )

/**
 * On a Children field that collects the Child type sub-field, makes each
 * child's v4 `type` agree with that sub-field's answer wherever the MyInfo
 * hash check verified it. A missing `type` is filled from the answer; one
 * that disagrees fails the submission. Children whose Child type answer was
 * not verified (no stored hash, i.e. not a MyInfo child) and fields without
 * the sub-field are left alone, since nothing trustworthy says which record
 * they came from.
 *
 * Must run after checkMyInfoHashes. Mutates responses in place.
 */
export const reconcileChildTypesWithChildTypeAnswers = (
  responses: ParsedClearFormFieldResponsesV4,
  formFields: FormFieldSchema[] | FormFieldDto[],
  verifiedKeys: Set<MyInfoKey>,
): Result<void, MyInfoHashDidNotMatchError> => {
  for (const field of formFields) {
    if (
      field.fieldType !== BasicField.Children ||
      !(field as ChildrenCompoundFieldBase).childrenSubFields?.includes(
        MyInfoChildAttributes.ChildType,
      )
    ) {
      continue
    }
    const fieldId = field._id.toString()
    const response = responses[fieldId]
    if (!response) continue

    const answer = (response.answer ?? {}) as ChildrenAnswerV4
    // Same child ordering as the hash check (adaptV4ChildrenResponseForMyInfoHashCheck).
    for (const [childIdx, childKey] of Object.keys(answer).sort().entries()) {
      const childEntry = answer[childKey]
      const childName =
        childEntry.value?.[MyInfoChildAttributes.ChildName]?.value ?? ''
      const isChildTypeVerified = verifiedKeys.has(
        getMyInfoChildHashKey(
          fieldId,
          MyInfoChildAttributes.ChildType,
          childIdx,
          childName,
        ),
      )
      if (!isChildTypeVerified) continue

      const label = childEntry.value[MyInfoChildAttributes.ChildType]?.value
      const scope = label ? CHILD_TYPE_LABEL_TO_SCOPE[label] : undefined
      if (!scope || (childEntry.type && childEntry.type !== scope)) {
        return err(
          new MyInfoHashDidNotMatchError(
            'Child type did not match the child type answer',
          ),
        )
      }
      childEntry.type = scope
    }
  }
  return ok(undefined)
}

/**
 * Extracts email data to be sent respondent copies to from a multirespondent submission.
 * @param responses - The multirespondent submission's field responses.
 * @param formFields - The schema of the form fields present in the form.
 * @param currentStepActiveFields - The active field Ids assigned in the current step.
 * @returns AutoReplyMailData[] - list of email data to be sent respondent copies to.
 */
export const extractRespondentCopyEmailDatas = ({
  responses,
  formFields,
  currentStepActiveFields,
}: {
  responses: FieldResponsesV4
  formFields: FormFieldSchema[] | FormFieldDto[]
  currentStepActiveFields: string[]
}): AutoReplyMailData[] => {
  return currentStepActiveFields.flatMap((fieldId) => {
    const fieldIdString = fieldId.toString()
    const field = formFields.find((f) => f._id.toString() === fieldIdString)
    const response = responses[fieldIdString]

    if (
      // checks if field is an email field
      field &&
      field.fieldType === BasicField.Email &&
      field.autoReplyOptions?.hasAutoReply &&
      response &&
      // checks if response has an answer (email) - V4 email answer is always { value: string }
      typeof response.answer === 'object' &&
      'value' in response.answer &&
      typeof (response.answer as { value: string }).value === 'string'
    ) {
      const {
        autoReplyMessage,
        autoReplySubject,
        autoReplySender,
        includeFormSummary,
      } = field.autoReplyOptions
      return [
        {
          email: (response.answer as { value: string }).value,
          subject: autoReplySubject,
          sender: autoReplySender,
          body: autoReplyMessage,
          includeFormSummary,
        },
      ]
    }
    return [] // no respondent copy emails found
  })
}

export type QuestionAnswerPair = {
  question: string
  answer: string
  signatureDataPngDataUri?: string
  fieldType: BasicField
}

// TODO (keep-v4-response-format): remove with the flag
const LEGACY_ATTACHMENT_QUESTION_PREFIX = '[Attachment] '

const getTableQuestionAnswerPairs = (
  formField: TableFieldDto | ITableFieldSchema,
  answer: TableAnswerV4 | undefined,
): QuestionAnswerPair[] => {
  const { question, answerArray } = computeTableAnswerValue({
    title: formField.title,
    columns: formField.columns.map(({ _id, title }) => ({
      _id: String(_id),
      title,
    })),
    minimumRows: formField.minimumRows,
    input: toTableInput(answer),
  })
  return answerArray.map((row) => ({
    question: `${TABLE_PREFIX}${question}`,
    answer: row.join(','),
    fieldType: BasicField.Table,
  }))
}

/**
 * Given a single form field and its response (V4), extracts question-answer pairs.
 * Used for email body/pdf outputs and individualResponsePage displays
 * Returns an array since some fields (e.g. table, children) will have
 * multiple question-answer pairs per response
 * @param formField - Single form field schema. Does not include Ndi responses, @see getQuestionAnswerPairsForMultipleFields on how to include ndi responses.
 * @param response - V4 Response for the given form field
 * @returns An array of QuestionAnswer objects representing the extracted question-answer pairs for the given form field.
 */
const getQuestionAnswerPairsForOneField = ({
  formField,
  response,
  includeSignatureDataPngDataUri,
  includeVerifiedPrefix = true,
  keepV4ResponseFormat,
}: {
  formField: FormFieldSchema | FormFieldDto
  response: FieldResponseV4
  includeSignatureDataPngDataUri: boolean
  includeVerifiedPrefix?: boolean
  keepV4ResponseFormat: boolean
}): QuestionAnswerPair[] => {
  // V4 responses embed question text in response.question
  let questionTitle = response.question || formField.title
  // Hash-verified Myinfo answers carry provenance.myinfoVerified (stamped
  // server-side at verification time); mark them the way encrypt mode marks
  // hashed answers. The JSON dump passes includeVerifiedPrefix=false because
  // machine consumers need raw question text.
  if (includeVerifiedPrefix && response.provenance?.myinfoVerified) {
    questionTitle = `${MYINFO_PREFIX}${questionTitle}`
  }
  let answer = ''
  const questionAnswerPairs: QuestionAnswerPair[] = []

  const fieldType = response.fieldType as BasicField
  switch (response.fieldType) {
    case BasicField.Attachment: {
      const attachmentAnswer = response.answer as {
        value: string
        hasBeenScanned: boolean
        md5Hash?: string
      }
      const prefix = keepV4ResponseFormat
        ? LEGACY_ATTACHMENT_QUESTION_PREFIX
        : ATTACHMENT_QUESTION_PREFIX
      return [
        {
          question: `${prefix}${questionTitle}`,
          answer: attachmentAnswer.value,
          fieldType,
        },
      ]
    }
    case BasicField.Date: {
      const { value } = response.answer as StringAnswerV4
      answer = keepV4ResponseFormat
        ? value
        : computeDateAnswerValue(value).answer
      break
    }
    case BasicField.Address: {
      const addressAnswer = response.answer as {
        postalCode: { value: string }
        blockNumber: { value: string }
        streetName: { value: string }
        buildingName: { value: string }
        levelNumber: { value: string }
        unitNumber: { value: string }
      }
      const answerArray = [
        addressAnswer.blockNumber.value,
        addressAnswer.streetName.value,
        addressAnswer.buildingName.value,
        addressAnswer.levelNumber.value,
        addressAnswer.unitNumber.value,
        addressAnswer.postalCode.value,
      ] // move postal code to end of array
      answer = handleAddressResponseDisplay(answerArray).join(', ')
      break
    }
    case BasicField.Email:
    case BasicField.Mobile: {
      const verifiableAnswer = response.answer as {
        value: string
        signature?: string
      }
      if (includeVerifiedPrefix && verifiableAnswer.signature) {
        questionTitle = `[Verified] ${questionTitle}`
      }
      answer = verifiableAnswer.value
      break
    }
    case BasicField.Table: {
      if (formField.fieldType !== BasicField.Table) break
      if (!keepV4ResponseFormat) {
        return getTableQuestionAnswerPairs(
          formField,
          response.answer as TableAnswerV4,
        )
      }
      // TODO (keep-v4-response-format): remove with the flag
      const tableAnswer = response.answer as Record<
        string,
        { rowNum: number; value: Record<string, string | number> }
      >
      const idToColTitleMap = formField.columns.reduce(
        (acc, col) => {
          acc[col._id] = col.title
          return acc
        },
        {} as Record<string, string>,
      )

      // Sort rows by rowNum for consistent ordering
      const sortedRows = Object.values(tableAnswer).sort(
        (a, b) => a.rowNum - b.rowNum,
      )

      for (const row of sortedRows) {
        const validColumns = Object.entries(row.value).filter(
          ([colId]) => colId in idToColTitleMap,
        )

        const delimitedColumnTitles = validColumns
          .map(([colId]) => {
            const colTitle = idToColTitleMap[colId]
            return `${colTitle}`
          })
          .join('; ')

        const delimitedColumnAnswers = validColumns
          .map(([, colAns]) =>
            colAns !== null && colAns !== undefined ? String(colAns) : '',
          )
          .join('; ')

        const question = `[Table] ${formField.title} (${delimitedColumnTitles})`

        questionAnswerPairs.push({
          question,
          answer: delimitedColumnAnswers,
          fieldType,
        })
      }
      return questionAnswerPairs
    }
    case BasicField.Radio: {
      const radioAnswer = response.answer as {
        value: string
        isOthersInput: boolean
      }
      if (radioAnswer.isOthersInput) {
        answer = `Others: ${radioAnswer.value}`
      } else {
        answer = radioAnswer.value
      }
      break
    }
    case BasicField.Checkbox: {
      const checkboxAnswer = response.answer as {
        value: string[]
        othersInput?: string
      }
      if (!keepV4ResponseFormat) {
        answer =
          computeCheckboxAnswerValue(checkboxAnswer).answerArray.join(', ')
        break
      }
      // TODO (keep-v4-response-format): remove with the flag
      const selectedAnswers = checkboxAnswer.value.filter(
        (val) => val !== CLIENT_CHECKBOX_OTHERS_INPUT_VALUE,
      )

      if (checkboxAnswer.othersInput) {
        selectedAnswers.push(checkboxAnswer.othersInput)
      }

      answer = selectedAnswers.join(', ')
      break
    }
    case BasicField.Children: {
      if (formField.fieldType !== BasicField.Children) break
      const childrenAnswer = response.answer as ChildrenAnswerV4
      const subFields = formField.childrenSubFields ?? []

      // One pair per child attribute, named exactly like getAnswersForChild
      // (used by email/storage modes) so MRF emails match encrypt-mode
      // emails: "Child <n> <attribute description>". Synthesized questions
      // bypass response.question, so re-apply the [Myinfo] prefix for
      // hash-verified answers (encrypt mode gates on hashedFields the same
      // way).
      const childMyInfoPrefix =
        includeVerifiedPrefix && response.provenance?.myinfoVerified
          ? MYINFO_PREFIX
          : ''
      Object.keys(childrenAnswer)
        .sort()
        .forEach((childKey, childIdx) => {
          for (const subField of subFields) {
            questionAnswerPairs.push({
              question: `${childMyInfoPrefix}Child ${childIdx + 1} ${
                MYINFO_ATTRIBUTE_MAP[subField].description
              }`,
              answer: childrenAnswer[childKey]?.value?.[subField]?.value ?? '',
              fieldType,
            })
          }
        })
      return questionAnswerPairs
    }
    case BasicField.Signature: {
      const signatureAnswer = response.answer as {
        value: [number, number, number][][]
        type: string
      }
      const signatureQuestionAnswer: QuestionAnswerPair = {
        question: `[signature] ${questionTitle}`,
        answer: SIGNATURE_CAPTURED_STRING,
        signatureDataPngDataUri: includeSignatureDataPngDataUri
          ? convertToSignaturePngDataUri(signatureAnswer.value)
          : undefined,
        fieldType,
      }
      return [signatureQuestionAnswer]
    }
    default:
      // For all string-answer fields (number, decimal, text, homeNo, dropdown, rating, nric, uen, date, countryRegion, section, yesNo)
      answer = (response.answer as { value: string }).value ?? ''
  }

  questionAnswerPairs.push({
    question: questionTitle,
    answer,
    fieldType,
  })
  return questionAnswerPairs
}

/**
 * Given multiple form fields and their responses, extracts question-answer pairs.
 * @param formFields - List of form fields schemas
 * @param responses - Corresponding list of responses to the given form fields
 * @param visibleFieldIds - IDs of fields that logic shows. Section headers outside this set are omitted. Pass this whenever the output is shown to a person, otherwise headers hidden by logic leak into it.
 * @returns An array of QuestionAnswer pairs representing the extracted question-answer pairs for the all the given form fields.
 */
export const getQuestionAnswerPairsForMultipleFields = ({
  formFields,
  responses,
  visibleFieldIds,
  includeSignatureDataPngDataUri = false,
  includeVerifiedPrefix = true,
  keepV4ResponseFormat,
}: {
  formFields: FormFieldSchema[] | FormFieldDto[]
  responses: FieldResponsesV4
  visibleFieldIds?: Set<string>
  includeSignatureDataPngDataUri?: boolean
  includeVerifiedPrefix?: boolean
  keepV4ResponseFormat: boolean
}): QuestionAnswerPair[] => {
  const questionAnswerPairs: QuestionAnswerPair[] = []
  if (!formFields || !responses) {
    return []
  }
  for (const currentFormField of formFields) {
    const questionTitle = currentFormField.title
    const response = responses[currentFormField._id]

    if (!questionTitle) continue
    // Section headers never carry a response (the FE skips them), so emit
    // them from the form definition. The email template styles them as
    // headings; the JSON dump excludes them via NON_RESPONSE_FIELD_TYPES.
    // With no response to go by, logic is the only signal that a header was
    // hidden from the respondent.
    if (currentFormField.fieldType === BasicField.Section) {
      if (visibleFieldIds && !visibleFieldIds.has(String(currentFormField._id)))
        continue
      questionAnswerPairs.push({
        question: questionTitle,
        answer: '',
        fieldType: BasicField.Section,
      })
      continue
    }

    if (!response) continue
    const questionAnswerPairsForCurrentFormField =
      getQuestionAnswerPairsForOneField({
        formField: currentFormField,
        response,
        includeSignatureDataPngDataUri,
        includeVerifiedPrefix,
        keepV4ResponseFormat,
      })

    questionAnswerPairs.push(...questionAnswerPairsForCurrentFormField)
  }

  // Add Ndi responses if they exist (keyed by SPCP field title in both V3 and V4)
  for (const key in responses) {
    if (startsWithSPCPFieldTitle(key)) {
      const ndiResponse = responses[key]
      const answerValue = (ndiResponse.answer as { value: string }).value
      questionAnswerPairs.push({
        question: key,
        answer: answerValue,
        fieldType: ndiResponse.fieldType as unknown as BasicField,
      })
    }
  }
  return questionAnswerPairs
}

export const getFormDelimiter = (metadata?: FormMetadata): string =>
  metadata?.delimiter ?? ', '

const UNANSWERED_QUESTION_PREFIXES: Partial<Record<BasicField, string>> = {
  [BasicField.Attachment]: ATTACHMENT_QUESTION_PREFIX,
  [BasicField.Signature]: SIGNATURE_PREFIX,
}

// Field types that don't carry respondent answers; excluded from JSON dump.
const NON_RESPONSE_FIELD_TYPES = new Set<string>([
  BasicField.Section,
  BasicField.Statement,
  BasicField.Image,
])

/**
 * Builds the JSON response payload attached to MRF completion emails.
 *
 * Unlike getQuestionAnswerPairsForMultipleFields (which targets human-facing
 * email/PDF output), this dump targets machine consumers and so:
 *   - emits an empty-string entry for every form field without a response
 *     (schema-complete output), and
 *   - flattens address answers to one entry per sub-field
 *     (e.g. "Home Address - blockNumber") so each sub-field is individually
 *     addressable downstream.
 *
 * Note: the `delimiter` param is accepted for caller compatibility but is
 * currently unused post-V4 migration. See follow-up to restore admin
 * `metadata.delimiter` customisation if needed.
 */
export const buildMrfResponseJson = ({
  formFields,
  responses,
  formId,
  responseId,
  timestamp,
  getVisibleFieldIds,
  keepV4ResponseFormat,
}: {
  formFields: FormFieldSchema[] | FormFieldDto[]
  responses: FieldResponsesV4
  formId?: string
  responseId: string
  timestamp: string
  delimiter?: string
  getVisibleFieldIds: () => Set<string>
  keepV4ResponseFormat: boolean
}): string => {
  const entries: { question: string; answer: string }[] = [
    ...(formId !== undefined ? [{ question: 'Form ID', answer: formId }] : []),
    { question: 'Response ID', answer: responseId },
    { question: 'Timestamp', answer: timestamp },
  ]

  if (!formFields || !responses) {
    return JSON.stringify(entries)
  }

  const visibleFieldIds = once(getVisibleFieldIds)

  for (const field of formFields) {
    if (NON_RESPONSE_FIELD_TYPES.has(field.fieldType)) continue

    const response = responses[field._id.toString()]

    if (
      !response &&
      field.fieldType === BasicField.Table &&
      !keepV4ResponseFormat
    ) {
      for (const p of getTableQuestionAnswerPairs(field, undefined)) {
        entries.push({ question: p.question, answer: p.answer })
      }
      continue
    }

    if (field.fieldType === BasicField.Address && !keepV4ResponseFormat) {
      const { answerArray } = computeAddressAnswerValue(
        toAddressInput({
          answer: response?.answer as AddressAnswerV4 | undefined,
          isVisible: !!response || visibleFieldIds().has(String(field._id)),
        }),
      )
      answerArray.forEach((answer, i) =>
        entries.push({
          question: `${field.title} - ${addressAnswerKeys[i]}`,
          answer,
        }),
      )
      continue
    }

    if (!response) {
      const prefix = keepV4ResponseFormat
        ? ''
        : (UNANSWERED_QUESTION_PREFIXES[field.fieldType] ?? '')
      entries.push({ question: `${prefix}${field.title}`, answer: '' })
      continue
    }

    // TODO (keep-v4-response-format): remove with the flag
    if (response.fieldType === BasicField.Address) {
      const addressAnswer = response.answer as Record<string, { value: string }>
      for (const subField of Object.keys(addressAnswer)) {
        entries.push({
          question: `${field.title} - ${subField}`,
          answer: addressAnswer[subField]?.value ?? '',
        })
      }
      continue
    }

    const pairs = getQuestionAnswerPairsForMultipleFields({
      formFields: [field] as unknown as FormFieldDto[],
      responses: {
        [field._id.toString()]: response,
      } as unknown as FieldResponsesV4,
      includeSignatureDataPngDataUri: false,
      // [Verified] prefix is a UX hint for the email body; the JSON dump is
      // for machine consumers and should carry the raw question text.
      includeVerifiedPrefix: false,
      keepV4ResponseFormat,
    })
    for (const p of pairs) {
      entries.push({ question: p.question, answer: p.answer })
    }
  }

  for (const key of Object.keys(responses)) {
    if (!startsWithSPCPFieldTitle(key)) continue
    const ndi = responses[key]
    entries.push({
      question: key,
      answer: (ndi.answer as { value: string }).value,
    })
  }

  return JSON.stringify(entries)
}

/**
 * Prepares responses data from MRF responses to PDF html format
 * @param formFields - The form fields schema
 * @param responses - The mrf responses to the form fields
 * @returns list of EmailRespondentConfirmationField used for email & pdf generation
 */
export const getResponsesDataFromMrfResponses = ({
  formFields,
  responses,
  visibleFieldIds,
  keepV4ResponseFormat,
}: {
  formFields: FormFieldSchema[] | FormFieldDto[]
  responses: FieldResponsesV4
  visibleFieldIds?: Set<string>
  keepV4ResponseFormat: boolean
}): EmailRespondentConfirmationField[] => {
  if (!formFields || !responses) return []

  const questionAnswerPairs = getQuestionAnswerPairsForMultipleFields({
    formFields,
    responses,
    visibleFieldIds,
    includeSignatureDataPngDataUri: true,
    keepV4ResponseFormat,
  })

  return questionAnswerPairs.map((questionAnswerPair) => {
    return {
      question: questionAnswerPair.question,
      answerTemplate: [questionAnswerPair.answer],
      answer: questionAnswerPair.signatureDataPngDataUri,
      fieldType: questionAnswerPair.fieldType,
    }
  })
}

/**
 * Creates a MRF cookie signed by FormSG
 * @param prevSubmissionId of the submission (same across all steps)
 * @param currentWorkflowStep of the workflow
 * @returns JWT signed by FormSG
 */
export const createMrfCookie = ({
  prevSubmissionId,
  currentWorkflowStep,
}: MrfJwtPayload): string => {
  const payload: MrfJwtPayload = {
    prevSubmissionId,
    currentWorkflowStep,
  }

  return jwt.sign(payload, config.sessionSecret, {
    // this arg must be supplied in seconds
    expiresIn: spcpMyInfoConfig.spCookieMaxAge / 1000,
  })
}

export const getMrfCookieName = ({
  formId,
  previousSubmissionId,
}: {
  formId: string
  previousSubmissionId: string
}): string => {
  return `Mrf_${formId}_${previousSubmissionId}`
}

export type MrfVersion = 2

export const MRF_VERSION_V4: MrfVersion = 2

export const formatSubmittedStepTimestamp = ({
  submittedSteps,
  stepIndex,
}: {
  submittedSteps: IMultirespondentSubmissionSchema['submittedSteps']
  stepIndex: number
}): string => {
  if (!submittedSteps?.[stepIndex]?.submittedAt) return ''
  return moment(submittedSteps[stepIndex].submittedAt)
    .tz('Asia/Singapore')
    .format('ddd, DD MMM YYYY hh:mm:ss A')
}
