import { DeleteMessageCommand, Message, SQSClient } from '@aws-sdk/client-sqs'
import mongoose from 'mongoose'
import { errAsync, okAsync, ResultAsync } from 'neverthrow'
import { Consumer } from 'sqs-consumer'

import { SubmissionWebhookInfo, WebhookView } from '../../../types'
import config from '../../config/config'
import { createLoggerWithLabel, CustomLoggerParams } from '../../config/logger'
import getSubmissionModel from '../../models/submission.server.model'
import { transformMongoError } from '../../utils/handle-mongo-error'
import { PossibleDatabaseError } from '../core/core.errors'
import {
  SnapshotDataIntegrityError,
  SnapshotFormatNotRecordedError,
  SnapshotSupersededError,
} from '../submission/multirespondent-submission/webhook/submission-snapshot.errors'
import {
  resolveSnapshotWebhookView,
  SnapshotViewError,
} from '../submission/multirespondent-submission/webhook/webhook-retry-view'
import { SubmissionNotFoundError } from '../submission/submission.errors'

import {
  WebhookNoMoreRetriesError,
  WebhookRetriesNotEnabledError,
} from './webhook.errors'
import { WebhookQueueMessage } from './webhook.message'
import { WebhookProducer } from './webhook.producer'
import * as WebhookService from './webhook.service'
import { webhookStatsdClient } from './webhook.statsd-client'
import { getThrottleDelaySeconds, isSuccessfulResponse } from './webhook.utils'
import { WebhookEgressRouter } from './webhook-egress.router'

const logger = createLoggerWithLabel(module)
const Submission = getSubmissionModel(mongoose)

export type MessageAcknowledger = (message: Message) => Promise<void>

export type WebhookQueueHandlerOptions = {
  lane?: string
  router?: WebhookEgressRouter
  acknowledge?: MessageAcknowledger
}

export const createMessageAcknowledger = (
  queueUrl: string,
  sqs: SQSClient = new SQSClient({ region: config.aws.region }),
): MessageAcknowledger => {
  return async (message) => {
    await sqs.send(
      new DeleteMessageCommand({
        QueueUrl: queueUrl,
        ReceiptHandle: message.ReceiptHandle,
      }),
    )
  }
}

/**
 * Starts polling a queue for webhook messages.
 * @param queueUrl URL of queue from which to consume messages
 * @param producer Producer which can be used to enqueue messages
 */
export const startWebhookConsumer = (
  queueUrl: string,
  producer: WebhookProducer,
): void => {
  const app = Consumer.create({
    queueUrl,
    region: config.aws.region,
    handleMessage: createWebhookQueueHandler(producer),
  })

  app.on('error', (error, message) => {
    logger.error({
      message:
        'Webhook consumer encountered error while interacting with queue',
      meta: {
        action: 'startWebhookConsumer',
        message,
      },
      error,
    })
  })

  app.start()

  logger.info({
    message: 'Webhook consumer started',
    meta: {
      action: 'startWebhookConsumer',
    },
  })
}

class WebhookForwardedToLane {
  constructor(readonly lane: string) {}
}

/**
 * Creates a handler to consume messages from webhook queue.
 * This handler does the following:
 * 1) Parses the message
 * 2) If the webhook is not due, requeues the message
 * 3) If the webhook belongs to another lane, forwards it there
 * 4) If the webhook is due, attempts the webhook
 * 5) Records the webhook attempt in the database
 * 6) If the webhook failed again, requeues the message
 *
 * Exported for testing.
 * @param producer Producer which can write messages to this handler's queue
 * @param options Lane this handler drains, router for forwarding, and an
 * acknowledger used to delete a message before sending it when the form has
 * retries off
 * @returns Handler for consumption of queue messages
 */
