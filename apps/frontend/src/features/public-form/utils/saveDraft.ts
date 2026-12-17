import {
  difference,
  intersection,
  isEmpty,
  mapValues,
  pick,
  union,
} from 'lodash'
import nacl from 'tweetnacl'

import {
  BasicField,
  FormFieldDto,
  StrippedFormWorkflowStepDto,
} from 'formsg-shared/types'
import { isLoginField } from 'formsg-shared/utils/login-identity'

import { FormFieldValues, VerifiableFieldValues } from '~templates/Field'

import { isFieldEnabledByMrfWorkflow } from '~features/form/utils/augmentFieldWithMrfWorkflowDisabling'

import { DraftSubmission } from '../PublicFormContext'

import {
  getKeptAttachmentFileId,
  isFileArray,
  type PreviousMultiAttachments,
} from './attachmentUploads'

type PreviousAttachments = {
  submissionPublicKey: string
  files: PreviousMultiAttachments
}

const getRetainedAttachments = (
  responses: FormFieldValues,
  previous?: PreviousAttachments,
) => {
  if (!previous) return
  const fileIds: Record<string, (string | null)[]> = {}
  for (const [id, originals] of Object.entries(previous.files)) {
    const files = responses[id]
    if (!isFileArray(files)) continue
    const keptIds = files.map(
      (file) => getKeptAttachmentFileId(originals, file) ?? null,
    )
    if (keptIds.some((keptId) => keptId !== null)) fileIds[id] = keptIds
  }
  if (!isEmpty(fileIds))
    return { submissionPublicKey: previous.submissionPublicKey, fileIds }
}

const getFormFieldIdsToChecksumMap = (formFields: FormFieldDto[]) => {
  return formFields.reduce(
    (acc, field) => {
      acc[field._id] = JSON.stringify(field)
      return acc
    },
    {} as Record<string, string>,
  )
}

export const getDraftToSave = ({
  previousAttachments,
  previousRestoredDraftResponses,
  currentFormFieldValues: formFieldValues,
  dirtyFieldIds,
  prefilledFieldIds,
  currentStepNumberWorkflowStep,
  formFields,
}: {
  previousAttachments?: PreviousAttachments
  previousRestoredDraftResponses?: FormFieldValues | null
  currentFormFieldValues: FormFieldValues
  dirtyFieldIds: string[]
  prefilledFieldIds: string[]
  currentStepNumberWorkflowStep: StrippedFormWorkflowStepDto | undefined
  formFields: FormFieldDto[]
}): DraftSubmission => {
  // Note: payment fields are not included in formFields to keep the implementation simple,
  // hence they will not be saved in the draft.
  const currentlyExistingFieldIds = [
    ...formFields
      // Exclude non-fillable fields from the draft
      .filter(
        (field) =>
          field.fieldType !== BasicField.Section &&
          field.fieldType !== BasicField.Statement,
      )
      .map((field) => field._id),
  ]
  const authenticatedFieldIds = formFields
    .filter((field) => isLoginField(field))
    .map((field) => field._id)

  const verifiableFieldIds = formFields
    .filter(
      (field) =>
        (field.fieldType === BasicField.Mobile ||
          field.fieldType === BasicField.Email) &&
        field.isVerifiable,
    )
    .map((field) => field._id)

  const editableFieldIds = formFields
    .filter((field) =>
      isFieldEnabledByMrfWorkflow(currentStepNumberWorkflowStep, field),
    )
    .map((field) => field._id)
  // RATIONALE: Dirty (edited) and prefilled fields that are editable for this workflow step (if exists) should be included in the draft.
  const fieldIdsToSave = intersection(
    union(dirtyFieldIds, prefilledFieldIds),
    editableFieldIds,
  )
  const fieldValuesToSave = pick(formFieldValues, fieldIdsToSave)

  const allFieldValuesToSave = {
    ...(previousRestoredDraftResponses ?? {}),
    ...fieldValuesToSave,
  }
  const fieldIdsToInclude = difference(
    currentlyExistingFieldIds,
    authenticatedFieldIds,
  )

  const updatedDraftResponses = pick(allFieldValuesToSave, fieldIdsToInclude)

  // Avoid saving 'signature' property values from verifiable fields in the draft.
  // This is to prevent signature from being reused and to force the user to
  // re-verify the field value when they restore the draft.
  const updatedDraftResponsesWithoutVerifiableFieldSignatures = mapValues(
    updatedDraftResponses,
    (fieldValue, fieldId) =>
      verifiableFieldIds.includes(fieldId)
        ? { ...(fieldValue as VerifiableFieldValues), signature: undefined }
        : fieldValue,
  )

  if (isEmpty(updatedDraftResponsesWithoutVerifiableFieldSignatures)) {
    return {
      lastUpdated: Date.now(),
      draftResponses: null,
      fieldDefinitionsChecksum: null,
    }
  }

  const formFieldIdsToChecksumMap = getFormFieldIdsToChecksumMap(formFields)
  const fieldDefinitionsChecksum = pick(
    formFieldIdsToChecksumMap,
    Object.keys(updatedDraftResponsesWithoutVerifiableFieldSignatures),
  )

  const retainedAttachments = getRetainedAttachments(
    updatedDraftResponsesWithoutVerifiableFieldSignatures,
    previousAttachments,
  )
  return {
    ...(retainedAttachments && { retainedAttachments }),
    lastUpdated: Date.now(),
    draftResponses: updatedDraftResponsesWithoutVerifiableFieldSignatures,
    fieldDefinitionsChecksum,
  }
}

