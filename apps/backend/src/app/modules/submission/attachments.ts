import type {
  AttachmentAnswerV4,
  AttachmentFilesAnswerV4,
} from '@opengovsg/formsg-sdk'
import { ObjectId } from 'bson'
import { MAX_ATTACHMENTS_PER_FIELD } from 'formsg-shared/constants'
import { BasicField, FormResponseMode } from 'formsg-shared/types'
import {
  ATTACHMENT_FILE_ID_REGEX,
  attachmentFileId,
  findFileNameClash,
  findInvalidFileNameReason,
  formatAttachmentAnswer,
  getAttachmentDownloadPrefix,
  isMultiAttachmentField,
} from 'formsg-shared/utils/attachment'
import { NON_RESPONSE_FIELD_SET } from 'formsg-shared/utils/field'
import type { ZipBudget } from 'formsg-shared/utils/file-validation'
import { omit } from 'lodash'
import { err, errAsync, ok, okAsync, Result, ResultAsync } from 'neverthrow'
import { z } from 'zod'

import {
  AttachmentContent,
  MultiAttachmentFiles,
  ParsedClearAttachmentAnswerV4,
  ParsedClearAttachmentFieldResponseV4,
} from '../../../types/api'
import { IAttachmentInfo } from '../../../types/email_mode_data'
import { isDev } from '../../config/config'
import { createLoggerWithLabel } from '../../config/logger'

import { attachmentHash } from './attachment-content'
import {
  AttachmentIdCollisionError,
  DownloadCleanFileFailedError,
  InvalidMultiAttachmentError,
} from './submission.errors'
import {
  fileSizeLimitBytes,
  getInvalidFileExtensions,
} from './submission.utils'

const logger = createLoggerWithLabel(module)

type FormWithFields = {
  form_fields: {
    _id?: unknown
    fieldType: BasicField
    allowMultiple?: boolean
  }[]
}

export const getAttachmentFieldIds = ({ form_fields }: FormWithFields) =>
  new Set(
    form_fields
      .filter(({ fieldType }) => fieldType === BasicField.Attachment)
      .map(({ _id }) => String(_id)),
  )

export const getMultiAttachmentFieldIds = ({ form_fields }: FormWithFields) =>
  new Set(
    form_fields.filter(isMultiAttachmentField).map(({ _id }) => String(_id)),
  )

export const getMultiAttachmentQuestionNumbers = (
  form: FormWithFields,
  items: { _id?: unknown; fieldType: BasicField }[],
): Map<string, number> => {
  const multiAttachmentFieldIds = getMultiAttachmentFieldIds(form)
  const questionNumbers = new Map<string, number>()
  let questionNumber = 0
  for (const { _id, fieldType } of items) {
    if (NON_RESPONSE_FIELD_SET.has(fieldType)) continue
    questionNumber += 1
    if (multiAttachmentFieldIds.has(String(_id))) {
      questionNumbers.set(String(_id), questionNumber)
    }
  }
  return questionNumbers
}

export const toEmailAttachments = ({
  fieldId,
  filename,
  content,
  questionNumber,
}: {
  fieldId: string
  filename: string
  content: AttachmentContent
  questionNumber?: number
}): IAttachmentInfo[] => {
  if (Buffer.isBuffer(content)) return [{ fieldId, filename, content }]
  const prefix = questionNumber
    ? getAttachmentDownloadPrefix(questionNumber)
    : ''
  return content.map((file) => ({
    filename: prefix + file.filename,
    content: file.content,
    fieldId,
  }))
}

const nameScannedFiles = (
  fieldId: string,
  content: AttachmentContent,
): Result<
  { files: AttachmentFilesAnswerV4; answer: string },
  InvalidMultiAttachmentError
> => {
  if (Array.isArray(content)) {
    const files: AttachmentFilesAnswerV4 = {}
    content.forEach((file, order) => {
      files[file.id] = {
        order,
        value: {
          filename: file.filename,
          hasBeenScanned: true,
          md5Hash: attachmentHash(file.content),
        },
      }
    })
    const names = content.map((file) => file.filename)
    return ok({ files, answer: formatAttachmentAnswer({ answerArray: names }) })
  }
  logger.error({
    message: 'Multi-file answer was not built from scanned files',
    meta: { action: 'readMultiAttachmentFiles', fieldId },
  })
  return err(new InvalidMultiAttachmentError())
}

