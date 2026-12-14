import { MAX_ATTACHMENTS_PER_FIELD } from 'formsg-shared/constants'
import { BasicField, FormResponseMode } from 'formsg-shared/types'
import { NON_RESPONSE_FIELD_SET } from 'formsg-shared/utils/field'
import { createZipBudget } from 'formsg-shared/utils/file-validation'
import {
  attachmentFileId,
  findFileNameClash,
  findInvalidFileNameReason,
  getAttachmentDownloadPrefix,
  isMultiAttachmentField,
} from 'formsg-shared/utils/multi-attachment'
import omit from 'lodash/omit'
import { err, errAsync, ok, okAsync, Result, ResultAsync } from 'neverthrow'
import { z } from 'zod'

import {
  AttachmentContent,
  MultiAttachmentFiles,
  ParsedClearAttachmentAnswerV4,
  ParsedClearFormFieldResponse,
} from '../../../types/api'
import { IAttachmentInfo } from '../../../types/email_mode_data'
import { isDev } from '../../config/config'
import { createLoggerWithLabel } from '../../config/logger'

import { InvalidMultiAttachmentError } from './submission.errors'
import {
  fileSizeLimitBytes,
  getInvalidFileExtensions,
  isAttachmentResponse,
} from './submission.utils'

const logger = createLoggerWithLabel(module)

type FormWithFields = {
  form_fields: {
    _id?: unknown
    fieldType: BasicField
    allowMultiple?: boolean
  }[]
}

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
    ...file,
    filename: prefix + file.filename,
    fieldId,
  }))
}

const notBuiltByServer = (fieldId: string) => {
  logger.error({
    message: 'Multi-file answer was not built from scanned files',
    meta: { action: 'readMultiAttachmentFiles', fieldId },
  })
  return new InvalidMultiAttachmentError()
}

export const readMultiAttachmentResponses = (
  form: FormWithFields,
  responses: ParsedClearFormFieldResponse[],
): Result<ParsedClearFormFieldResponse[], InvalidMultiAttachmentError> => {
  const multiAttachmentFieldIds = getMultiAttachmentFieldIds(form)
  return Result.combine(
    responses.map(
      (
        response,
      ): Result<ParsedClearFormFieldResponse, InvalidMultiAttachmentError> => {
        if (response.fieldType !== BasicField.Attachment) {
          return ok(response)
        }
        if (
          !multiAttachmentFieldIds.has(response._id) ||
          !isAttachmentResponse(response)
        ) {
          return ok(omit(response, 'answerArray'))
        }
        const named = response.content
        if (!Array.isArray(named)) return err(notBuiltByServer(response._id))
        const answerArray = named.map((file) => file.filename)
        const answer = answerArray.join(';')
        return ok({
          ...response,
          answer,
          filename: answer,
          answerArray,
        })
      },
    ),
  )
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
      if (!multiAttachmentFieldIds.has(response.id)) {
        return ok({
          ...response,
          answer: omit(response.answer, 'filenames'),
        })
      }
      const named = response.answer.content
      if (!Array.isArray(named)) return err(notBuiltByServer(response.id))
      const filenames = named.map((file) => file.filename)
      const value = filenames.join(';')
      return ok({
        ...response,
        answer: {
          ...response.answer,
          value,
          filename: value,
          filenames,
        },
      })
    }),
  )
}

const uploadList = z
  .array(
    z.union([
      z.object({ name: z.string().min(1), key: z.string().uuid() }).strict(),
      z
        .object({
          name: z.string().min(1),
          retainedIndex: z
            .number()
            .int()
            .min(0)
            .max(MAX_ATTACHMENTS_PER_FIELD - 1),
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

export const scanAttachments = <T, U, E>(
  items: T[],
  scan: (item: T) => ResultAsync<U, E>,
) => scanInBatches(items, scan, scansAtOnce(Infinity))

export const scanMultiAttachment = <E>({
  id,
  manifest,
  scan,
  retained,
}: {
  id: string
  manifest: string
  scan: (file: { name: string; key: string }) => ResultAsync<Buffer, E>
  retained?: (index: number, name: string) => Promise<Buffer>
}): ResultAsync<MultiAttachmentFiles, E | InvalidMultiAttachmentError> => {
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
  const invalidNameReason =
    (names.some((name) => name.includes('/')) && 'filename_has_folder') ||
    findInvalidFileNameReason(names) ||
    findFileNameClash(names)?.reason ||
    (!retained &&
      entries.some((entry) => 'retainedIndex' in entry) &&
      'retained_without_previous_step') ||
    (new Set(
      entries.map((entry) =>
        'key' in entry ? entry.key : entry.retainedIndex,
      ),
    ).size !== entries.length &&
      'duplicate_key')
  if (invalidNameReason) return errAsync(reject(invalidNameReason))

  const sizeLimit = fileSizeLimitBytes(FormResponseMode.Encrypt)
  let totalBytes = 0
  const readRetained = (
    read: NonNullable<typeof retained>,
    index: number,
    name: string,
  ) =>
    ResultAsync.fromPromise(read(index, name), (error) => {
      logger.error({
        message: 'Could not read a file kept from the previous step',
        meta: {
          action: 'scanMultiAttachment',
          fieldId: id,
          retainedIndex: index,
          errorName: error instanceof Error ? error.name : typeof error,
        },
      })
      return new InvalidMultiAttachmentError()
    })
  const scanWithinSizeLimit = (
    entry: (typeof entries)[number],
  ): ResultAsync<Buffer, E | InvalidMultiAttachmentError> => {
    const content: ResultAsync<Buffer, E | InvalidMultiAttachmentError> =
      'key' in entry
        ? scan(entry)
        : retained
          ? readRetained(retained, entry.retainedIndex, entry.name)
          : errAsync(reject('retained_without_previous_step'))
    return content.andThen((bytes) => {
      totalBytes += bytes.length
      return totalBytes > sizeLimit
        ? err(reject('total_size_exceeded'))
        : ok(bytes)
    })
  }

  return ResultAsync.fromPromise(
    scanInBatches(entries, scanWithinSizeLimit, scansAtOnce(4)),
    () => reject('scan_failed'),
  )
    .andThen((result) => result)
    .andThen((contents) => {
      if (contents.some((content) => !content.length))
        return errAsync(reject('empty_file'))
      const named = entries.map(({ name }, i) => ({
        filename: name,
        content: contents[i],
      }))
      return ResultAsync.fromPromise(
        getInvalidFileExtensions(
          named.map((file) => ({ ...file, fieldId: id })),
          createZipBudget(),
        ),
        () => reject('zip_check_failed'),
      ).andThen((invalidExtensions) =>
        invalidExtensions.length > 0
          ? errAsync(reject('invalid_file_extension'))
          : okAsync(named),
      )
    })
}

export const addAttachmentFiles = (
  target: Record<string, Buffer>,
  id: string,
  content: AttachmentContent,
) => {
  if (Buffer.isBuffer(content)) {
    target[id] = content
    return
  }
  content.forEach((file, index) => {
    target[attachmentFileId(id, index)] = file.content
  })
}
