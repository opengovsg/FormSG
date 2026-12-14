import { MAX_ATTACHMENTS_PER_FIELD } from 'formsg-shared/constants'
import { BasicField, FormResponseMode } from 'formsg-shared/types'
import { NON_RESPONSE_FIELD_SET } from 'formsg-shared/utils/field'
import { createZipBudget } from 'formsg-shared/utils/file-validation'
import {
  attachmentFileId,
  findFileNameClash,
  findInvalidFileNameReason,
  getAttachmentDownloadPrefix,
  getMultiAttachmentZipName,
  isMultiAttachmentField,
} from 'formsg-shared/utils/multi-attachment'
import JSZip from 'jszip'
import omit from 'lodash/omit'
import { err, errAsync, ok, okAsync, Result, ResultAsync } from 'neverthrow'
import { z } from 'zod'

import {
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
    title?: string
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

const getMultiAttachmentZipNames = (
  form: FormWithFields,
  items: { _id?: unknown; fieldType: BasicField }[],
): Map<string, string> => {
  const titles = new Map(
    form.form_fields.map(({ _id, title }) => [String(_id), title]),
  )
  return new Map(
    Array.from(
      getMultiAttachmentQuestionNumbers(form, items),
      ([id, questionNumber]) => [
        id,
        getMultiAttachmentZipName(questionNumber, titles.get(id)),
      ],
    ),
  )
}

export const toEmailAttachments = ({
  attachment,
  files,
  questionNumber,
}: {
  attachment: IAttachmentInfo
  files?: { filename: string; content: Buffer }[]
  questionNumber?: number
}): IAttachmentInfo[] => {
  if (!files || !questionNumber) return [attachment]
  const prefix = getAttachmentDownloadPrefix(questionNumber)
  return files.map(({ filename, content }) => ({
    filename: prefix + filename,
    content,
    fieldId: attachment.fieldId,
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
  files: MultiAttachmentFiles = new Map(),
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
        const named = files.get(response._id)
        if (!named) return err(notBuiltByServer(response._id))
        return ok({
          ...response,
          answerArray: named.map(({ filename }) => filename),
        })
      },
    ),
  )
}

export const nameMultiAttachmentResponses = <
  T extends ParsedClearFormFieldResponse,
>(
  form: FormWithFields,
  responses: T[],
): T[] => {
  const multiAttachmentFieldIds = getMultiAttachmentFieldIds(form)
  const zipNames = getMultiAttachmentZipNames(form, responses)
  return responses.map((response) => {
    const zipName = zipNames.get(response._id)
    if (
      !multiAttachmentFieldIds.has(response._id) ||
      !isAttachmentResponse(response) ||
      zipName === undefined
    ) {
      return response
    }
    return { ...response, answer: zipName, filename: zipName }
  })
}

export const nameMultiAttachmentAnswersV4 = <
  T extends { id: string; answer: ParsedClearAttachmentAnswerV4 },
>(
  form: FormWithFields,
  responses: T[],
  files: MultiAttachmentFiles,
): Result<T[], InvalidMultiAttachmentError> => {
  const multiAttachmentFieldIds = getMultiAttachmentFieldIds(form)
  const zipNames = getMultiAttachmentZipNames(form, form.form_fields)
  return Result.combine(
    responses.map((response): Result<T, InvalidMultiAttachmentError> => {
      if (!multiAttachmentFieldIds.has(response.id)) {
        return ok({
          ...response,
          answer: omit(response.answer, 'filenames'),
        })
      }
      const zipName = zipNames.get(response.id)
      const named = files.get(response.id)
      if (zipName === undefined || !named) {
        return err(notBuiltByServer(response.id))
      }
      return ok({
        ...response,
        answer: {
          ...response.answer,
          value: zipName,
          filename: zipName,
          filenames: named.map(({ filename }) => filename),
        },
      })
    }),
  )
}

const uploadList = z
  .array(
    z
      .object({
        name: z.string().min(1),
        key: z.string().uuid(),
      })
      .strict(),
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
  files,
  scan,
}: {
  id: string
  manifest: string
  files: MultiAttachmentFiles
  scan: (file: { name: string; key: string }) => ResultAsync<Buffer, E>
}): ResultAsync<Buffer, E | InvalidMultiAttachmentError> => {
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
    (new Set(entries.map((entry) => entry.key)).size !== entries.length &&
      'duplicate_key')
  if (invalidNameReason) return errAsync(reject(invalidNameReason))

  const sizeLimit = fileSizeLimitBytes(FormResponseMode.Encrypt)
  let totalBytes = 0
  const scanWithinSizeLimit = (entry: (typeof entries)[number]) =>
    scan(entry).andThen((content) => {
      totalBytes += content.length
      return totalBytes > sizeLimit
        ? err(reject('total_size_exceeded'))
        : ok(content)
    })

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
    .andThen((named) => {
      const zip = new JSZip()
      const stableZipEntryDate = new Date(Date.UTC(1980, 0, 1))
      named.forEach(({ filename, content }) =>
        zip.file(filename, content, {
          date: stableZipEntryDate,
          createFolders: false,
        }),
      )
      files.set(id, named)
      return ResultAsync.fromPromise(
        zip.generateAsync({ type: 'nodebuffer', compression: 'STORE' }),
        () => reject('zip_failed'),
      )
    })
}

export const storesMultiAttachmentZip = (form: {
  webhook?: { url?: string }
  payments_field?: { enabled?: boolean }
}) => !!form.webhook?.url || !!form.payments_field?.enabled

export const addAttachmentFiles = ({
  target,
  id,
  content,
  files,
  includeZip,
}: {
  target: Record<string, Buffer>
  id: string
  content: Buffer
  files?: MultiAttachmentFiles
  includeZip: boolean
}) => {
  const named = files?.get(id)
  if (!named || includeZip) target[id] = content
  named?.forEach((file, index) => {
    target[attachmentFileId(id, index)] = file.content
  })
}