export const nameMultiAttachmentAnswersV4 = <
  T extends { id: string; answer: ParsedClearAttachmentAnswerV4 },
>(
  form: FormWithFields,
  responses: T[],
): Result<T[], InvalidMultiAttachmentError> => {
  const multiAttachmentFieldIds = getMultiAttachmentFieldIds(form)
  return Result.combine(
    responses.map((response): Result<T, InvalidMultiAttachmentError> => {
      if (!multiAttachmentFieldIds.has(response.id)) return ok(response)
      return nameScannedFiles(response.id, response.answer.content).map(
        ({ files, answer }) => ({
          ...response,
          answer: {
            ...files,
            filename: answer,
            content: response.answer.content,
          },
        }),
      )
    }),
  )
}

const uploadList = z
  .array(
    z.union([
      z.object({ name: z.string().min(1), key: z.string().uuid() }).strict(),
      z
        .object({
          id: z.string().regex(ATTACHMENT_FILE_ID_REGEX),
          name: z.string().min(1),
        })
        .strict(),
    ]),
  )
  .min(1)
  .max(MAX_ATTACHMENTS_PER_FIELD)

const scanInBatches = async <T, U, E>(
  items: T[],
  scan: (item: T) => ResultAsync<U, E>,
  batchSize: number,
): Promise<Result<U[], E>> => {
  const results: U[] = []
  for (let start = 0; start < items.length; start += batchSize) {
    const batch = await ResultAsync.combine(
      items.slice(start, start + batchSize).map(scan),
    )
    if (batch.isErr()) return err(batch.error)
    results.push(...batch.value)
  }
  return ok(results)
}

// The local scanner can only serve one invocation at a time.
const scansAtOnce = (limit: number) => (isDev ? 1 : limit)

export const ATTACHMENT_SCANS_AT_ONCE = 5

export const scanAttachments = <T, U, E>(
  items: T[],
  scan: (item: T) => ResultAsync<U, E>,
) => scanInBatches(items, scan, scansAtOnce(ATTACHMENT_SCANS_AT_ONCE))

export type KeptFileError =
  | InvalidMultiAttachmentError
  | DownloadCleanFileFailedError

type ReadFile<E> = () => ResultAsync<Buffer, E | KeptFileError>

const MAX_FILE_ID_RETRIES = 3

const reserveFileId = (usedIds: Set<string>) => {
  for (let attempt = 0; attempt <= MAX_FILE_ID_RETRIES; attempt++) {
    const id = new ObjectId().toHexString()
    if (usedIds.has(id)) continue
    usedIds.add(id)
    return id
  }
  return undefined
}

export const scanMultiAttachment = <E>({
  id,
  manifest,
  scan,
  retained,
  zipBudget,
}: {
  id: string
  manifest: string
  scan: (file: { name: string; key: string }) => ResultAsync<Buffer, E>
  retained?: (
    fileId: string,
    name: string,
  ) => ResultAsync<Buffer, KeptFileError>
  zipBudget: ZipBudget
}): ResultAsync<
  MultiAttachmentFiles,
  E | KeptFileError | AttachmentIdCollisionError
