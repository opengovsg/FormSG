import { FormField } from '@opengovsg/formsg-sdk/dist/types'

import { BasicField } from 'formsg-shared/types/field'

import {
  replaceUnsafeFilenameCharacters,
  sanitizeFilename,
} from '~utils/sanitizeFilename'

const MAX_FOLDER_NAME_ANSWER_LENGTH = 50

export const FOLDER_NAME_FIELD_TYPES: BasicField[] = [
  BasicField.ShortText,
  BasicField.Email,
  BasicField.Nric,
  BasicField.Number,
  BasicField.Mobile,
]

const formatFolderNameAnswer = (answer: string): string => {
  const answerWithInvalidCharactersReplaced = replaceUnsafeFilenameCharacters(
    answer,
    '_',
  )
  const answerWithNormalizedWhitespace = answerWithInvalidCharactersReplaced
    .trim()
    .replace(/\s+/g, ' ')
  const truncatedAnswer = Array.from(answerWithNormalizedWhitespace)
    .slice(0, MAX_FOLDER_NAME_ANSWER_LENGTH)
    .join('')
  return truncatedAnswer.trimEnd()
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
  const label = formatFolderNameAnswer(answer)
  const reference = `RefNo ${refNo}`
  const name = label ? `${label} - ${reference}` : reference
  return sanitizeFilename(name)
}
