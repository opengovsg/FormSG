import { BasicField } from 'formsg-shared/types'
import {
  attachmentFileId,
  getAttachmentFilenames,
} from 'formsg-shared/utils/multi-attachment'
import { once } from 'lodash'
import { z } from 'zod'

import { IMultirespondentSubmissionSchema } from '../../../../types'
import { aws } from '../../../config/config'
import formsgSdk from '../../../config/formsg-sdk'
import { getS3Object } from '../../../utils/aws-s3'
import { InvalidMultiAttachmentError } from '../submission.errors'

type PreviousSubmission = Pick<
  IMultirespondentSubmissionSchema,
  'form' | 'encryptedContent' | 'version' | 'attachmentMetadata'
>

const storedAttachment = z.object({
  encryptedFile: z.object({
    submissionPublicKey: z.string(),
    nonce: z.string(),
    binary: z.string(),
  }),
})

export const createRetainedAttachmentReader = ({
  previous,
  formId,
  secretKey,
}: {
  previous: PreviousSubmission
  formId: string
  secretKey: string
}) => {
  const getResponses = once(() => {
    if (String(previous.form) !== formId) return
    return formsgSdk.cryptoV3.decryptFromSubmissionKey(secretKey, {
      encryptedContent: previous.encryptedContent,
      version: previous.version,
    })?.responses
  })

  return async (id: string, index: number, name: string) => {
    const response = getResponses()?.[id]
    const key = previous.attachmentMetadata?.get(attachmentFileId(id, index))
    if (
      response?.fieldType !== BasicField.Attachment ||
      getAttachmentFilenames(response.answer)?.[index] !== name ||
      !key
    )
      return Promise.reject(new InvalidMultiAttachmentError())
    const { Body } = await getS3Object({
      Bucket: aws.attachmentS3Bucket,
      Key: key,
    })
    if (!Body) return Promise.reject(new InvalidMultiAttachmentError())
    const { encryptedFile } = storedAttachment.parse(
      JSON.parse(await Body.transformToString()),
    )
    const bytes = await formsgSdk.cryptoV3.decryptFile(secretKey, {
      ...encryptedFile,
      binary: Buffer.from(encryptedFile.binary, 'base64'),
    })
    if (!bytes) return Promise.reject(new InvalidMultiAttachmentError())
    return Buffer.from(bytes)
  }
}
