import { BasicField } from 'formsg-shared/types'
import {
  attachmentFileId,
  getOrderedAttachmentFiles,
} from 'formsg-shared/utils/attachment'
import { once } from 'lodash'
import { err, errAsync, ok, Result, ResultAsync } from 'neverthrow'

import { IMultirespondentSubmissionSchema } from '../../../../types'
import { aws } from '../../../config/config'
import formsgSdk from '../../../config/formsg-sdk'
import { createLoggerWithLabel } from '../../../config/logger'
import { getS3Object } from '../../../utils/aws-s3'
import { KeptFileError } from '../attachments'
import {
  DownloadCleanFileFailedError,
  InvalidMultiAttachmentError,
} from '../submission.errors'
import { storedAttachmentSchema } from '../submission.utils'

const logger = createLoggerWithLabel(module)

type PreviousSubmission = Pick<
  IMultirespondentSubmissionSchema,
  'form' | 'encryptedContent' | 'version' | 'attachmentMetadata'
>

export const createRetainedAttachmentReader = ({
  previous,
  formId,
  secretKey,
}: {
  previous: PreviousSubmission
  formId: string
  secretKey: string
}) => {
  const getResponses = once(
    () =>
      formsgSdk.cryptoV3.decryptFromSubmissionKey(secretKey, {
        encryptedContent: previous.encryptedContent,
        version: previous.version,
      })?.responses,
  )

  return (
    id: string,
    fileId: string,
    name: string,
  ): ResultAsync<Buffer, KeptFileError> => {
    const log = (reason: string, error?: unknown) =>
      logger.error({
        message: 'Could not read a file kept from the previous step',
        meta: {
          action: 'readRetainedAttachment',
          fieldId: id,
          fileId,
          reason,
          errorName: error instanceof Error ? error.name : undefined,
        },
      })
    // The respondent sends the kept list and the key, so these are 400s.
    const rejected = (reason: string) => {
      log(reason)
      return new InvalidMultiAttachmentError()
    }
    const unavailable = (reason: string) => (error?: unknown) => {
      log(reason, error)
      return new DownloadCleanFileFailedError()
    }

    if (String(previous.form) !== formId)
      return errAsync(rejected('other_form'))
    const responses = getResponses()
    if (!responses) return errAsync(rejected('previous_answers_not_decrypted'))
    const response = responses[id]
    if (response?.fieldType !== BasicField.Attachment)
      return errAsync(rejected('not_an_attachment'))
    const kept = getOrderedAttachmentFiles(response.answer)?.find(
      (file) => file.id === fileId,
    )
    if (!kept) return errAsync(rejected('not_in_previous_answer'))
    if (kept.file.filename !== name) return errAsync(rejected('name_mismatch'))
    const key = previous.attachmentMetadata?.get(attachmentFileId(id, fileId))
    if (!key) return errAsync(rejected('missing_key'))

    return ResultAsync.fromPromise(
      getS3Object({ Bucket: aws.attachmentS3Bucket, Key: key }),
      unavailable('s3_get_failed'),
    )
      .andThen(({ Body }) =>
        Body
          ? ResultAsync.fromPromise(
              Body.transformToString(),
              unavailable('s3_read_failed'),
            )
          : errAsync(unavailable('empty_body')()),
      )
      .andThen((stored) =>
        Result.fromThrowable(
          () => storedAttachmentSchema.parse(JSON.parse(stored)).encryptedFile,
          unavailable('invalid_stored_file'),
        )(),
      )
      .andThen((encryptedFile) =>
        ResultAsync.fromPromise(
          formsgSdk.cryptoV3.decryptFile(secretKey, {
            ...encryptedFile,
            binary: Buffer.from(encryptedFile.binary, 'base64'),
          }),
          () => rejected('file_not_decrypted'),
        ).andThen((bytes) =>
          bytes ? ok(Buffer.from(bytes)) : err(rejected('file_not_decrypted')),
        ),
      )
  }
}
