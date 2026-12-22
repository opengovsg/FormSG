import axios from 'axios'
import { PLUMBER_WEBHOOK_URL_REGEX } from 'formsg-shared/constants'
import { WebhookResponse } from 'formsg-shared/types'
import { parseAttachmentId } from 'formsg-shared/utils/attachment'
import { get } from 'lodash'
import mongoose from 'mongoose'
import { errAsync, okAsync, ResultAsync } from 'neverthrow'

import {
  IEncryptedSubmissionSchema,
  IMultirespondentSubmissionSchema,
  ISubmissionSchema,
  WebhookView,
} from '../../../types'
import { aws as AwsConfig } from '../../config/config'
import formsgSdk from '../../config/formsg-sdk'
import { createLoggerWithLabel } from '../../config/logger'
import getSubmissionModel from '../../models/submission.server.model'
import { getSignedS3Url } from '../../utils/aws-s3'
import { transformMongoError } from '../../utils/handle-mongo-error'
import { DatabaseError, PossibleDatabaseError } from '../core/core.errors'
import type {
  WebhookConsumerType,
  WebhookContentFormat,
} from '../submission/multirespondent-submission/webhook/webhook-payload-policy'
import { SubmissionNotFoundError } from '../submission/submission.errors'

import {
  V1_ATTACHMENT_KEY_PREFIX,
  WEBHOOK_MAX_CONTENT_LENGTH,
} from './webhook.constants'
import {
  WebhookFailedWithAxiosError,
  WebhookFailedWithPresignedUrlGenerationError,
  WebhookFailedWithUnknownError,
  WebhookPushToQueueError,
  WebhookValidationError,
} from './webhook.errors'
import { WebhookQueueMessage } from './webhook.message'
import { WebhookProducer } from './webhook.producer'
import { webhookStatsdClient } from './webhook.statsd-client'
import { SnapshotRef } from './webhook.types'
import { formatWebhookResponse, isSuccessfulResponse } from './webhook.utils'
import { validateWebhookUrl } from './webhook.validation'
import { WebhookEgressRouter } from './webhook-egress.router'

const logger = createLoggerWithLabel(module)
const Submission = getSubmissionModel(mongoose)

/**
 * Updates the submission in the database with the webhook response
 * @param {ObjectId} formId Form that submission to update belongs to
 * @param {ObjectId} submissionId Submission to update with webhook response
 * @param {Object} updateObj Webhook response to update submission document with
 * @param {number} updateObj.status status code received from webhook endpoint
 * @param {string} updateObj.statusText status text received from webhook endpoint
 * @param {string} updateObj.headers stringified headers received from webhook endpoint
 * @param {string} updateObj.data stringified data received from webhook endpoint
 */
export const saveWebhookRecord = (
  submissionId: ISubmissionSchema['_id'],
  record: WebhookResponse,
): ResultAsync<
  ISubmissionSchema,
  PossibleDatabaseError | SubmissionNotFoundError
