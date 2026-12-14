import { BasicField, FormFieldDto } from 'formsg-shared/types'
import {
  attachmentFileId,
  isMultiAttachmentField,
} from 'formsg-shared/utils/multi-attachment'

import type { FormFieldValues } from '~templates/Field'

export type PreviousMultiAttachments = Record<string, File[]>

const isFileArray = (value: unknown): value is File[] =>
  Array.isArray(value) && value.every((item) => item instanceof File)

export const prepareAttachmentUploads = (
  fields: FormFieldDto[],
  inputs: FormFieldValues,
) => {
  const formInputs = { ...inputs }
  const uploads = new Map<string, File>()
  const fieldsWithFiles = new Map<string, File | File[]>()
  for (const field of fields) {
    if (field.fieldType !== BasicField.Attachment) continue
    const id = field._id
    const value = inputs[id]
    if (isMultiAttachmentField(field) && isFileArray(value)) {
      if (!value.length) {
        delete formInputs[id]
        continue
      }
      value.forEach((file, index) =>
        uploads.set(attachmentFileId(id, index), file),
      )
      fieldsWithFiles.set(id, value)
      formInputs[id] = new File([], id)
    } else if (value instanceof File) {
      uploads.set(id, value)
      fieldsWithFiles.set(id, value)
    }
  }

  const answers = (keys: Map<string, string>) => {
    const keyFor = (id: string) => {
      const key = keys.get(id)
      if (!key) throw new Error('key is not defined in presigned post data')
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
  return { formInputs, uploads, answers }
}
