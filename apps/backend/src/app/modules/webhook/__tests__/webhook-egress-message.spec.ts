import { ObjectId } from 'bson'

import {
  MAX_THROTTLE_REQUEUES,
  QUEUE_MESSAGE_EGRESS_VERSION,
  QUEUE_MESSAGE_LIVE_ROW_VERSION,
  QUEUE_MESSAGE_SNAPSHOT_VERSION,
  RETRY_INTERVALS,
} from '../webhook.constants'
import { WebhookQueueMessage } from '../webhook.message'
import { WebhookQueueMessageObject } from '../webhook.types'

describe('WebhookQueueMessage (egress lanes)', () => {
  const MOCK_NOW = 1_765_500_000_000
  const submissionId = new ObjectId().toHexString()
  const formId = new ObjectId().toHexString()

  beforeEach(() => {
    jest.spyOn(Date, 'now').mockReturnValue(MOCK_NOW)
  })
  afterEach(() => {
    jest.restoreAllMocks()
  })

  describe('fromInitialSend', () => {
    it('creates a due v2 message with no previous attempts', () => {
      const message = WebhookQueueMessage.fromInitialSend({
        submissionId,
        formId,
        lane: 'plumber',
      })

      expect(message.message).toEqual({
        _v: QUEUE_MESSAGE_EGRESS_VERSION,
        submissionId,
        formId,
        lane: 'plumber',
        enqueuedAt: MOCK_NOW,
        previousAttempts: [],
        nextAttempt: MOCK_NOW,
      })
      expect(message.isInitialAttempt).toBe(true)
      expect(message.isDue()).toBe(true)
      expect(message.lane).toBe('plumber')
      expect(message.formId).toBe(formId)
      expect(message.enqueuedAt).toBe(MOCK_NOW)
      expect(message.snapshotRef).toBeUndefined()
    })

    it('carries the snapshot reference when given', () => {
      const message = WebhookQueueMessage.fromInitialSend({
        submissionId,
        formId,
        lane: 'plumber',
        snapshotRef: { submissionIndex: 2, contentFormat: 'v4' },
      })
      expect(message.snapshotRef).toEqual({
        submissionIndex: 2,
        contentFormat: 'v4',
      })
    })

    it('round-trips through serialise and deserialise', () => {
      const message = WebhookQueueMessage.fromInitialSend({
        submissionId,
        formId,
        lane: 'plumber',
      })
      const parsed = WebhookQueueMessage.deserialise(message.serialise())
      expect(parsed._unsafeUnwrap().message).toEqual(message.message)
    })
  })

  describe('incrementAttempts on an initial send', () => {
    it('schedules the first retry relative to the initial attempt time', () => {
      const message = WebhookQueueMessage.fromInitialSend({
        submissionId,
        formId,
        lane: 'plumber',
      })
      const retry = message.incrementAttempts()._unsafeUnwrap()

      expect(retry.isInitialAttempt).toBe(false)
      expect(retry.message.previousAttempts).toEqual([MOCK_NOW])
      const first = RETRY_INTERVALS[0]
      expect(retry.nextAttempt).toBeGreaterThanOrEqual(
        MOCK_NOW + (first.base - first.jitter) * 1000,
      )
      expect(retry.nextAttempt).toBeLessThanOrEqual(
        MOCK_NOW + (first.base + first.jitter) * 1000,
      )
      expect(retry.lane).toBe('plumber')
    })
  })

  describe('toLane', () => {
    it('moves a legacy message into a lane keeping its schedule', () => {
      const legacy: WebhookQueueMessageObject = {
        _v: QUEUE_MESSAGE_LIVE_ROW_VERSION,
        submissionId,
        previousAttempts: [MOCK_NOW - 1000],
        nextAttempt: MOCK_NOW + 5000,
      }
      const moved = new WebhookQueueMessage(legacy).toLane('plumber', formId)

      expect(moved.message).toEqual({
        _v: QUEUE_MESSAGE_EGRESS_VERSION,
        submissionId,
        formId,
        lane: 'plumber',
        enqueuedAt: MOCK_NOW,
        previousAttempts: [MOCK_NOW - 1000],
        nextAttempt: MOCK_NOW + 5000,
      })
    })

    it('keeps the snapshot reference of a snapshot message', () => {
      const snapshot: WebhookQueueMessageObject = {
        _v: QUEUE_MESSAGE_SNAPSHOT_VERSION,
        submissionId,
        previousAttempts: [MOCK_NOW],
        nextAttempt: MOCK_NOW,
        snapshotRef: { submissionIndex: 1, contentFormat: 'v1' },
      }
      const moved = new WebhookQueueMessage(snapshot).toLane('gov', formId)
      expect(moved.snapshotRef).toEqual({
        submissionIndex: 1,
        contentFormat: 'v1',
      })
      expect(moved.lane).toBe('gov')
    })
  })

  describe('throttling', () => {
    it('allows a bounded number of throttled re-enqueues', () => {
      let message = WebhookQueueMessage.fromInitialSend({
        submissionId,
        formId,
        lane: 'plumber',
      })
      for (let i = 0; i < MAX_THROTTLE_REQUEUES; i += 1) {
        expect(message.canRequeueThrottled()).toBe(true)
        message = message.incrementThrottled()
      }
      expect(message.throttledCount).toBe(MAX_THROTTLE_REQUEUES)
      expect(message.canRequeueThrottled()).toBe(false)
      expect(message.isInitialAttempt).toBe(true)
    })

    it('never throttle-requeues legacy messages', () => {
      const legacy = new WebhookQueueMessage({
        _v: QUEUE_MESSAGE_LIVE_ROW_VERSION,
        submissionId,
        previousAttempts: [MOCK_NOW],
        nextAttempt: MOCK_NOW,
      })
      expect(legacy.canRequeueThrottled()).toBe(false)
      expect(legacy.throttledCount).toBe(0)
    })
  })
})
