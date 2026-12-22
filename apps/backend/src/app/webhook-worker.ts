import './loaders/datadog-tracer'

import { GetParameterCommand, SSMClient } from '@aws-sdk/client-ssm'
import mongoose from 'mongoose'

import config from './config/config'
import { webhooksAndVerifiedContentConfig } from './config/features/webhook-verified-content.config'
import { createLoggerWithLabel } from './config/logger'
import mongooseLoader from './loaders/mongoose'
import { LEGACY_LANE_NAME } from './modules/webhook/webhook.constants'
import {
  createMessageAcknowledger,
  createWebhookQueueHandler,
} from './modules/webhook/webhook.consumer'
import { LaneRunner } from './modules/webhook/webhook.lane-runner'
import { WebhookEgressRouter } from './modules/webhook/webhook-egress.router'
import {
  parseWebhookEgressLanes,
  WebhookEgressLane,
} from './modules/webhook/webhook-egress-lanes'

const logger = createLoggerWithLabel(module)

const LANES_REFRESH_MS = 60_000

const loadLanes = (document: string): WebhookEgressLane[] =>
  parseWebhookEgressLanes(document).match(
    (lanes) => lanes,
    (error) => {
      throw error
    },
  )

const legacyLane = (queueUrl: string): WebhookEgressLane => ({
  name: LEGACY_LANE_NAME,
  hosts: [],
  rps: null,
  queueUrl,
})

const createRunner = (
  lane: WebhookEgressLane,
  router: WebhookEgressRouter,
): LaneRunner =>
  new LaneRunner(
    lane,
    createWebhookQueueHandler(router.producerFor(lane), {
      lane: lane.name,
      router,
      acknowledge: createMessageAcknowledger(lane.queueUrl),
    }),
  )

const startLanesRefresh = (
  parameterName: string,
  runners: Map<string, LaneRunner>,
): NodeJS.Timeout => {
  const ssm = new SSMClient({ region: config.aws.region })
  const refresh = async () => {
    try {
      const { Parameter } = await ssm.send(
        new GetParameterCommand({ Name: parameterName }),
      )
      if (!Parameter?.Value) return
      const lanes = loadLanes(Parameter.Value)
      lanes.forEach((lane) => runners.get(lane.name)?.apply(lane))
    } catch (error) {
      logger.error({
        message: 'Failed to refresh webhook egress lanes from SSM',
        meta: { action: 'startLanesRefresh', parameterName },
        error,
      })
    }
  }
  const timer = setInterval(() => void refresh(), LANES_REFRESH_MS)
  timer.unref()
  return timer
}

const initWorker = async () => {
  const lanes = loadLanes(webhooksAndVerifiedContentConfig.webhookEgressLanes)
  const legacyQueueUrl = webhooksAndVerifiedContentConfig.webhookQueueUrl
  if (lanes.length === 0 && !legacyQueueUrl) {
    throw new Error(
      'Webhook worker has nothing to drain: set WEBHOOK_EGRESS_LANES or WEBHOOK_SQS_URL',
    )
  }

  await mongooseLoader()
  await config.configureAws()

  const router = new WebhookEgressRouter(lanes)
  const runners = new Map<string, LaneRunner>()
  for (const lane of lanes) {
    runners.set(lane.name, createRunner(lane, router))
  }
  if (legacyQueueUrl && !runners.has(LEGACY_LANE_NAME)) {
    runners.set(
      LEGACY_LANE_NAME,
      createRunner(legacyLane(legacyQueueUrl), router),
    )
  }
  runners.forEach((runner) => runner.start())

  const parameterName =
    webhooksAndVerifiedContentConfig.webhookEgressLanesSsmParameter
  const refreshTimer = parameterName
    ? startLanesRefresh(parameterName, runners)
    : undefined

  logger.info({
    message: `[${config.nodeEnv}] Webhook worker started`,
    meta: {
      action: 'initWorker',
      lanes: [...runners.keys()],
      refreshesFrom: parameterName || null,
    },
  })

  const shutdown = async (signal: string) => {
    logger.info({
      message: 'Webhook worker shutting down',
      meta: { action: 'shutdown', signal },
    })
    if (refreshTimer) clearInterval(refreshTimer)
    await Promise.all([...runners.values()].map((runner) => runner.stop()))
    await mongoose.disconnect()
    process.exit(0)
  }
  process.once('SIGTERM', () => void shutdown('SIGTERM'))
  process.once('SIGINT', () => void shutdown('SIGINT'))
}

initWorker().catch((error) => {
  logger.error({
    message: 'Webhook worker failed to start',
    meta: { action: 'initWorker' },
    error,
  })
  process.exit(1)
})
