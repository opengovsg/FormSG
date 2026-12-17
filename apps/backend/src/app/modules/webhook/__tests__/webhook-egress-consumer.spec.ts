import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { Message } from '@aws-sdk/client-sqs'
import { ObjectId } from 'bson'
import { WebhookResponse } from 'formsg-shared/types'
import mongoose from 'mongoose'
import { errAsync, okAsync } from 'neverthrow'

import getSubmissionModel from 'src/app/models/submission.server.model'
import { SubmissionWebhookInfo } from 'src/types'

import {
  MAX_THROTTLE_REQUEUES,
  QUEUE_MESSAGE_EGRESS_VERSION,
  QUEUE_MESSAGE_LIVE_ROW_VERSION,
  THROTTLE_DELAY_SECONDS,
} from '../webhook.constants'
import { createWebhookQueueHandler } from '../webhook.consumer'
import { WebhookQueueMessage } from '../webhook.message'
import { WebhookProducer } from '../webhook.producer'
import * as WebhookService from '../webhook.service'
import { WebhookQueueMessageObject } from '../webhook.types'
import { WebhookEgressRouter } from '../webhook-egress.router'
import { WebhookEgressLane } from '../webhook-egress-lanes'

jest.mock('../webhook.service')
const MockWebhookService = jest.mocked(WebhookService)

const SubmissionModel = getSubmissionModel(mongoose)

const SUBMISSION_ID = new ObjectId().toHexString()
const FORM_ID = new ObjectId().toHexString()

const PLUMBER_LANE: WebhookEgressLane = {
  name: 'plumber',
  hosts: ['plumber.gov.sg'],
  rps: 200,
  queueUrl: 'https://sqs/plumber',
}
const DEFAULT_LANE: WebhookEgressLane = {
  name: 'default',
  hosts: ['*'],
  rps: null,
  queueUrl: 'https://sqs/default',
}

const response = (status: number, headers = '{}'): WebhookResponse => ({
  signature: 'sig',
  webhookUrl: 'https://plumber.gov.sg/webhooks/abc',
  response: { status, headers, data: '' },
})

const webhookInfo = (
  overrides: Partial<SubmissionWebhookInfo> = {},
): SubmissionWebhookInfo => ({
  isRetryEnabled: false,
  webhookUrl: 'https://plumber.gov.sg/webhooks/abc',
  webhookView: {
    data: { formId: FORM_ID, submissionId: SUBMISSION_ID },
  } as unknown as SubmissionWebhookInfo['webhookView'],
  ...overrides,
})

const initialMessage = (): WebhookQueueMessageObject => ({
  _v: QUEUE_MESSAGE_EGRESS_VERSION,
  submissionId: SUBMISSION_ID,
  formId: FORM_ID,
  lane: 'plumber',
  enqueuedAt: Date.now(),
  previousAttempts: [],
  nextAttempt: Date.now(),
})

const sqsMessage = (body: WebhookQueueMessageObject): Message => ({
  MessageId: 'mid',
  ReceiptHandle: 'rh',
  Body: JSON.stringify(body),
})

const mockProducer = () =>
  ({
    sendMessage: jest.fn().mockReturnValue(okAsync(true)),
  }) as unknown as jest.Mocked<WebhookProducer>

