import { MAX_ATTACHMENT_NAME_BYTES } from '../constants/attachment'
import { BasicField } from '../types/field'

import { hasControlCharacters } from './file-validation'
import { replaceUnsafeFilenameCharacters, utf8ByteLength } from './filename'

export const getAttachmentDownloadPrefix = (questionNumber: number): string =>
  `Question ${questionNumber} - `

export const formatAttachmentAnswer = ({
  answer,
  answerArray,
}: {
  answer?: string
  answerArray?: unknown[]
}): string => answerArray?.join(';') ?? answer ?? ''

const answerValue = (answer: unknown) =>
  typeof answer === 'object' && answer !== null && 'value' in answer
    ? answer.value
    : undefined

const isAttachmentFile = (file: unknown): file is { filename: string } =>
  typeof file === 'object' &&
  file !== null &&
  'filename' in file &&
  typeof file.filename === 'string'

const isAttachmentFileEntry = (
  entry: unknown,
): entry is { order: number; value: { filename: string } } =>
  typeof entry === 'object' &&
  entry !== null &&
  'order' in entry &&
  typeof entry.order === 'number' &&
  'value' in entry &&
  isAttachmentFile(entry.value)

export const getOrderedAttachmentFiles = (answer: unknown) => {
  if (typeof answer !== 'object' || answer === null || Array.isArray(answer))
    return undefined
  const files = []
  for (const [id, entry] of Object.entries(answer)) {
    // The server holds a multi-file answer's names and content beside its files until it encrypts it.
    if (id === 'filename' || id === 'content') continue
    if (!isAttachmentFileEntry(entry)) return undefined
    files.push({ id, order: entry.order, file: entry.value })
  }
  return files.sort((a, b) => a.order - b.order)
}

export const getAttachmentFilenames = (answer: unknown) =>
  getOrderedAttachmentFiles(answer)?.map(({ file }) => file.filename)

/** The `;`-joined names of a V4 attachment answer. */
export const formatAttachmentAnswerV4 = (answer: unknown) => {
  const value = answerValue(answer)
  return formatAttachmentAnswer({
    answer: typeof value === 'string' ? value : undefined,
    answerArray: getAttachmentFilenames(answer),
  })
}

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

export const ATTACHMENT_FILE_ID_REGEX = /^[0-9a-fA-F]{24}$/ // IDs should be MongoDB ObjectIDs

export const isAttachmentFileIdValid = (fileId: string) =>
  ATTACHMENT_FILE_ID_REGEX.test(fileId)

export const attachmentFileId = (fieldId: string, fileId: string | number) =>
  `${fieldId}:${fileId}`

export const parseAttachmentId = (
  id: string,
): { fieldId: string; fileId?: string; index?: number } | undefined => {
  const [fieldId, suffix, extra] = id.split(':')
  if (!fieldId || extra !== undefined) return
  if (suffix === undefined) return { fieldId }
  if (isAttachmentFileIdValid(suffix)) return { fieldId, fileId: suffix }
  const index = Number(suffix)
  if (!Number.isInteger(index) || index < 0 || String(index) !== suffix) return
  return { fieldId, index }
}

export const hasAttachmentFiles = (
  metadata: ReadonlyMap<string, unknown> | Record<string, unknown>,
  fieldId: string,
) => {
  const prefix = attachmentFileId(fieldId, '')
  const keys = metadata instanceof Map ? metadata.keys() : Object.keys(metadata)
  for (const key of keys) if (key.startsWith(prefix)) return true
  return false
}
