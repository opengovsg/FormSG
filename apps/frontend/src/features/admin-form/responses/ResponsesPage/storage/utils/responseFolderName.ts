import { FormField } from '@opengovsg/formsg-sdk/dist/types'

import { BasicField } from 'formsg-shared/types/field'

import {
  replaceUnsafeFilenameCharacters,
  sanitizeFilename,
} from '~utils/sanitizeFilename'

// Leaves room under Windows' 260-character path limit for the extraction
// folder and attachment names. Counted in UTF-8 bytes, which Linux and
// Android cap at 255 per name; a CJK character takes 3.
const MAX_RESPONSE_NAME_BYTES = 100
// sanitizeFilename prefixes `_` to a name that starts like a Windows device name.
const DEVICE_NAME_PREFIX_BYTES = 1

const utf8Encoder = new TextEncoder()

/** Keeps the longest prefix of whole characters that fits in `maxBytes`. */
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
    MAX_RESPONSE_NAME_BYTES -
      DEVICE_NAME_PREFIX_BYTES -
      utf8Encoder.encode(suffix).length,
  )
  const name = label ? `${label}${suffix}` : `RefNo ${refNo}`
  return sanitizeFilename(name)
}
