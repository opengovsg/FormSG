import { setupApp } from '__tests__/integration/helpers/express-setup'
import { generateDefaultField } from '__tests__/unit/backend/helpers/generate-form-data'
import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import axios, { AxiosError } from 'axios'
import { ObjectId } from 'bson'
import { MULTIRESPONDENT_FORM_SUBMISSION_VERSION } from 'formsg-shared/constants'
import { CountryRegion } from 'formsg-shared/constants/countryRegion'
import {
  BasicField,
  FormStatus,
  LogicConditionState,
  LogicIfValue,
  LogicType,
  WorkflowType,
} from 'formsg-shared/types'
import mongoose from 'mongoose'
import nodemailer from 'nodemailer'
import session from 'supertest-session'

import { aws } from 'src/app/config/config'
import { webhooksAndVerifiedContentConfig } from 'src/app/config/features/webhook-verified-content.config'
import getTablesConnectionModel from 'src/app/models/tables_connection.server.model'
import getTablesDeliveryModel from 'src/app/models/tables_delivery.server.model'
import { PublicFormsRouter } from 'src/app/routes/api/v3/forms/public-forms.routes'
import { FormFieldSchema } from 'src/types'

import { createTablesSignatureHeader } from '../tables.signature'

import responseExample from './examples/response.json'
import step1Example from './examples/step-1.json'
import step2Example from './examples/step-2.json'
import {
  answerDisconnected,
  captureLogs,
  setTablesUrl,
  startFakeTables,
  waitUntil,
  withFlag,
} from './tables.helpers'

jest.mock('../tables.constants', () => ({
  ...jest.requireActual('../tables.constants'),
  TABLES_DELIVERY_TIMEOUT_MS: 300,
}))
jest.mock('nodemailer', () => {
  const sendMail = jest.fn().mockResolvedValue(true)
  return { createTransport: jest.fn().mockReturnValue({ sendMail }) }
})
jest.mock('src/app/modules/webhook/webhook.validation', () => ({
  validateWebhookUrl: jest.fn().mockResolvedValue(undefined),
}))

// A retry queue that keeps what it is given.
const mockSendToQueue = jest.fn().mockResolvedValue([])
jest.mock('sqs-producer', () => ({
  Producer: {
    create: () => ({
      send: (...messages: unknown[]) => mockSendToQueue(...messages),
    }),
  },
}))
jest.mock('src/app/modules/webhook/webhook.consumer', () => ({
  startWebhookConsumer: jest.fn(),
}))
jest.mock('src/app/config/features/webhook-verified-content.config', () => {
  const { webhooksAndVerifiedContentConfig } = jest.requireActual(
    'src/app/config/features/webhook-verified-content.config',
  )
  return {
    webhooksAndVerifiedContentConfig: {
      ...webhooksAndVerifiedContentConfig,
      webhookQueueUrl: 'http://queue.invalid',
    },
  }
})

const TablesConnection = getTablesConnectionModel(mongoose)
const TablesDelivery = getTablesDeliveryModel(mongoose)

const CONNECTION_ID = '11111111-2222-4333-8444-555555555555'
const NEWER_CONNECTION_ID = '66666666-7777-4888-8999-aaaaaaaaaaaa'
const SECRET_ANSWER = 'zq-known-answer-51423'

let isFlagOn = true
const app = withFlag(setupApp('/forms', PublicFormsRouter), () => isFlagOn)