export const createWebhookQueueHandler =
  (producer: WebhookProducer, options: WebhookQueueHandlerOptions = {}) =>
  async (sqsMessage: Message): Promise<Message | undefined> => {
    const { Body, MessageId } = sqsMessage
    let logMeta: CustomLoggerParams['meta'] = {
      action: 'createWebhookQueueHandler',
      MessageId,
      lane: options.lane,
    }
    logger.info({
      message: 'Consumed message from webhook queue',
      meta: logMeta,
    })
    if (!Body) {
      logger.error({
        message: 'Webhook queue message contained undefined body',
        meta: logMeta,
      })
      // Malformed message will be retried until redrive policy is exceeded,
      // upon which it will be moved to dead-letter queue
      return Promise.reject()
    }

    // Parse message
    const webhookMessageResult = WebhookQueueMessage.deserialise(Body)
    if (webhookMessageResult.isErr()) {
      logger.error({
        message: 'Webhook queue message could not be parsed',
        meta: logMeta,
        error: webhookMessageResult.error,
      })
      return Promise.reject()
    }
    const webhookMessage = webhookMessageResult.value
    logMeta = {
      ...logMeta,
      webhookMessage: webhookMessage.prettify(),
    }

    // If not due, requeue
    if (!webhookMessage.isDue()) {
      logger.info({
        message: 'Webhook not due yet, requeueing',
        meta: logMeta,
      })
      const requeueResult = await producer.sendMessage(webhookMessage)
      if (requeueResult.isErr()) {
        logger.error({
          message: 'Webhook queue message could not be requeued',
          meta: logMeta,
          error: requeueResult.error,
        })
        // Reject so message is moved to DLQ
        return Promise.reject()
      }
      // Delete existing message from queue
      return sqsMessage
    }

    let acknowledgedBeforeSend = false

    // If due, send webhook
    // First, retrieve webhook view and URL from database
    const retryResult = await retrieveWebhookInfo(
      webhookMessage.submissionId,
    ).andThen((webhookInfo) => {
      const { webhookUrl, isRetryEnabled } = webhookInfo
      const formId = String(webhookInfo.webhookView.data.formId)
      logMeta = {
        ...logMeta,
        formId,
        pendingSubmissionId: webhookInfo.pendingSubmissionId,
      }

      if (options.router && webhookUrl) {
        const targetLane = options.router.resolveLane(webhookUrl)
        if (targetLane && targetLane.name !== options.lane) {
          return options.router
            .producerFor(targetLane)
            .sendMessage(webhookMessage.toLane(targetLane.name, formId))
            .map(() => new WebhookForwardedToLane(targetLane.name))
        }
      }

      if (webhookMessage.isInitialAttempt) {
        if (!webhookUrl) {
          return errAsync(
            new WebhookRetriesNotEnabledError(webhookUrl, isRetryEnabled),
          )
        }
      } else if (!webhookUrl || !isRetryEnabled) {
        // Webhook URL was deleted or retries disabled
        return errAsync(
          new WebhookRetriesNotEnabledError(webhookUrl, isRetryEnabled),
        )
      }

      const acknowledgeIfRetriesOff =
        webhookMessage.isInitialAttempt &&
        !isRetryEnabled &&
        options.acknowledge
          ? ResultAsync.fromPromise(
              options.acknowledge(sqsMessage),
              (error) => error,
            ).map(() => {
              acknowledgedBeforeSend = true
            })
          : okAsync(undefined)

      // Attempt webhook
      return acknowledgeIfRetriesOff
        .andThen(() => resolveWebhookView(webhookMessage, webhookInfo))
        .andThen((webhookView) =>
          WebhookService.sendWebhook(
            webhookView,
            webhookUrl,
            webhookMessage.snapshotRef?.contentFormat,
          ),
        )
        .andThen((webhookResponse) => {
          recordEgressMetrics(webhookMessage, webhookResponse, options.lane)

          return WebhookService.saveWebhookRecord(
            webhookMessage.submissionId,
            webhookResponse,
          )
            .orElse(() => okAsync(undefined))
            .andThen(() => {
              // Webhook was successful, no further action required
              if (isSuccessfulResponse(webhookResponse)) return okAsync(true)
              if (!isRetryEnabled) return okAsync(true)

              const throttleDelaySeconds =
                getThrottleDelaySeconds(webhookResponse)
              if (
                throttleDelaySeconds !== undefined &&
                webhookMessage.canRequeueThrottled()
              ) {
                webhookStatsdClient.increment('egress.throttled', 1, 1, {
                  lane: options.lane ?? 'none',
                })
                return producer.sendMessage(
                  webhookMessage.incrementThrottled(),
                  undefined,
                  { delaySeconds: throttleDelaySeconds },
                )
              }

              // Requeue webhook for subsequent retry
              return webhookMessage
                .incrementAttempts()
                .asyncAndThen((newMessage) => producer.sendMessage(newMessage))
            })
        })
    })

    const acknowledged = acknowledgedBeforeSend ? undefined : sqsMessage

    if (retryResult.isOk()) {
      if (retryResult.value instanceof WebhookForwardedToLane) {
        webhookStatsdClient.increment('egress.forwarded', 1, 1, {
          from: options.lane ?? 'none',
          to: retryResult.value.lane,
        })
        logger.info({
          message: 'Webhook forwarded to another lane',
          meta: { ...logMeta, targetLane: retryResult.value.lane },
        })
      }
      return acknowledged
    }
    // Error cases
    // Special handling for max retries exceeded - log a separate message
    // and resolve Promise so that message is removed from queue
    if (retryResult.error instanceof WebhookNoMoreRetriesError) {
      logger.error({
        message: 'Maximum retries exceeded for webhook',
        meta: {
          ...logMeta,
          webhookMessage: webhookMessage.getRetriesFailedState(),
        },
      })
      return acknowledged
    }
    // Special handling for retries not enabled - this should not be moved
    // to DLQ as admin has disabled webhooks and/or webhook retries on purpose
    if (retryResult.error instanceof WebhookRetriesNotEnabledError) {
      logger.warn({
        message: 'Webhook URL removed or retries no longer enabled on form',
        meta: logMeta,
      })
      return acknowledged
    }
    if (retryResult.error instanceof SnapshotSupersededError) {
      logger.warn({
        message:
          'Webhook retry dropped: its step submission was sent back and replaced',
        meta: logMeta,
      })
      return acknowledged
    }
    // Special handling for unrecoverable snapshot replay failures.
    if (
      retryResult.error instanceof SnapshotDataIntegrityError ||
      retryResult.error instanceof SnapshotFormatNotRecordedError
    ) {
      logger.error({
        message:
          'Webhook retry could not replay the snapshotted step submission due to data integrity issues',
        meta: logMeta,
        error: retryResult.error,
      })
      return acknowledged
    }
    logger.error({
      message: 'Error while attempting to send webhook from queue',
      meta: logMeta,
      error: retryResult.error,
    })
    if (acknowledgedBeforeSend) return undefined
    // Reject so retry can be moved to dead-letter queue
    // if redrive policy is exceeded
    return Promise.reject()
  }

