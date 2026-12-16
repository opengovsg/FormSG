import { BasicField, FormFieldDto } from 'formsg-shared/types'
import {
  attachmentFileId,
  isMultiAttachmentField,
} from 'formsg-shared/utils/attachment'

import type { FormFieldValues } from '~templates/Field'

export const MISSING_KEY_ERROR = 'key is not defined in presigned post data'

export type PreviousMultiAttachments = Record<string, File[]>

const isFileArray = (value: unknown): value is File[] =>
  Array.isArray(value) && value.every((item) => item instanceof File)

export const attachmentPartName = (value: unknown, fieldId: string) => {
  if (value instanceof File) return value.name
  if (isFileArray(value) && value.length) return fieldId
}

export const prepareAttachmentUploads = (
  fields: FormFieldDto[],
  inputs: FormFieldValues,
) => {
  const uploads = new Map<string, File>()
  const fieldsWithFiles = new Map<string, File | File[]>()
  for (const field of fields) {
    if (field.fieldType !== BasicField.Attachment) continue
    const id = field._id
    const value = inputs[id]
    if (isMultiAttachmentField(field) && isFileArray(value)) {
      if (!value.length) continue
      value.forEach((file, index) =>
        uploads.set(attachmentFileId(id, index), file),
      )
      fieldsWithFiles.set(id, value)
    } else if (value instanceof File) {
      uploads.set(id, value)
      fieldsWithFiles.set(id, value)
    }
  }

  const answers = (keys: Map<string, string>) => {
    const keyFor = (id: string) => {
      const key = keys.get(id)
      if (!key) throw new Error(MISSING_KEY_ERROR)
      return key
    }
    return Array.from(fieldsWithFiles, ([fieldId, value]) => ({
      fieldId,
      quarantineBucketKey: Array.isArray(value)
        ? JSON.stringify(
            value.map((file, index) => ({
              name: file.name,
              key: keyFor(attachmentFileId(fieldId, index)),
            })),
          )
        : keyFor(fieldId),
    }))
  }
  return { uploads, answers }
}
