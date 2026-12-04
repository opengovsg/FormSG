import { MAX_ATTACHMENT_NAME_BYTES } from '../constants/attachment'
import { BasicField } from '../types/field'

import { hasControlCharacters } from './file-validation'

const MAX_NAME_PART_LENGTH = 50

export const toSafeNamePart = (text: string): string =>
  Array.from(
    text.replace(UNSAFE_ZIP_NAME_CHARACTERS, ' ').replace(/\s+/g, ' ').trim(),
  )
    .slice(0, MAX_NAME_PART_LENGTH)
    .join('')
    .trim()

export const getMultiAttachmentZipName = (
  questionNumber: number,
  title = '',
): string => {
  const safeTitle = toSafeNamePart(title)
  return safeTitle
    ? `Question ${questionNumber} - ${safeTitle}.zip`
    : `Question ${questionNumber}.zip`
}

export const getAttachmentDownloadPrefix = (questionNumber: number): string =>
  `Question ${questionNumber} - `

export const formatAttachmentAnswer = ({
  answer,
  answerArray,
}: {
  answer?: string
  answerArray?: unknown[]
}): string => answerArray?.join(';') ?? answer ?? ''

export const isMultiAttachmentField = (field: {
  fieldType: BasicField
  allowMultiple?: boolean
}): boolean =>
  field.fieldType === BasicField.Attachment && !!field.allowMultiple

export const isMultiAttachmentAnswer = (response: {
  fieldType: string
}): boolean =>
  response.fieldType === BasicField.Attachment &&
  'answerArray' in response &&
  Array.isArray(response.answerArray)

export const UNSAFE_ZIP_NAME_CHARACTERS = /[/\\:*?"<>|]/g

export const toSafeZipEntryName = (name: string): string =>
  name.replace(UNSAFE_ZIP_NAME_CHARACTERS, '')

/** Windows and macOS ignore case, and macOS ignores Unicode normalization, in file names, so these names clash once unzipped */
export const findClashingFileName = (names: string[]): string | undefined => {
  const seen = new Set<string>()
  return names.find((name) => {
    const key = toSafeZipEntryName(name).normalize('NFC').toLowerCase()
    if (!key || seen.has(key)) return true
    seen.add(key)
    return false
  })
}

export const findInvalidFileName = (names: string[]): string | undefined =>
  names.find(
    (name) =>
      hasControlCharacters(name) ||
      new TextEncoder().encode(name).length > MAX_ATTACHMENT_NAME_BYTES,
  )
