import type { FormField } from '@opengovsg/formsg-sdk/dist/types'

import { BasicField } from 'formsg-shared/types'
import {
  attachmentFileId,
  hasAttachmentFiles,
} from 'formsg-shared/utils/attachment'

import { NON_RESPONSE_FIELD_SET } from '~features/form/constants'

export type FormFieldWithFileIds = FormField & {
  attachmentFiles?: { id: string; filename: string }[]
}

export type AugmentedDecryptedResponse = FormFieldWithFileIds & {
  questionNumber?: number
  downloadUrl?: string
  files?: { url: string; filename: string }[]
}

export const getAttachmentFiles = (
  field: FormFieldWithFileIds,
  metadata: Record<string, string>,
) => {
  if (!field.attachmentFiles || !hasAttachmentFiles(metadata, field._id)) return
  return field.attachmentFiles.map(({ id, filename }) => ({
    filename,
    url: metadata[attachmentFileId(field._id, id)],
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
  formFields: FormFieldWithFileIds[],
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
