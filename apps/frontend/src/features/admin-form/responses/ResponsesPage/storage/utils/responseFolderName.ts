import { FormField } from '@opengovsg/formsg-sdk/dist/types'

import { BasicField } from 'formsg-shared/types/field'

import {
  replaceUnsafeFilenameCharacters,
  sanitizeFilename,
} from '~utils/sanitizeFilename'

// RATIONALE: bytes, not characters, because Linux/Android cap names at 255
// UTF-8 bytes; 100 leaves room in Windows' 260-character extracted path.
const MAX_RESPONSE_NAME_BYTES = 100

const utf8Encoder = new TextEncoder()

const truncateToUtf8Bytes = (value: string, maxBytes: number): string =>
  value.slice(
    0,
    utf8Encoder.encodeInto(value, new Uint8Array(Math.max(maxBytes, 0))).read,
  )

export const FOLDER_NAME_FIELD_TYPES: BasicField[] = [
  BasicField.ShortText,
  BasicField.Email,
  BasicField.Nric,
  BasicField.Number,
  BasicField.Mobile,
]

const formatFolderNameAnswer = (answer: string, maxBytes: number): string => {
  const answerWithInvalidCharactersReplaced = replaceUnsafeFilenameCharacters(
    answer,
    '_',
  )
  const answerWithNormalizedWhitespace = answerWithInvalidCharactersReplaced
    .trim()
    .replace(/\s+/g, ' ')
  return truncateToUtf8Bytes(answerWithNormalizedWhitespace, maxBytes).trimEnd()
}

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
  const label = formatFolderNameAnswer(
    answer,
    MAX_RESPONSE_NAME_BYTES - utf8Encoder.encode(suffix).length,
  )
  const name = label ? `${label}${suffix}` : `RefNo ${refNo}`
  return sanitizeFilename(name)
}