const recordEgressMetrics = (
  webhookMessage: WebhookQueueMessage,
  webhookResponse: { response: { status: number } },
  lane?: string,
): void => {
  if (!lane) return
  webhookStatsdClient.increment('egress.sent', 1, 1, {
    lane,
    responseCode: `${webhookResponse.response.status || null}`,
    attempt: webhookMessage.isInitialAttempt ? 'initial' : 'retry',
  })
  const enqueuedAt = webhookMessage.enqueuedAt
  if (webhookMessage.isInitialAttempt && enqueuedAt !== undefined) {
    webhookStatsdClient.timing(
      'egress.queue_wait_ms',
      Date.now() - enqueuedAt,
      1,
      {
        lane,
      },
    )
  }
}

/**
 * Decides what an webhook retry attempt payload includes,
 * based on whether a snapshotRef exists.
 */
const resolveWebhookView = (
  webhookMessage: WebhookQueueMessage,
  webhookInfo: SubmissionWebhookInfo,
): ResultAsync<WebhookView, SnapshotViewError> => {
  const snapshotRef = webhookMessage.snapshotRef
  if (snapshotRef === undefined) {
    return okAsync(webhookInfo.webhookView)
  }

  return resolveSnapshotWebhookView({
    liveView: webhookInfo.webhookView,
    submissionId: webhookMessage.submissionId,
    pendingSubmissionId: webhookInfo.pendingSubmissionId,
    snapshotRef,
    submittedStepSnapshotTokens: webhookInfo.submittedStepSnapshotTokens,
  })
}

/**
 * Retrieves all relevant information to send webhook for a given submission.
 * @param submissionId
 * @returns ok(webhook information) if database retrieval succeeds
 * @returns err if submission ID does not exist or database retrieval errors
 */
const retrieveWebhookInfo = (
  submissionId: string,
): ResultAsync<
  SubmissionWebhookInfo,
  SubmissionNotFoundError | PossibleDatabaseError
> => {
  return ResultAsync.fromPromise(
    Submission.retrieveWebhookInfoById(submissionId),
    (error) => {
      logger.error({
        message: 'Error while retrieving webhook info for submission',
        meta: {
          action: 'retrieveWebhookInfo',
          submissionId,
        },
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((submissionInfo) => {
    if (!submissionInfo) return errAsync(new SubmissionNotFoundError())
    return okAsync(submissionInfo)
  })
}
