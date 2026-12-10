import { MAX_ATTACHMENT_NAME_BYTES } from '../constants/attachment'
import { BasicField } from '../types/field'

import { hasControlCharacters } from './file-validation'
import {
  MAX_GENERATED_NAME_BYTES,
  toFilenamePart,
  utf8ByteLength,
} from './filename'

export const getAttachmentDownloadPrefix = (questionNumber: number): string =>
  `Question ${questionNumber} - `

export const getMultiAttachmentZipName = (
  questionNumber: number,
  title = '',
): string => {
  const prefix = getAttachmentDownloadPrefix(questionNumber)
  const safeTitle = toFilenamePart(
    title,
    MAX_GENERATED_NAME_BYTES - utf8ByteLength(`${prefix}.zip`),
  )
  return safeTitle
    ? `${prefix}${safeTitle}.zip`
    : `Question ${questionNumber}.zip`
}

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
export const findFileNameClash = (names: string[]) => {
  const seen = new Set<string>()
  for (const name of names) {
    const key = toSafeZipEntryName(name).normalize('NFC').toLowerCase()
    if (!key) return { name, reason: 'filename_empty_after_sanitization' }
    if (seen.has(key)) {
      return { name, reason: 'duplicate_filename_after_normalization' }
    }
    seen.add(key)
  }
  return undefined
}

export const findInvalidFileNameReason = (names: string[]) => {
  for (const name of names) {
    if (hasControlCharacters(name)) return 'filename_contains_control_character'
    if (new TextEncoder().encode(name).length > MAX_ATTACHMENT_NAME_BYTES) {
      return 'filename_exceeds_byte_limit'
    }
  }
  return undefined
}
