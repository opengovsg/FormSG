import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import axios, { AxiosResponse } from 'axios'
import { ObjectId } from 'bson'
import mongoose from 'mongoose'
import { errAsync, okAsync } from 'neverthrow'

import formsgSdk from 'src/app/config/formsg-sdk'
import getSubmissionModel, {
  getEncryptSubmissionModel,
} from 'src/app/models/submission.server.model'
import * as WebhookValidationModule from 'src/app/modules/webhook/webhook.validation'
import { IEncryptedSubmissionSchema, WebhookView } from 'src/types'

import { QUEUE_MESSAGE_EGRESS_VERSION } from '../webhook.constants'
import { WebhookPushToQueueError } from '../webhook.errors'
import { WebhookQueueMessage } from '../webhook.message'
import { WebhookProducer } from '../webhook.producer'
import * as WebhookService from '../webhook.service'
import { WebhookEgressRouter } from '../webhook-egress.router'
import { WebhookEgressLane } from '../webhook-egress-lanes'

jest.mock('axios')
const MockAxios = jest.mocked(axios)

jest.mock('src/app/modules/webhook/webhook.validation')
const MockWebhookValidationModule = jest.mocked(WebhookValidationModule)

jest.mock('src/app/config/formsg-sdk')
const MockFormSgSdk = jest.mocked(formsgSdk)

const EncryptSubmissionModel = getEncryptSubmissionModel(mongoose)
const SubmissionModel = getSubmissionModel(mongoose)

const PLUMBER_URL = 'https://plumber.gov.sg/webhooks/abc'
const OTHER_URL = 'https://agency.example.com/hook'

const PLUMBER_LANE: WebhookEgressLane = {
  name: 'plumber',
  hosts: ['plumber.gov.sg'],
  rps: 200,
  queueUrl: 'https://sqs/plumber',
}

const SUCCESS: AxiosResponse = {
  data: {},
  status: 200,
  statusText: 'ok',
  headers: {},
  config: {},
}

describe('createInitialWebhookSender (egress lanes)', () => {
  const formId = new ObjectId()
  const submissionId = new ObjectId()
  let submission: IEncryptedSubmissionSchema
  let laneProducer: jest.Mocked<WebhookProducer>
  let router: WebhookEgressRouter

  beforeAll(async () => await dbHandler.connect())
  afterAll(async () => await dbHandler.closeDatabase())

  beforeEach(() => {
    jest.restoreAllMocks()
    jest.clearAllMocks()
    MockFormSgSdk.webhooks.generateSignature.mockReturnValue('sig')
    MockFormSgSdk.webhooks.constructHeader.mockReturnValue('header')
    MockWebhookValidationModule.validateWebhookUrl.mockResolvedValue()
    MockAxios.post.mockResolvedValue(SUCCESS)

    submission = new EncryptSubmissionModel({
      _id: submissionId,
      form: formId,
    })
    jest.spyOn(submission, 'getWebhookView').mockResolvedValue({
      data: { formId: String(formId), submissionId: String(submissionId) },
    } as unknown as WebhookView)
    jest
      .spyOn(SubmissionModel, 'addWebhookResponse')
      .mockResolvedValue(submission)

    laneProducer = {
      sendMessage: jest.fn().mockReturnValue(okAsync(true)),
    } as unknown as jest.Mocked<WebhookProducer>
    router = new WebhookEgressRouter([PLUMBER_LANE], () => laneProducer)
  })

  it('enqueues an initial-send message instead of posting when the host matches a lane', async () => {
    const result = await WebhookService.createInitialWebhookSender(
      undefined,
      router,
    )(submission, PLUMBER_URL, /* isRetryEnabled= */ false)

    expect(result._unsafeUnwrap()).toBe(true)
    expect(MockAxios.post).not.toHaveBeenCalled()
    expect(laneProducer.sendMessage).toHaveBeenCalledTimes(1)
    const message = laneProducer.sendMessage.mock
      .calls[0][0] as WebhookQueueMessage
    expect(message.message).toMatchObject({
      _v: QUEUE_MESSAGE_EGRESS_VERSION,
      submissionId: String(submissionId),
      formId: String(formId),
      lane: 'plumber',
      previousAttempts: [],
    })
  })

  it('carries the snapshot reference into the queued message', async () => {
    await WebhookService.createInitialWebhookSender(undefined, router)(
      submission,
      PLUMBER_URL,
      true,
      undefined,
      { submissionIndex: 3, contentFormat: 'v4' },
    )

    const message = laneProducer.sendMessage.mock
      .calls[0][0] as WebhookQueueMessage
    expect(message.snapshotRef).toEqual({
      submissionIndex: 3,
      contentFormat: 'v4',
    })
  })

  it('sends directly when the host matches no lane', async () => {
    const result = await WebhookService.createInitialWebhookSender(
      undefined,
      router,
    )(submission, OTHER_URL, false)

    expect(result._unsafeUnwrap()).toBe(true)
    expect(laneProducer.sendMessage).not.toHaveBeenCalled()
    expect(MockAxios.post).toHaveBeenCalledTimes(1)
  })

  it('sends directly when no router is configured', async () => {
    const result = await WebhookService.createInitialWebhookSender()(
      submission,
      PLUMBER_URL,
      false,
    )

    expect(result._unsafeUnwrap()).toBe(true)
    expect(MockAxios.post).toHaveBeenCalledTimes(1)
  })

  it('falls back to a direct send when the lane enqueue fails', async () => {
    laneProducer.sendMessage.mockReturnValue(
      errAsync(new WebhookPushToQueueError()),
    )

    const result = await WebhookService.createInitialWebhookSender(
      undefined,
      router,
    )(submission, PLUMBER_URL, false)

    expect(result._unsafeUnwrap()).toBe(true)
    expect(laneProducer.sendMessage).toHaveBeenCalledTimes(1)
    expect(MockAxios.post).toHaveBeenCalledTimes(1)
  })
})
