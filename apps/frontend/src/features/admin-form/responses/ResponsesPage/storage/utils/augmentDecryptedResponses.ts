import type { FormField } from '@opengovsg/formsg-sdk/dist/types'

import { BasicField } from 'formsg-shared/types'
import {
  attachmentFileId,
  hasAttachmentFiles,
} from 'formsg-shared/utils/multi-attachment'

import { NON_RESPONSE_FIELD_SET } from '~features/form/constants'

export type AugmentedDecryptedResponse = FormField & {
  questionNumber?: number
  downloadUrl?: string
  files?: { url: string; filename: string }[]
}

export const getAttachmentFiles = (
  field: FormField,
  metadata: Record<string, string>,
) => {
  if (
    field.fieldType !== BasicField.Attachment ||
    !field.answerArray ||
    !hasAttachmentFiles(metadata, field._id)
  )
    return
  return field.answerArray.flat().map((filename, i) => ({
    filename,
    url: metadata[attachmentFileId(field._id, i)],
  }))
}

type AugmentedFieldAccumulator = {
  fields: AugmentedDecryptedResponse[]
  nonResponseFieldsCount: number
}

const isBasicField = (test: string): test is BasicField => {
  return Object.values(BasicField).indexOf(test as BasicField) !== -1
}

export const augmentDecryptedResponses = (
  formFields: FormField[],
  attachmentMetadata: Record<string, string>,
): AugmentedDecryptedResponse[] => {
  const { fields } = formFields.reduce<AugmentedFieldAccumulator>(
    (acc, field, index) => {
      if (!isBasicField(field.fieldType)) return acc

      const fieldToAdd: AugmentedFieldAccumulator['fields'][number] = field

      if (NON_RESPONSE_FIELD_SET.has(field.fieldType)) {
        acc.nonResponseFieldsCount += 1
      } else {
        fieldToAdd.questionNumber = index + 1 - acc.nonResponseFieldsCount
      }

      const files = getAttachmentFiles(field, attachmentMetadata)
      if (files) fieldToAdd.files = files
      else if (attachmentMetadata[field._id]) {
        fieldToAdd.downloadUrl = attachmentMetadata[field._id]
      }

      acc.fields.push(fieldToAdd)
      return acc
    },
    { fields: [], nonResponseFieldsCount: 0 },
  )

  return fields
}
