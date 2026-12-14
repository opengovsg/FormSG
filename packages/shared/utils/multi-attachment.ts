import { z } from 'zod'

import { MAX_ATTACHMENT_NAME_BYTES } from '../constants/attachment'
import { BasicField } from '../types/field'

import { hasControlCharacters } from './file-validation'
import {
  MAX_GENERATED_NAME_BYTES,
  replaceUnsafeFilenameCharacters,
  toFilenamePart,
  utf8ByteLength,
} from './filename'

const getQuestionLabel = (questionNumber: number) =>
  `Question ${questionNumber}`

export const getAttachmentDownloadPrefix = (questionNumber: number): string =>
  `${getQuestionLabel(questionNumber)} - `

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
    : `${getQuestionLabel(questionNumber)}.zip`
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

/** Windows and macOS ignore case, and macOS ignores Unicode normalization, in file names, so these names clash once unzipped */
export const findFileNameClash = (names: string[]) => {
  const seen = new Set<string>()
  for (const name of names) {
    const key = replaceUnsafeFilenameCharacters(name)
      .normalize('NFC')
      .toLowerCase()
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
    if (utf8ByteLength(name) > MAX_ATTACHMENT_NAME_BYTES) {
      return 'filename_exceeds_byte_limit'
    }
  }
  return undefined
}

export const attachmentFileId = (fieldId: string, index: number) =>
  `${fieldId}:${index}`

export const isAttachmentFileId = (id: string) => id.includes(':')

export const getAttachmentFieldId = (id: string) => id.split(':')[0]

export const hasAttachmentFiles = (
  metadata: ReadonlyMap<string, unknown> | Record<string, unknown>,
  fieldId: string,
) => {
  const firstFileId = attachmentFileId(fieldId, 0)
  return metadata instanceof Map
    ? metadata.has(firstFileId)
    : firstFileId in metadata
}

const attachmentFilenamesSchema = z.object({ filenames: z.array(z.string()) })

export const getAttachmentFilenames = (answer: unknown) => {
  const parsed = attachmentFilenamesSchema.safeParse(answer)
  return parsed.success ? parsed.data.filenames : undefined
}
