import { webhooksAndVerifiedContentConfig } from '../../config/features/webhook-verified-content.config'
import { createLoggerWithLabel } from '../../config/logger'

import { startWebhookConsumer } from './webhook.consumer'
import { WebhookProducer } from './webhook.producer'
import * as WebhookService from './webhook.service'
import { WebhookEgressRouter } from './webhook-egress.router'
import { parseWebhookEgressLanes } from './webhook-egress-lanes'

const logger = createLoggerWithLabel(module)

interface IWebhookFactory {
  sendInitialWebhook: ReturnType<
    typeof WebhookService.createInitialWebhookSender
  >
  isLaneRouted: (webhookUrl: string) => boolean
}

export const createWebhookFactory = (
  webhookQueueUrl: string,
  webhookEgressLanes: string,
): IWebhookFactory => {
  const lanes = parseWebhookEgressLanes(webhookEgressLanes).match(
    (lanes) => lanes,
    (error) => {
      logger.error({
        message:
          'WEBHOOK_EGRESS_LANES is invalid, webhooks will be sent directly',
        meta: { action: 'createWebhookFactory' },
        error,
      })
      return []
    },
  )
  const router = lanes.length > 0 ? new WebhookEgressRouter(lanes) : undefined

  let producer: WebhookProducer | undefined
  if (webhookQueueUrl) {
    producer = new WebhookProducer(webhookQueueUrl)
    if (!router) startWebhookConsumer(webhookQueueUrl, producer)
  }
  return {
    sendInitialWebhook: WebhookService.createInitialWebhookSender(
      producer,
      router,
    ),
    isLaneRouted: (webhookUrl) => router?.resolveLane(webhookUrl) !== undefined,
  }
}

export const WebhookFactory = createWebhookFactory(
  webhooksAndVerifiedContentConfig.webhookQueueUrl,
  webhooksAndVerifiedContentConfig.webhookEgressLanes,
)
