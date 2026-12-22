import { FormField } from '@opengovsg/formsg-sdk/dist/types'

import { BasicField } from 'formsg-shared/types/field'
import {
  MAX_GENERATED_NAME_BYTES,
  sanitizeFilename,
  toFilenamePart,
  utf8ByteLength,
} from 'formsg-shared/utils/filename'

export const FOLDER_NAME_FIELD_TYPES: BasicField[] = [
  BasicField.ShortText,
  BasicField.Email,
  BasicField.Nric,
  BasicField.Number,
  BasicField.Mobile,
]

export const getFolderNameAnswer = (
  responses: FormField[] | undefined,
  fieldId: string | undefined,
): string | undefined =>
  fieldId ? responses?.find(({ _id }) => _id === fieldId)?.answer : undefined

export const getResponseFolderName = ({
  refNo,
  answer = '',
}: {
  refNo: string
  answer?: string
}): string => {
  const suffix = ` - RefNo ${refNo}`
  const label = toFilenamePart(
    answer,
    MAX_GENERATED_NAME_BYTES - utf8ByteLength(suffix),
  )
  const name = label ? `${label}${suffix}` : `RefNo ${refNo}`
  return sanitizeFilename(name)
}