export const getRestoreDraftFormValues = ({
  previousAttachments,
  currentFormFields,
  savedDraftSubmission,
}: {
  currentFormFields: FormFieldDto[]
  previousAttachments?: PreviousAttachments
  savedDraftSubmission?: Pick<
    DraftSubmission,
    'draftResponses' | 'fieldDefinitionsChecksum' | 'retainedAttachments'
  >
}): {
  draftResponsesToRestore: FormFieldValues
  changedFieldIds: string[]
  unchangedFieldIds: string[]
} => {
  const formFieldIdsToChecksumMap =
    getFormFieldIdsToChecksumMap(currentFormFields)

  const { draftResponses, fieldDefinitionsChecksum } =
    savedDraftSubmission ?? {}

  const currentlyExistingFieldIds = intersection(
    Object.keys(formFieldIdsToChecksumMap),
    Object.keys(fieldDefinitionsChecksum ?? {}),
  )

  const unchangedFieldIds = currentlyExistingFieldIds.filter(
    (fieldId) =>
      fieldDefinitionsChecksum &&
      formFieldIdsToChecksumMap[fieldId] &&
      fieldDefinitionsChecksum[fieldId] &&
      formFieldIdsToChecksumMap[fieldId] === fieldDefinitionsChecksum[fieldId],
  )

  const formFieldsToRestore = pick(
    draftResponses,
    unchangedFieldIds,
  ) as FormFieldValues

  const retained = savedDraftSubmission?.retainedAttachments
  if (
    previousAttachments &&
    retained?.submissionPublicKey === previousAttachments.submissionPublicKey
  ) {
    for (const [id, keptIds] of Object.entries(retained.fileIds)) {
      const files = formFieldsToRestore[id]
      if (!isFileArray(files)) continue
      formFieldsToRestore[id] = files.map((file, i) => {
        const keptId = keptIds[i]
        if (keptId == null) return file
        const originals = previousAttachments.files[id]
        const original = originals?.find(
          (previous) => getKeptAttachmentFileId(originals, previous) === keptId,
        )
        return original?.name === file.name ? original : file
      })
    }
  }

  const changedFieldIds = difference(
    Object.keys(draftResponses ?? {}),
    unchangedFieldIds,
  )

  return {
    draftResponsesToRestore: formFieldsToRestore,
    changedFieldIds,
    unchangedFieldIds,
  }
}

const hashStepToken = (stepToken: string): string =>
  Array.from(
    nacl.hash(new Uint8Array(new TextEncoder().encode(stepToken))).slice(0, 8),
  )
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')

export const getSaveDraftKey = ({
  formId,
  formSubmissionId,
  isMrf,
  currentMrfWorkflowStepNumber,
  stepToken,
}: {
  formId: string
  formSubmissionId?: string
  isMrf: boolean
  /**
   * @note currentMrfWorkflowStepNumber is 0-indexed.
   */
  currentMrfWorkflowStepNumber: number
  stepToken?: string
}) => {
  const FORMSG_SAVE_DRAFT_PREFIX = 'formsg-save-draft'
  return [
    FORMSG_SAVE_DRAFT_PREFIX,
    formId,
    formSubmissionId,
    isMrf ? 'step' + currentMrfWorkflowStepNumber : undefined,
    isMrf && stepToken ? 'link' + hashStepToken(stepToken) : undefined,
  ]
    .filter(Boolean)
    .join('-')
}
