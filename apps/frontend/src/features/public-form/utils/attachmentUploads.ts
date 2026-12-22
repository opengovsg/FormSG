import { datadogLogs } from '@datadog/browser-logs'

import { BasicField, FormFieldDto } from 'formsg-shared/types'
import {
  attachmentFileId,
  isMultiAttachmentField,
} from 'formsg-shared/utils/attachment'

import type { FormFieldValues } from '~templates/Field'

export const MISSING_KEY_ERROR = 'key is not defined in presigned post data'

/**
 * Logs what went wrong with an attachment upload, then returns the error
 * respondents see, which leaves out those details.
 */
export const attachmentUploadError = (detail: string): Error => {
  datadogLogs.logger.warn(detail)
  return new Error('Your files could not be uploaded. Please try again.')
}

export type PreviousMultiAttachments = Record<string, File[]>

export const isFileArray = (value: unknown): value is File[] =>
  Array.isArray(value) && value.every((item) => item instanceof File)

export const attachmentPartName = (value: unknown, fieldId: string) => {
  if (value instanceof File) return value.name
  if (isFileArray(value) && value.length) return fieldId
}

const keptFileIds = new WeakMap<File, string>()

export const keepAttachmentFileId = (file: File, id: string) => {
  keptFileIds.set(file, id)
  return file
}

export const getKeptAttachmentFileId = (
  previous: File[] | undefined,
  file: File,
) => (previous?.includes(file) ? keptFileIds.get(file) : undefined)

export const prepareAttachmentUploads = (
  fields: FormFieldDto[],
  inputs: FormFieldValues,
  previous: PreviousMultiAttachments = {},
) => {
  const uploads = new Map<string, File>()
  const kept = new Map<string, string>()
  const fieldsWithFiles = new Map<string, File | File[]>()
  for (const field of fields) {
    if (field.fieldType !== BasicField.Attachment) continue
    const id = field._id
    const value = inputs[id]
    if (isMultiAttachmentField(field) && isFileArray(value)) {
      if (!value.length) continue
      value.forEach((file, index) => {
        const part = attachmentFileId(id, index)
        const keptId = getKeptAttachmentFileId(previous[id], file)
        if (keptId) kept.set(part, keptId)
        else uploads.set(part, file)
      })
      fieldsWithFiles.set(id, value)
    } else if (value instanceof File) {
      uploads.set(id, value)
      fieldsWithFiles.set(id, value)
    }
  }

  const answers = (keys: Map<string, string>) => {
    const keyFor = (id: string) => {
      const key = keys.get(id)
      if (!key) throw attachmentUploadError(MISSING_KEY_ERROR)
      return key
    }
    return Array.from(fieldsWithFiles, ([fieldId, value]) => ({
      fieldId,
      quarantineBucketKey: Array.isArray(value)
        ? JSON.stringify(
            value.map((file, index) => {
              const part = attachmentFileId(fieldId, index)
              const keptId = kept.get(part)
              return keptId
                ? { id: keptId, name: file.name }
                : { name: file.name, key: keyFor(part) }
            }),
          )
        : keyFor(fieldId),
    }))
  }
  return { uploads, answers }
}