describe('webhook.consumer (egress lanes)', () => {
  let producer: jest.Mocked<WebhookProducer>
  let acknowledge: jest.Mock
  let router: WebhookEgressRouter
  let producers: Map<string, jest.Mocked<WebhookProducer>>

  beforeAll(async () => await dbHandler.connect())
  afterAll(async () => await dbHandler.closeDatabase())

  beforeEach(() => {
    jest.clearAllMocks()
    jest.restoreAllMocks()
    producer = mockProducer()
    acknowledge = jest.fn().mockResolvedValue(undefined)
    producers = new Map()
    router = new WebhookEgressRouter([PLUMBER_LANE, DEFAULT_LANE], (url) => {
      const created = mockProducer()
      producers.set(url, created)
      return created
    })
    MockWebhookService.saveWebhookRecord.mockReturnValue(okAsync({} as never))
  })

  const handler = (lane = 'plumber') =>
    createWebhookQueueHandler(producer, { lane, router, acknowledge })

  describe('initial attempt with retries off', () => {
    it('deletes the message before sending and sends anyway', async () => {
      jest
        .spyOn(SubmissionModel, 'retrieveWebhookInfoById')
        .mockResolvedValueOnce(webhookInfo({ isRetryEnabled: false }))
      const order: string[] = []
      acknowledge.mockImplementation(async () => {
        order.push('ack')
      })
      MockWebhookService.sendWebhook.mockImplementation(() => {
        order.push('send')
        return okAsync(response(200))
      })

      const result = await handler()(sqsMessage(initialMessage()))

      expect(order).toEqual(['ack', 'send'])
      expect(result).toBeUndefined()
      expect(MockWebhookService.saveWebhookRecord).toHaveBeenCalled()
      expect(producer.sendMessage).not.toHaveBeenCalled()
    })

    it('does not retry a failure and does not reject after the early delete', async () => {
      jest
        .spyOn(SubmissionModel, 'retrieveWebhookInfoById')
        .mockResolvedValueOnce(webhookInfo({ isRetryEnabled: false }))
      MockWebhookService.sendWebhook.mockReturnValueOnce(okAsync(response(500)))

      await expect(handler()(sqsMessage(initialMessage()))).resolves.toBe(
        undefined,
      )
      expect(producer.sendMessage).not.toHaveBeenCalled()
    })

    it('leaves the message in the queue when the early delete fails', async () => {
      jest
        .spyOn(SubmissionModel, 'retrieveWebhookInfoById')
        .mockResolvedValueOnce(webhookInfo({ isRetryEnabled: false }))
      acknowledge.mockRejectedValueOnce(new Error('sqs down'))

      await expect(handler()(sqsMessage(initialMessage()))).toReject()
      expect(MockWebhookService.sendWebhook).not.toHaveBeenCalled()
    })

    it('sends without an early delete when no acknowledger is configured', async () => {
      jest
        .spyOn(SubmissionModel, 'retrieveWebhookInfoById')
        .mockResolvedValueOnce(webhookInfo({ isRetryEnabled: false }))
      MockWebhookService.sendWebhook.mockReturnValueOnce(okAsync(response(200)))
      const message = sqsMessage(initialMessage())

      const result = await createWebhookQueueHandler(producer, {
        lane: 'plumber',
        router,
      })(message)

      expect(result).toBe(message)
      expect(MockWebhookService.sendWebhook).toHaveBeenCalled()
    })
  })

  describe('initial attempt with retries on', () => {
    it('keeps the message until the send succeeds', async () => {
      jest
        .spyOn(SubmissionModel, 'retrieveWebhookInfoById')
        .mockResolvedValueOnce(webhookInfo({ isRetryEnabled: true }))
      MockWebhookService.sendWebhook.mockReturnValueOnce(okAsync(response(200)))
      const message = sqsMessage(initialMessage())

      const result = await handler()(message)

      expect(acknowledge).not.toHaveBeenCalled()
      expect(result).toBe(message)
      expect(producer.sendMessage).not.toHaveBeenCalled()
    })

    it('schedules the first retry in the same lane after a failure', async () => {
      jest
        .spyOn(SubmissionModel, 'retrieveWebhookInfoById')
        .mockResolvedValueOnce(webhookInfo({ isRetryEnabled: true }))
      MockWebhookService.sendWebhook.mockReturnValueOnce(okAsync(response(500)))
      const message = sqsMessage(initialMessage())

      const result = await handler()(message)

      expect(result).toBe(message)
      expect(producer.sendMessage).toHaveBeenCalledTimes(1)
      const requeued = producer.sendMessage.mock
        .calls[0][0] as WebhookQueueMessage
      expect(requeued.lane).toBe('plumber')
      expect(requeued.isInitialAttempt).toBe(false)
      expect(requeued.message.previousAttempts).toHaveLength(1)
    })

    it('re-enqueues a throttled send with a short delay without using a retry', async () => {
      jest
        .spyOn(SubmissionModel, 'retrieveWebhookInfoById')
        .mockResolvedValueOnce(webhookInfo({ isRetryEnabled: true }))
      MockWebhookService.sendWebhook.mockReturnValueOnce(
        okAsync(response(429, JSON.stringify({ 'retry-after': '3' }))),
      )
      const message = sqsMessage(initialMessage())

      const result = await handler()(message)

      expect(result).toBe(message)
      expect(producer.sendMessage).toHaveBeenCalledTimes(1)
      const [requeued, , options] = producer.sendMessage.mock.calls[0] as [
        WebhookQueueMessage,
        unknown,
        { delaySeconds: number },
      ]
      expect(requeued.isInitialAttempt).toBe(true)
      expect(requeued.throttledCount).toBe(1)
      expect(options).toEqual({ delaySeconds: 3 })
    })

    it('uses the default throttle delay when Retry-After is absent', async () => {
      jest
        .spyOn(SubmissionModel, 'retrieveWebhookInfoById')
        .mockResolvedValueOnce(webhookInfo({ isRetryEnabled: true }))
      MockWebhookService.sendWebhook.mockReturnValueOnce(okAsync(response(429)))

      await handler()(sqsMessage(initialMessage()))

      expect(producer.sendMessage.mock.calls[0][2]).toEqual({
        delaySeconds: THROTTLE_DELAY_SECONDS,
      })
    })

    it('falls back to the retry schedule once the throttle budget is spent', async () => {
      jest
        .spyOn(SubmissionModel, 'retrieveWebhookInfoById')
        .mockResolvedValueOnce(webhookInfo({ isRetryEnabled: true }))
      MockWebhookService.sendWebhook.mockReturnValueOnce(okAsync(response(429)))

      await handler()(
        sqsMessage({
          ...initialMessage(),
          throttledCount: MAX_THROTTLE_REQUEUES,
        }),
      )

      const requeued = producer.sendMessage.mock
        .calls[0][0] as WebhookQueueMessage
      expect(requeued.isInitialAttempt).toBe(false)
      expect(producer.sendMessage.mock.calls[0][2]).toBeUndefined()
    })

    it('acknowledges when the form no longer has a webhook URL', async () => {
      jest
        .spyOn(SubmissionModel, 'retrieveWebhookInfoById')
        .mockResolvedValueOnce(webhookInfo({ webhookUrl: '' }))
      const message = sqsMessage(initialMessage())

      await expect(handler()(message)).resolves.toBe(message)
      expect(MockWebhookService.sendWebhook).not.toHaveBeenCalled()
    })
  })

  describe('forwarding between lanes', () => {
    it('forwards to the lane the current URL resolves to', async () => {
      jest
        .spyOn(SubmissionModel, 'retrieveWebhookInfoById')
        .mockResolvedValueOnce(
          webhookInfo({
            webhookUrl: 'https://agency.gov.sg/hook',
            isRetryEnabled: true,
          }),
        )
      const message = sqsMessage(initialMessage())

      const result = await handler('plumber')(message)

      expect(result).toBe(message)
      expect(MockWebhookService.sendWebhook).not.toHaveBeenCalled()
      const target = producers.get(DEFAULT_LANE.queueUrl)
      expect(target?.sendMessage).toHaveBeenCalledTimes(1)
      const forwarded = target?.sendMessage.mock
        .calls[0][0] as WebhookQueueMessage
      expect(forwarded.lane).toBe('default')
      expect(forwarded.formId).toBe(FORM_ID)
    })

    it('forwards legacy retry messages from the legacy queue into their lane', async () => {
      jest
        .spyOn(SubmissionModel, 'retrieveWebhookInfoById')
        .mockResolvedValueOnce(webhookInfo({ isRetryEnabled: true }))
      const legacy: WebhookQueueMessageObject = {
        _v: QUEUE_MESSAGE_LIVE_ROW_VERSION,
        submissionId: SUBMISSION_ID,
        previousAttempts: [Date.now() - 1000],
        nextAttempt: Date.now(),
      }
      const message = sqsMessage(legacy)

      const result = await handler('legacy')(message)

      expect(result).toBe(message)
      const target = producers.get(PLUMBER_LANE.queueUrl)
      expect(target?.sendMessage).toHaveBeenCalledTimes(1)
      const forwarded = target?.sendMessage.mock
        .calls[0][0] as WebhookQueueMessage
      expect(forwarded.lane).toBe('plumber')
      expect(forwarded.message.previousAttempts).toEqual(
        legacy.previousAttempts,
      )
      expect(MockWebhookService.sendWebhook).not.toHaveBeenCalled()
    })

    it('rejects so the message is redelivered when forwarding fails', async () => {
      jest
        .spyOn(SubmissionModel, 'retrieveWebhookInfoById')
        .mockResolvedValueOnce(webhookInfo({ isRetryEnabled: true }))
      router = new WebhookEgressRouter(
        [PLUMBER_LANE],
        () =>
          ({
            sendMessage: jest.fn().mockReturnValue(errAsync(new Error('nope'))),
          }) as unknown as WebhookProducer,
      )

      await expect(handler('legacy')(sqsMessage(initialMessage()))).toReject()
    })

    it('does not forward when the URL resolves to the current lane', async () => {
      jest
        .spyOn(SubmissionModel, 'retrieveWebhookInfoById')
        .mockResolvedValueOnce(webhookInfo({ isRetryEnabled: true }))
      MockWebhookService.sendWebhook.mockReturnValueOnce(okAsync(response(200)))

      await handler('plumber')(sqsMessage(initialMessage()))

      expect(producers.size).toBe(0)
      expect(MockWebhookService.sendWebhook).toHaveBeenCalled()
    })
  })
})
