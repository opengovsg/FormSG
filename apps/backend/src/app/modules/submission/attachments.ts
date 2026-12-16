import { MAX_ATTACHMENTS_PER_FIELD } from 'formsg-shared/constants'
import { FormResponseMode } from 'formsg-shared/types'
import {
  findFileNameClash,
  findInvalidFileNameReason,
} from 'formsg-shared/utils/attachment'
import { createZipBudget } from 'formsg-shared/utils/file-validation'
import { err, errAsync, ok, okAsync, Result, ResultAsync } from 'neverthrow'
import { z } from 'zod'

import { MultiAttachmentFiles } from '../../../types/api'
import { isDev } from '../../config/config'
import { createLoggerWithLabel } from '../../config/logger'

import { InvalidMultiAttachmentError } from './submission.errors'
import {
  fileSizeLimitBytes,
  getInvalidFileExtensions,
} from './submission.utils'

const logger = createLoggerWithLabel(module)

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
  scan,
}: {
  id: string
  manifest: string
  scan: (file: { name: string; key: string }) => ResultAsync<Buffer, E>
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
}