describe('sending responses to Tables', () => {
  let tables: Awaited<ReturnType<typeof startFakeTables>>
  let logs: ReturnType<typeof captureLogs>
  const rejections: unknown[] = []
  const onRejection = (reason: unknown) => rejections.push(reason)

  beforeAll(async () => {
    await dbHandler.connect()
    tables = await startFakeTables()
    process.on('unhandledRejection', onRejection)
  })
  beforeEach(() => {
    isFlagOn = true
    setTablesUrl(tables.url)
    logs = captureLogs()
  })
  afterEach(async () => {
    logs.stop()
    tables.reset()
    rejections.length = 0
    await dbHandler.clearDatabase()
    jest.restoreAllMocks()
  })
  afterAll(async () => {
    process.off('unhandledRejection', onRejection)
    setTablesUrl('')
    await tables.stop()
    await dbHandler.closeDatabase()
  })

  const connect = (formId: unknown, connectionId = CONNECTION_ID) =>
    TablesConnection.create({
      _id: formId,
      connectionId,
      database: { id: 'database', name: 'Volunteers' },
      connectedBy: 'test@test.gov.sg',
      connectedAt: new Date(),
    })

  const field = (type: BasicField, title: string, params = {}) =>
    generateDefaultField(type, {
      _id: String(new ObjectId()),
      title,
      required: false,
      ...params,
    })

  const insertStorageForm = async (
    fields: FormFieldSchema[] = [field(BasicField.ShortText, 'Name')],
    options = {},
  ) => {
    const { form } = await dbHandler.insertEncryptForm({
      formOptions: {
        status: FormStatus.Public,
        hasCaptcha: false,
        form_fields: fields,
        ...options,
      },
    })
    return form
  }

  const submit = (
    form: { _id?: unknown; form_fields?: FormFieldSchema[] },
    answers: object[] = [{ answer: SECRET_ANSWER }],
  ) =>
    session(app)
      .post(`/forms/${form._id}/submissions/storage`)
      .query({ captchaResponse: 'null', captchaType: '' })
      .field(
        'body',
        JSON.stringify({
          version: 2,
          responses: answers.map((answer, index) => {
            const { _id, title, fieldType } = form.form_fields![index]
            return { _id, question: title, fieldType, ...answer }
          }),
        }),
      )

  const finishedDelivery = () =>
    waitUntil(() =>
      TablesDelivery.findOne({ outcome: { $ne: 'sending' } }).lean(),
    )

  const dumpDatabase = async () => {
    const collections = await mongoose.connection.db.collections()
    const documents = await Promise.all(
      collections.map((collection) => collection.find().toArray()),
    )
    return JSON.stringify(documents)
  }

  /** Waits for what is left to run after an outcome was saved. */
  const settle = () => new Promise((resolve) => setTimeout(resolve, 100))

  const expectNoAnswerLeft = async () => {
    await settle()
    expect(logs.lines.join('\n')).not.toContain(SECRET_ANSWER)
    expect(await dumpDatabase()).not.toContain(SECRET_ANSWER)
    expect(rejections).toEqual([])
  }

  describe('storage mode', () => {
    it('should send the saved submission', async () => {
      const form = await insertStorageForm()
      await connect(form._id)

      const response = await submit(form)
      const delivery = await finishedDelivery()

      expect(response.status).toBe(200)
      const [{ body, rawBody, headers }] = tables.received
      expect(body).toEqual({
        version: 1,
        type: 'response',
        connectionId: CONNECTION_ID,
        form: { id: String(form._id), title: form.title },
        submission: {
          id: response.body.submissionId,
          step: 0,
          submittedAt: new Date(response.body.timestamp).toISOString(),
        },
        questions: [
          {
            id: String(form.form_fields![0]._id),
            title: 'Name',
            type: 'textfield',
            answer: SECRET_ANSWER,
          },
        ],
      })
      expect(headers['content-type']).toBe('application/json')
      const signature = String(headers['x-formsg-signature'])
      expect(signature).toBe(
        createTablesSignatureHeader({
          url: tables.url,
          submissionId: response.body.submissionId,
          formId: String(form._id),
          time: Number(/^t=(\d+),/.exec(signature)?.[1]),
          body: Buffer.from(rawBody),
          secretKey: webhooksAndVerifiedContentConfig.signingSecretKey,
        }),
      )
      expect(delivery).toMatchObject({
        submissionId: new ObjectId(response.body.submissionId),
        connectionId: CONNECTION_ID,
        outcome: 'sent',
        status: 204,
      })
      await expectNoAnswerLeft()
    })

    it('should send the shared example', async () => {
      // A storage mode question takes one file, and the example has two. The
      // example also has a short list of countries.
      const questions = responseExample.questions
        .filter(({ type }) => type !== BasicField.Attachment)
        .map((question) =>
          question.type === BasicField.CountryRegion
            ? {
                ...question,
                options: Object.values(CountryRegion).map((name) =>
                  name.toUpperCase(),
                ),
              }
            : question,
        )
      const hidden = questions[questions.length - 1]
      const role = questions.find(({ type }) => type === BasicField.Dropdown)!
      const fields = questions.map(({ id, title, type, options, columns }) =>
        field(type as BasicField, title, {
          _id: id,
          ...(Array.isArray(options) && { fieldOptions: options }),
          ...(type === BasicField.Checkbox && { othersRadioButton: true }),
          ...(columns && {
            columns: columns.map((column) => ({
              title: column,
              required: false,
              columnType: BasicField.ShortText,
              ValidationOptions: { customVal: null, selectedValidation: null },
            })),
            minimumRows: 2,
          }),
        }),
      )
      const { form } = await dbHandler.insertEncryptForm({
        formId: new ObjectId(responseExample.form.id) as never,
        formOptions: {
          title: responseExample.form.title,
          status: FormStatus.Public,
          hasCaptcha: false,
          form_fields: fields,
          form_logics: [
            {
              logicType: LogicType.ShowFields,
              show: [hidden.id],
              conditions: [
                {
                  field: role.id,
                  state: LogicConditionState.Equal,
                  value: 'Usher',
                  ifValueType: LogicIfValue.SingleSelect,
                },
              ],
            },
          ] as never,
        },
      })
      await connect(form._id, responseExample.connectionId)

      const response = await submit(
        form,
        questions.map(({ type, answer }) => {
          if (type === BasicField.Signature) {
            return { answerArray: ['draw', '[[[0,0,0]]]'] }
          }
          return Array.isArray(answer)
            ? { answerArray: answer }
            : { answer: answer ?? '' }
        }),
      )

      expect(response.body).toMatchObject({
        message: 'Form submission successful.',
      })
      await finishedDelivery()
      expect(tables.received[0].body).toEqual({
        ...responseExample,
        submission: {
          id: response.body.submissionId,
          step: 0,
          submittedAt: new Date(response.body.timestamp).toISOString(),
        },
        questions,
      })
    })

    it('should send blank answers as empty and leave out hidden questions', async () => {
      const shown = field(BasicField.Number, 'Shown')
      const blank = field(BasicField.Checkbox, 'Blank')
      const hidden = field(BasicField.ShortText, 'Hidden')
      const form = await insertStorageForm([shown, blank, hidden], {
        form_logics: [
          {
            logicType: LogicType.ShowFields,
            show: [hidden._id],
            conditions: [
              {
                field: shown._id,
                state: LogicConditionState.Equal,
                value: 5,
                ifValueType: LogicIfValue.Number,
              },
            ],
          },
        ],
      })
      await connect(form._id)

      const response = await submit(form, [
        { answer: '7' },
        { answerArray: [] },
        { answer: '' },
      ])
      await finishedDelivery()

      expect(response.status).toBe(200)
      expect(
        tables.received[0].body.questions.map(
          ({ title, answer }: { title: string; answer?: unknown }) => ({
            title,
            answer,
          }),
        ),
      ).toEqual([
        { title: 'Shown', answer: '7' },
        { title: 'Blank', answer: [] },
        { title: 'Hidden', answer: undefined },
      ])
    })

    it('should not make the respondent wait', async () => {
      const form = await insertStorageForm()
      await connect(form._id)
      const isAnswered = jest.fn()
      tables.answerWith((_req, res) => {
        setTimeout(() => {
          isAnswered()
          res.status(204).end()
        }, 200)
      })

      const response = await submit(form)

      expect(response.status).toBe(200)
      expect(isAnswered).not.toHaveBeenCalled()
      await finishedDelivery()
    })

    it('should still call the webhook of the form', async () => {
      const post = jest
        .spyOn(axios, 'post')
        .mockResolvedValue({ status: 200, data: '', headers: {} })
      const form = await insertStorageForm(undefined, {
        webhook: { url: 'https://webhook.example.test', isRetryEnabled: false },
      })
      await connect(form._id)

      await submit(form)
      await finishedDelivery()

      await waitUntil(() => post.mock.calls.length)
      expect(post.mock.calls[0][0]).toBe('https://webhook.example.test')
      expect(JSON.stringify(post.mock.calls[0][1])).not.toContain(SECRET_ANSWER)
      expect(tables.received).toHaveLength(1)
    })
  })

  describe('when Tables does not take a delivery', () => {
    it.each([400, 401, 413, 500, 501, 503])(
      'should record a %i as not sent',
      async (status) => {
        const form = await insertStorageForm()
        await connect(form._id)
        tables.answerWith((req, res) => res.status(status).send(req.body))

        const response = await submit(form)

        expect(response.status).toBe(200)
        await expect(finishedDelivery()).resolves.toMatchObject({
          outcome: 'not_sent',
          status,
        })
        expect(tables.received).toHaveLength(1)
        expect(await TablesConnection.countDocuments()).toBe(1)
        await expectNoAnswerLeft()
      },
    )

    it('should stop waiting for an answer', async () => {
      const form = await insertStorageForm()
      await connect(form._id)
      tables.answerWith(() => undefined)

      const response = await submit(form)

      expect(response.status).toBe(200)
      const delivery = await finishedDelivery()
      expect(delivery).toMatchObject({ outcome: 'not_sent' })
      expect(delivery).not.toHaveProperty('status')
      await expectNoAnswerLeft()
    })

    it.each([
      ['refused', 'http://127.0.0.1:1/api/formsg/responses'],
      ['not found', 'http://tables.invalid/api/formsg/responses'],
    ])('should survive a connection that is %s', async (_, url) => {
      setTablesUrl(url)
      const form = await insertStorageForm()
      await connect(form._id)

      const response = await submit(form)

      expect(response.status).toBe(200)
      await expect(finishedDelivery()).resolves.toMatchObject({
        outcome: 'not_sent',
      })
      await expectNoAnswerLeft()
    })

    it('should survive a connection that is cut', async () => {
      const form = await insertStorageForm()
      await connect(form._id)
      tables.answerWith((req) => req.socket.destroy())

      await submit(form)

      await expect(finishedDelivery()).resolves.toMatchObject({
        outcome: 'not_sent',
      })
      await expectNoAnswerLeft()
    })

    it('should not follow a redirect', async () => {
      const form = await insertStorageForm()
      await connect(form._id)
      tables.answerWith((_req, res) => res.redirect(307, '/elsewhere'))

      await submit(form)

      await expect(finishedDelivery()).resolves.toMatchObject({
        outcome: 'not_sent',
        status: 307,
      })
      expect(tables.received).toHaveLength(1)
    })

    it('should send even when the delivery cannot be recorded', async () => {
      const form = await insertStorageForm()
      await connect(form._id)
      jest
        .spyOn(TablesDelivery, 'create')
        .mockRejectedValue(new Error('No database') as never)

      const response = await submit(form)

      expect(response.status).toBe(200)
      await waitUntil(() => tables.received.length)
      await expectNoAnswerLeft()
    })
  })

  it('should keep answers out of webhook records and the retry queue when both fail', async () => {
    const post = jest
      .spyOn(axios, 'post')
      .mockImplementation(async (_url, data) => {
        throw new AxiosError('Refused', 'ERR_BAD_RESPONSE', undefined, null, {
          status: 500,
          statusText: 'Failed',
          headers: {},
          config: {} as never,
          data,
        })
      })
    const form = await insertStorageForm(undefined, {
      webhook: { url: 'https://webhook.example.test', isRetryEnabled: true },
    })
    await connect(form._id)
    tables.answerWith((req, res) => res.status(500).send(req.body))

    await submit(form)
    await finishedDelivery()

    await waitUntil(() => mockSendToQueue.mock.calls.length)
    expect(post).toHaveBeenCalledTimes(1)
    expect(JSON.stringify(mockSendToQueue.mock.calls)).not.toContain(
      SECRET_ANSWER,
    )
    await waitUntil(async () =>
      (await dumpDatabase()).includes('webhookResponses'),
    )
    await expectNoAnswerLeft()
  })

  describe('when Tables does not know the connection', () => {
    it('should disconnect the form and stop sending', async () => {
      const form = await insertStorageForm()
      await connect(form._id)
      tables.answerWith(answerDisconnected)

      await submit(form)
      await waitUntil(
        async () => (await TablesConnection.countDocuments()) === 0,
      )
      await submit(form)
      await settle()

      expect(tables.received).toHaveLength(1)
    })

    it('should stay connected after a 404 that is not from Tables', async () => {
      const form = await insertStorageForm()
      await connect(form._id)
      tables.answerWith((_req, res) => res.status(404).end())

      await submit(form)
      const delivery = await finishedDelivery()

      expect(delivery).toMatchObject({ outcome: 'not_sent', status: 404 })
      await settle()
      expect(await TablesConnection.countDocuments()).toBe(1)
    })

    it('should not end a newer connection', async () => {
      const form = await insertStorageForm()
      await connect(form._id)
      tables.answerWith((req, res, next) => {
        void TablesConnection.updateOne(
          { _id: form._id },
          { connectionId: NEWER_CONNECTION_ID },
        ).then(() => answerDisconnected(req, res, next))
      })

      await submit(form)
      await finishedDelivery()
      await settle()

      await expect(
        TablesConnection.findById(form._id).lean(),
      ).resolves.toMatchObject({ connectionId: NEWER_CONNECTION_ID })
    })
  })

  describe('when nothing should be sent', () => {
    const expectNothingSent = async () => {
      await settle()
      expect(tables.received).toEqual([])
      expect(await TablesDelivery.countDocuments()).toBe(0)
    }

    it('should not send for a form without a connection', async () => {
      const response = await submit(await insertStorageForm())

      expect(response.status).toBe(200)
      await expectNothingSent()
    })

    it.each([
      ['the flag is off', () => (isFlagOn = false)],
      ['there is no address', () => setTablesUrl('')],
    ])('should not even look for a connection when %s', async (_, turnOff) => {
      turnOff()
      const form = await insertStorageForm()
      await connect(form._id)
      const findById = jest.spyOn(TablesConnection, 'findById')

      const response = await submit(form)

      expect(response.status).toBe(200)
      expect(response.body).toEqual({
        message: 'Form submission successful.',
        messageKey: 'features.publicForm.backendSuccess.submittedWithPeriod',
        submissionId: expect.any(String),
        timestamp: expect.any(Number),
      })
      await expectNothingSent()
      expect(findById).not.toHaveBeenCalled()
    })

    it('should not send a submission that was refused', async () => {
      const form = await insertStorageForm([
        field(BasicField.ShortText, 'Name', { required: true }),
      ])
      await connect(form._id)

      const response = await submit(form, [{ answer: '' }])

      expect(response.status).toBe(400)
      await expectNothingSent()
    })
  })

  describe('multi-respondent', () => {
    const { sendMail } = nodemailer.createTransport() as unknown as {
      sendMail: jest.Mock
    }

    const [organisation, size, decision, remarks] = step1Example.questions.map(
      ({ id }) => id,
    )

    const insertExampleForm = async () => {
      const { form } = await dbHandler.insertMultirespondentForm({
        formId: new ObjectId(step1Example.form.id) as never,
        formOptions: {
          title: step1Example.form.title,
          status: FormStatus.Public,
          hasCaptcha: false,
          form_fields: step1Example.questions.map(
            ({ id, title, type, options }) =>
              field(type as BasicField, title, {
                _id: id,
                ...(options && { fieldOptions: options }),
                ...(type === BasicField.Radio && { othersRadioButton: false }),
              }),
          ),
          workflow: [
            { emails: [], edit: [organisation, size] },
            {
              emails: ['reviewer@example.test'],
              edit: [size, decision, remarks],
            },
          ].map((step) => ({
            _id: String(new ObjectId()),
            workflow_type: WorkflowType.Static,
            ...step,
          })) as never,
        },
      })
      await connect(form._id, step1Example.connectionId)
      return form
    }

    const toBody = (sizeAnswer: string, extra = {}, decisionAnswer?: string) =>
      JSON.stringify({
        version: MULTIRESPONDENT_FORM_SUBMISSION_VERSION,
        responses: {
          [organisation]: {
            fieldType: BasicField.ShortText,
            answer: { value: 'Example Bakery' },
          },
          [size]: {
            fieldType: BasicField.Radio,
            answer: { value: sizeAnswer, isOthersInput: false },
          },
          ...(decisionAnswer && {
            [decision]: {
              fieldType: BasicField.Dropdown,
              answer: { value: decisionAnswer },
            },
          }),
        },
        ...extra,
      })

    it('should send the shared example of every step', async () => {
      sendMail.mockResolvedValue(true)
      jest.spyOn(aws.s3, 'send').mockResolvedValue({} as never)
      const form = await insertExampleForm()

      const first = await session(app)
        .post(`/forms/${form._id}/submissions/multirespondent`)
        .query({ captchaResponse: 'null' })
        .field('body', toBody('Small'))
      expect(first.body).toMatchObject({ mrfStep: 0 })
      await waitUntil(() => tables.received.length === 1)

      const { submissionId } = first.body
      const link = await waitUntil(() =>
        sendMail.mock.calls
          .map(([{ html }]) => /href="([^"]*key=[^"]*)"/.exec(html)?.[1])
          .find((href) => href?.includes(submissionId)),
      )
      const query = new URL(link.replace(/&amp;/g, '&')).searchParams
      const second = await session(app)
        .put(`/forms/${form._id}/submissions/${submissionId}`)
        .query({ captchaResponse: 'null' })
        .field(
          'body',
          toBody(
            'Large',
            {
              submissionSecretKey: query.get('key'),
              stepToken: query.get('token'),
            },
            'Approved',
          ),
        )
      expect(second.body).toMatchObject({ mrfStep: 1 })
      await waitUntil(() => tables.received.length === 2)

      const [one, two] = tables.received.map(({ body }) => body)
      const { submittedAt } = one.submission
      expect(one).toEqual({
        ...step1Example,
        submission: { id: submissionId, step: 0, submittedAt },
      })
      expect(two).toEqual({
        ...step2Example,
        submission: {
          id: submissionId,
          step: 1,
          submittedAt: expect.stringMatching(/^\d{4}-.*\.\d{3}Z$/),
        },
      })
      expect(two.submission.submittedAt > submittedAt).toBe(true)
      await waitUntil(
        async () =>
          (await TablesDelivery.countDocuments({ outcome: 'sent' })) === 2,
      )
      await settle()
      const kept = logs.lines.join('\n') + (await dumpDatabase())
      expect(kept).not.toContain('Example Bakery')
      expect(rejections).toEqual([])
    })
  })
})