> => {
  return ResultAsync.fromPromise(
    Submission.addWebhookResponse(submissionId, record),
    (error) => {
      logger.error({
        message: 'Database update for webhook status failed',
        meta: {
          action: 'saveWebhookRecord',
          submissionId,
          record,
        },
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((updatedSubmission) => {
    if (!updatedSubmission)
      return errAsync(
        new SubmissionNotFoundError(
          'Unable to find submission ID to update webhook response',
        ),
      )
    return okAsync(updatedSubmission)
  })
}

// RATIONALE: Pick the bucket from the key, never from the
// mrfV1AttachmentsSharedBucket flag. The flag only decides where new V1 copies
// are written. A retry can run after the flag changes, and the key saved in
// its snapshot still shows which bucket the copy is in.
// TODO(#10685): Remove the legacy V1 bucket branch and its config once the
// flag is permanently on and no unprefixed V1 snapshot is still being retried.
const attachmentBucketForKey = (
  key: string,
  contentFormat?: WebhookContentFormat,
): string =>
  contentFormat === 'v1' && !key.startsWith(V1_ATTACHMENT_KEY_PREFIX)
    ? AwsConfig.submissionHistoryV1AttachmentS3Bucket
    : AwsConfig.attachmentS3Bucket

const createWebhookSubmissionView = async (
  { data }: WebhookView,
  contentFormat?: WebhookContentFormat,
) => {
  const signed = await Promise.all(
    Object.entries(data.attachmentDownloadUrls).map(async ([id, key]) => ({
      id,
      url: await getSignedS3Url(
        { Bucket: attachmentBucketForKey(key, contentFormat), Key: key },
        60 * 60,
      ),
    })),
  )
  const attachmentDownloadUrls: Record<
    string,
    string | string[] | Record<string, string>
  > = Object.create(null)
  for (const { id, url } of signed) {
    const parsed = parseAttachmentId(id)
    if (!parsed) throw new Error('Invalid attachment key')
    const { fieldId, fileId, index } = parsed
    const current = attachmentDownloadUrls[fieldId]
    if (fileId !== undefined) {
      if (typeof current === 'string' || Array.isArray(current))
        throw new Error('Invalid attachment key')
      attachmentDownloadUrls[fieldId] = { ...current, [fileId]: url }
    } else if (index !== undefined) {
      if (current !== undefined && !Array.isArray(current))
        throw new Error('Invalid attachment key')
      const links = current ?? []
      links[index] = url
      attachmentDownloadUrls[fieldId] = links
    } else {
      if (current !== undefined) throw new Error('Invalid attachment key')
      attachmentDownloadUrls[fieldId] = url
    }
  }
  for (const links of Object.values(attachmentDownloadUrls)) {
    if (Array.isArray(links) && Object.keys(links).length !== links.length)
      throw new Error('Missing indexed attachment')
  }
  return { data: { ...data, attachmentDownloadUrls } }
}

export const sendWebhook = (
  webhookView: WebhookView,
  webhookUrl: string,
  contentFormat?: WebhookContentFormat,
): ResultAsync<
  WebhookResponse,
  | WebhookValidationError
  | WebhookFailedWithAxiosError
  | WebhookFailedWithPresignedUrlGenerationError
  | WebhookFailedWithUnknownError
> => {
  const now = Date.now()
  const { submissionId, formId } = webhookView.data

  const signature = formsgSdk.webhooks.generateSignature({
    uri: webhookUrl,
    submissionId,
    formId,
    epoch: now,
  })

  const logMeta = {
    action: 'sendWebhook',
    submissionId,
    formId,
    now,
    webhookUrl,
    signature,
  }

  return ResultAsync.fromPromise(validateWebhookUrl(webhookUrl), (error) => {
    logger.error({
      message: 'Webhook URL failed validation',
      meta: logMeta,
      error,
    })
    return error instanceof WebhookValidationError
      ? error
      : new WebhookValidationError()
  }).andThen(() => {
    return ResultAsync.fromPromise(
      createWebhookSubmissionView(webhookView, contentFormat),
      (error) => {
        logger.error({
          message: 'S3 attachment presigned URL generation failed',
          meta: logMeta,
          error,
        })
        return new WebhookFailedWithPresignedUrlGenerationError(error)
      },
    )
      .andThen((submissionWebhookView) =>
        ResultAsync.fromPromise(
          axios.post<unknown>(webhookUrl, submissionWebhookView, {
            headers: {
              'X-FormSG-Signature': formsgSdk.webhooks.constructHeader({
                epoch: now,
                submissionId,
                formId,
                signature,
              }),
            },
            decompress: false,
            maxContentLength: WEBHOOK_MAX_CONTENT_LENGTH,
            maxRedirects: 0,
            // Timeout after 10 seconds to allow for cold starts in receiver,
            // e.g. Lambdas
            timeout: 10 * 1000,
          }),
          (error) => {
            logger.error({
              message: 'Webhook POST failed',
              meta: {
                ...logMeta,
                isAxiosError: axios.isAxiosError(error),
                status: get(error, 'response.status'),
              },
              error,
            })
            if (axios.isAxiosError(error)) {
              return new WebhookFailedWithAxiosError(error)
            }
            return new WebhookFailedWithUnknownError(error)
          },
        ),
      )
      .map((response) => {
        // Capture response for logging purposes
        logger.info({
          message: 'Webhook POST succeeded',
          meta: {
            ...logMeta,
            status: get(response, 'status'),
          },
        })
        return {
          signature,
          webhookUrl,
          response: formatWebhookResponse(response),
        }
      })
      .orElse((error) => {
        // Webhook was not posted
        if (error instanceof WebhookValidationError) return errAsync(error)

        // S3 pre-signed URL generation failed
        if (error instanceof WebhookFailedWithPresignedUrlGenerationError)
          return errAsync(error)

        // Webhook was posted but failed
        if (error instanceof WebhookFailedWithUnknownError) {
          return okAsync({
            signature,
            webhookUrl,
            // Not Axios error so no guarantee of having response.
            // Hence allow formatting function to return default shape.
            response: formatWebhookResponse(),
          })
        }

        const axiosError = error.meta.originalError
        return okAsync({
          signature,
          webhookUrl,
          response: formatWebhookResponse(axiosError.response),
        })
      })
  })
}

export type WebhookType = 'zapier' | 'plumber' | 'generic'

export const getWebhookType = (webhookUrl: string): WebhookType => {
  const isZapier = /^https:\/\/hooks\.zapier\.com\//
  const webhookType = isZapier.test(webhookUrl)
    ? 'zapier'
    : PLUMBER_WEBHOOK_URL_REGEX.test(webhookUrl)
      ? 'plumber'
      : 'generic'
  return webhookType
}

/**
 * Narrows the URL family represented by WebhookType to
 * the consumer class the payload policy reasons about.
 */
export const toConsumerType = (
  webhookType: WebhookType,
): WebhookConsumerType => {
  switch (webhookType) {
    case 'plumber':
      return 'plumber'
    case 'zapier':
    case 'generic':
      return 'generic'
  }
}

/**
 * Creates a function which sends a webhook and saves the necessary records.
 * This function sends the INITIAL webhook, which occurs immediately after
 * a submission. If the initial webhook fails and retries are enabled, the
 * webhook is queued for retries.
 * @returns function which sends webhook and saves a record of it
 */
export const createInitialWebhookSender =
  (producer?: WebhookProducer, router?: WebhookEgressRouter) =>
  (
    submission: IEncryptedSubmissionSchema | IMultirespondentSubmissionSchema,
    webhookUrl: string,
    isRetryEnabled: boolean,
    webhookView?: WebhookView,
    snapshotRef?: SnapshotRef,
  ): ResultAsync<
    true,
    | WebhookValidationError
    | PossibleDatabaseError
    | SubmissionNotFoundError
    | WebhookPushToQueueError
  > => {
    const sendDirectly = () => {
      // RATIONALE: When a pre-built view is supplied (e.g. an MRF
      // v4 snapshot-reconstructed payload) use it directly.
      // Otherwise, derive it from the live row via getWebhookView (legacy path).
      const webhookViewToUse = webhookView
        ? okAsync(webhookView)
        : ResultAsync.fromPromise(
            submission.getWebhookView(),
            () => new DatabaseError(),
          )

      return webhookViewToUse.andThen((webhookView) =>
        sendWebhook(
          webhookView,
          webhookUrl,
          snapshotRef?.contentFormat,
        ).andThen((webhookResponse) => {
          webhookStatsdClient.increment('sent', 1, 1, {
            responseCode: `${webhookResponse.response.status || null}`,
            webhookType: getWebhookType(webhookUrl),
            isRetryEnabled: `${isRetryEnabled}`,
          })

          // Save record of sending to database
          return saveWebhookRecord(submission._id, webhookResponse).andThen(
            () => {
              // If webhook successful or retries not enabled, no further action
              if (
                isSuccessfulResponse(webhookResponse) ||
                !producer ||
                !isRetryEnabled
              ) {
                return okAsync(true as const)
              }
              // Webhook failed and retries enabled, so create initial message and enqueue
              return WebhookQueueMessage.fromSubmissionId(
                String(submission._id),
                snapshotRef,
              ).asyncAndThen((queueMessage) =>
                producer.sendMessage(queueMessage),
              )
            },
          )
        }),
      )
    }

    const lane = router?.resolveLane(webhookUrl)
    if (!lane || !router) return sendDirectly()

    const queueMessage = WebhookQueueMessage.fromInitialSend({
      submissionId: String(submission._id),
      formId: String(submission.form),
      lane: lane.name,
      snapshotRef,
    })
    return router
      .producerFor(lane)
      .sendMessage(queueMessage)
      .map(() => {
        webhookStatsdClient.increment('egress.enqueued', 1, 1, {
          lane: lane.name,
          webhookType: getWebhookType(webhookUrl),
        })
        return true as const
      })
      .orElse((error) => {
        logger.warn({
          message:
            'Webhook could not be enqueued to its lane, sending directly instead',
          meta: {
            action: 'createInitialWebhookSender',
            submissionId: submission._id,
            lane: lane.name,
          },
          error,
        })
        return sendDirectly()
      })
  }