> => {
  const reject = (reason: string) => {
    logger.error({
      message: 'Invalid multi-file attachment',
      meta: { action: 'scanMultiAttachment', fieldId: id, reason },
    })
    return new InvalidMultiAttachmentError()
  }
  const parse = Result.fromThrowable(
    () => uploadList.parse(JSON.parse(manifest)),
    () => reject('invalid_manifest'),
  )
  const parsed = parse()
  if (parsed.isErr()) return errAsync(parsed.error)
  const entries = parsed.value
  const names = entries.map((entry) => entry.name)
  const keys = entries.flatMap((entry) => ('key' in entry ? [entry.key] : []))
  const keptIds = entries.flatMap((entry) => ('id' in entry ? [entry.id] : []))
  const usedIds = new Set(keptIds)
  const invalidNameReason =
    (names.some((name) => name.includes('/')) && 'filename_has_folder') ||
    findInvalidFileNameReason(names) ||
    findFileNameClash(names)?.reason ||
    (new Set(keys).size !== keys.length && 'duplicate_key') ||
    (usedIds.size !== keptIds.length && 'duplicate_id')
  if (invalidNameReason) return errAsync(reject(invalidNameReason))
  const reads = entries.map((entry): ReadFile<E> | undefined =>
    'key' in entry
      ? () => scan(entry)
      : retained && (() => retained(entry.id, entry.name)),
  )
  if (!reads.every((read) => read !== undefined))
    return errAsync(reject('retained_without_previous_step'))

  const sizeLimit = fileSizeLimitBytes(FormResponseMode.Encrypt)
  let totalBytes = 0
  const scanWithinSizeLimit = (
    read: ReadFile<E>,
  ): ResultAsync<Buffer, E | KeptFileError> =>
    read().andThen((bytes) => {
      totalBytes += bytes.length
      return totalBytes > sizeLimit
        ? err(reject('total_size_exceeded'))
        : ok(bytes)
    })

  return ResultAsync.fromPromise(
    scanInBatches(reads, scanWithinSizeLimit, scansAtOnce(4)),
    () => reject('scan_failed'),
  )
    .andThen((result) => result)
    .andThen((contents) => {
      if (contents.some((content) => !content.length))
        return errAsync(reject('empty_file'))
      const named: MultiAttachmentFiles = []
      for (const [i, entry] of entries.entries()) {
        const fileId = 'id' in entry ? entry.id : reserveFileId(usedIds)
        if (!fileId) {
          logger.error({
            message: 'Could not generate a unique attachment ID after retries',
            meta: { action: 'scanMultiAttachment', fieldId: id },
          })
          return errAsync(new AttachmentIdCollisionError())
        }
        named.push({ id: fileId, filename: entry.name, content: contents[i] })
      }
      return ResultAsync.fromPromise(
        getInvalidFileExtensions(
          named.map((file) => ({ ...file, fieldId: id })),
          zipBudget,
        ),
        () => reject('zip_check_failed'),
      ).andThen((invalidExtensions) =>
        invalidExtensions.length > 0
          ? errAsync(reject('invalid_file_extension'))
          : okAsync(named),
      )
    })
}

type AttachmentShape<R, S extends R> = {
  manifest: (response: R) => string
  withFile: (response: R, file: { name: string; key: string }) => R
  content: (scanned: S) => Buffer
  withContent: (response: R, content: MultiAttachmentFiles) => R
}

export const attachmentShapeV4: AttachmentShape<
  ParsedClearAttachmentFieldResponseV4,
  ParsedClearAttachmentFieldResponseV4 & { answer: { content: Buffer } }
> = {
  // Before scanning, `value` is the manifest the respondent sent.
  manifest: (response) => response.answer.value as string,
  withFile: (response, { name, key }) => ({
    ...response,
    answer: {
      value: key,
      hasBeenScanned: false,
      filename: name,
      content: response.answer.content,
    },
  }),
  content: (scanned) => scanned.answer.content,
  withContent: (response, content) => ({
    ...response,
    answer: { ...response.answer, content } as ParsedClearAttachmentAnswerV4,
  }),
}

export const scanAttachmentResponse = <R, S extends R, E>({
  id,
  response,
  isMulti,
  shape,
  scan,
  retained,
  zipBudget,
}: {
  id: string
  response: R
  isMulti: boolean
  shape: AttachmentShape<R, S>
  scan: (response: R) => ResultAsync<S, E>
  retained?: (
    fileId: string,
    name: string,
  ) => ResultAsync<Buffer, KeptFileError>
  zipBudget: ZipBudget
}): ResultAsync<R, E | KeptFileError | AttachmentIdCollisionError> =>
  isMulti
    ? scanMultiAttachment({
        id,
        manifest: shape.manifest(response),
        scan: (file) => scan(shape.withFile(response, file)).map(shape.content),
        retained,
        zipBudget,
      }).map((content) => shape.withContent(response, content))
    : scan(response)

export const toStoredAttachmentAnswer = (
  answer: ParsedClearAttachmentAnswerV4,
) => omit(answer, ['filename', 'content']) as AttachmentAnswerV4

export const addAttachmentFiles = (
  target: Record<string, Buffer>,
  id: string,
  content: AttachmentContent,
  { byPosition = false } = {},
) => {
  if (Buffer.isBuffer(content)) {
    target[id] = content
    return
  }
  content.forEach((file, index) => {
    target[attachmentFileId(id, byPosition ? index : file.id)] = file.content
  })
}
