import { Message, SQSClient } from '@aws-sdk/client-sqs'
import { Consumer } from 'sqs-consumer'

import config from '../../config/config'
import { createLoggerWithLabel } from '../../config/logger'

import { defaultMaxConcurrent, WebhookEgressLane } from './webhook-egress-lanes'

const logger = createLoggerWithLabel(module)

export type PacerSettings = {
  minTimeMs: number
  maxConcurrent: number
}

export const pacerSettingsFor = (lane: WebhookEgressLane): PacerSettings => ({
  minTimeMs: lane.rps ? 1000 / lane.rps : 0,
  maxConcurrent: defaultMaxConcurrent(lane),
})

export const pollerCountFor = (lane: WebhookEgressLane): number =>
  lane.rps === null ? 4 : Math.min(8, Math.ceil(lane.rps / 100) + 1)

type Job = () => void

export class LanePacer {
  private settings: PacerSettings
  private running = 0
  private lastStartAt = -Infinity
  private readonly waiting: Job[] = []
  private timer: NodeJS.Timeout | undefined
  private idleResolvers: (() => void)[] = []

  constructor(settings: PacerSettings) {
    this.settings = settings
  }

  update(settings: PacerSettings): void {
    this.settings = settings
    this.pump()
  }

  get queued(): number {
    return this.waiting.length
  }

  get inFlight(): number {
    return this.running
  }

  schedule<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.waiting.push(() => {
        this.running += 1
        fn()
          .then(resolve, reject)
          .finally(() => {
            this.running -= 1
            this.pump()
          })
      })
      this.pump()
    })
  }

  drain(): Promise<void> {
    if (this.running === 0 && this.waiting.length === 0) {
      return Promise.resolve()
    }
    return new Promise((resolve) => this.idleResolvers.push(resolve))
  }

  private pump(): void {
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = undefined
    }
    while (
      this.waiting.length > 0 &&
      this.running < this.settings.maxConcurrent
    ) {
      const now = Date.now()
      const wait = this.lastStartAt + this.settings.minTimeMs - now
      if (wait > 0) {
        this.timer = setTimeout(() => this.pump(), wait)
        this.timer.unref()
        return
      }
      this.lastStartAt = now
      const job = this.waiting.shift()
      job?.()
    }
    if (this.running === 0 && this.waiting.length === 0) {
      const resolvers = this.idleResolvers
      this.idleResolvers = []
      resolvers.forEach((resolve) => resolve())
    }
  }
}

export type LaneMessageHandler = (
  message: Message,
) => Promise<Message | undefined>

export class LaneRunner {
  private lane: WebhookEgressLane
  private readonly pacer: LanePacer
  private consumers: Consumer[] = []
  private readonly sqs: SQSClient

  constructor(
    lane: WebhookEgressLane,
    private readonly handler: LaneMessageHandler,
    sqs?: SQSClient,
  ) {
    this.lane = lane
    this.pacer = new LanePacer(pacerSettingsFor(lane))
    this.sqs = sqs ?? new SQSClient({ region: config.aws.region })
  }

  get name(): string {
    return this.lane.name
  }

  start(): void {
    if (this.lane.rps === 0) {
      logger.warn({
        message: 'Lane is paused, not polling',
        meta: { action: 'LaneRunner.start', lane: this.lane.name },
      })
      return
    }
    if (this.consumers.length > 0) return
    const count = pollerCountFor(this.lane)
    for (let i = 0; i < count; i += 1) {
      const consumer = Consumer.create({
        queueUrl: this.lane.queueUrl,
        sqs: this.sqs,
        batchSize: 10,
        waitTimeSeconds: 20,
        visibilityTimeout: 120,
        heartbeatInterval: 30,
        handleMessageTimeout: 60_000,
        handleMessageBatch: (messages) => this.handleBatch(messages),
      })
      consumer.on('error', (error, message) => {
        logger.error({
          message:
            'Lane consumer encountered error while interacting with queue',
          meta: { action: 'LaneRunner', lane: this.lane.name, message },
          error,
        })
      })
      consumer.on('processing_error', (error, message) => {
        logger.error({
          message: 'Lane consumer failed to process a message',
          meta: { action: 'LaneRunner', lane: this.lane.name, message },
          error,
        })
      })
      consumer.on('timeout_error', (error, message) => {
        logger.error({
          message: 'Lane consumer timed out processing a message',
          meta: { action: 'LaneRunner', lane: this.lane.name, message },
          error,
        })
      })
      consumer.start()
      this.consumers.push(consumer)
    }
    logger.info({
      message: 'Lane runner started',
      meta: {
        action: 'LaneRunner.start',
        lane: this.lane.name,
        pollers: count,
        rps: this.lane.rps,
        maxConcurrent: defaultMaxConcurrent(this.lane),
      },
    })
  }

  apply(lane: WebhookEgressLane): void {
    const previous = this.lane
    this.lane = lane
    this.pacer.update(pacerSettingsFor(lane))
    if (lane.rps === 0) {
      this.stopPolling()
    } else if (previous.rps === 0 || this.consumers.length === 0) {
      this.start()
    }
    if (
      previous.rps !== lane.rps ||
      previous.maxConcurrent !== lane.maxConcurrent
    ) {
      logger.info({
        message: 'Lane settings applied',
        meta: {
          action: 'LaneRunner.apply',
          lane: lane.name,
          rps: lane.rps,
          maxConcurrent: defaultMaxConcurrent(lane),
        },
      })
    }
  }

  async stop(): Promise<void> {
    this.stopPolling()
    await this.pacer.drain()
  }

  private stopPolling(): void {
    this.consumers.forEach((consumer) => consumer.stop())
    this.consumers = []
  }

  private async handleBatch(messages: Message[]): Promise<Message[]> {
    const results = await Promise.all(
      messages.map((message) =>
        this.pacer.schedule(() => this.handler(message).catch(() => undefined)),
      ),
    )
    return results.filter((message): message is Message => !!message)
  }
}
