import { createAuthedSession } from '__tests__/integration/helpers/express-auth'
import { setupApp } from '__tests__/integration/helpers/express-setup'
import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { FormStatus, PaymentChannel } from 'formsg-shared/types'
import mongoose from 'mongoose'
import supertest, { Session } from 'supertest-session'

import { webhooksAndVerifiedContentConfig } from 'src/app/config/features/webhook-verified-content.config'
import getTablesConnectionModel from 'src/app/models/tables_connection.server.model'
import getTablesDeliveryModel from 'src/app/models/tables_delivery.server.model'
import checkExample from 'src/app/modules/tables/__tests__/examples/check.json'
import checkAnswer from 'src/app/modules/tables/__tests__/examples/check-answer.json'
import disconnectExample from 'src/app/modules/tables/__tests__/examples/disconnect.json'
import {
  answerDisconnected,
  setTablesUrl,
  startFakeTables,
  waitUntil,
  withFlag,
} from 'src/app/modules/tables/__tests__/tables.helpers'
import { sendResponseToTables } from 'src/app/modules/tables/tables.sender'
import { createTablesSignatureHeader } from 'src/app/modules/tables/tables.signature'
import { IPopulatedForm } from 'src/types'

import { AdminFormsRouter } from '../admin-forms.routes'

jest.mock('src/app/modules/spcp/spcp.oidc.client.ts')
jest.mock('src/app/modules/tables/tables.constants', () => ({
  ...jest.requireActual('src/app/modules/tables/tables.constants'),
  TABLES_NOTICE_TIMEOUT_MS: 200,
}))

const TablesConnection = getTablesConnectionModel(mongoose)
const TablesDelivery = getTablesDeliveryModel(mongoose)

const CONNECTION_ID = checkExample.connectionId
const NEWER_CONNECTION_ID = '66666666-7777-4888-8999-aaaaaaaaaaaa'
const OWNER = 'owner@test.gov.sg'
const EDITOR = 'editor@test.gov.sg'
const VIEWER = 'viewer@test.gov.sg'

let isFlagOn = true
const app = withFlag(
  setupApp('/admin/forms', AdminFormsRouter, { setupWithAuth: true }),
  () => isFlagOn,
)

describe('admin-form.tables.routes', () => {
  let tables: Awaited<ReturnType<typeof startFakeTables>>

  beforeAll(async () => {
    await dbHandler.connect()
    tables = await startFakeTables()
  })
  beforeEach(() => {
    isFlagOn = true
    setTablesUrl(tables.url)
  })
  afterEach(async () => {
    tables.reset()
    await dbHandler.clearDatabase()
  })
  afterAll(async () => {
    setTablesUrl('')
    await tables.stop()
    await dbHandler.closeDatabase()
  })

  const insertForm = async (options = {}) => {
    const { agency, form } = await dbHandler.insertEncryptForm({
      mailName: 'owner',
      formOptions: {
        title: checkExample.form.title,
        status: FormStatus.Public,
        permissionList: [
          { email: EDITOR, write: true },
          { email: VIEWER, write: false },
        ],
        ...options,
      },
    })
    for (const mailName of ['editor', 'viewer', 'stranger']) {
      await dbHandler.insertUser({ agencyId: agency._id, mailName })
    }
    return form as unknown as IPopulatedForm
  }

  const connect = (form: IPopulatedForm, connectionId = CONNECTION_ID) =>
    TablesConnection.create({
      _id: form._id,
      connectionId,
      database: { id: 'secret-database-id', name: 'Old name' },
      connectedBy: OWNER,
      connectedAt: new Date('2026-01-02T03:04:05.000Z'),
    })

  const login = (email: string) => createAuthedSession(email, supertest(app))
  const read = (session: Session, form: IPopulatedForm) =>
    session.get(`/admin/forms/${form._id}/tables`)
  const disconnect = (
    session: Session,
    form: IPopulatedForm,
    connectionId = CONNECTION_ID,
  ) =>
    session
      .post(`/admin/forms/${form._id}/tables/disconnect`)
      .send({ connectionId })

  const answerName = () =>
    tables.answerWith((req, res) => {
      if (JSON.parse(req.body).type === 'check') return res.json(checkAnswer)
      return res.status(204).end()
    })
  const failTables = () =>
    tables.answerWith((_req, res) => res.status(503).end())

  const expectSignedLike = (example: object, form: IPopulatedForm) => {
    const [{ headers, rawBody, body }] = tables.received.slice(-1)
    const formId = String(form._id)
    expect(body).toEqual({
      ...example,
      form: { ...checkExample.form, id: formId },
    })
    const time = Number(
      /t=(\d+)/.exec(String(headers['x-formsg-signature']))![1],
    )
    expect(headers['x-formsg-signature']).toBe(
      createTablesSignatureHeader({
        url: tables.url,
        submissionId: formId,
        formId,
        time,
        body: Buffer.from(rawBody),
        secretKey: webhooksAndVerifiedContentConfig.signingSecretKey,
      }),
    )
  }

  describe('GET /:formId/tables', () => {
    it('should offer to connect a form that is not connected', async () => {
      const form = await insertForm()

      const response = await read(await login(EDITOR), form)

      expect(response.status).toBe(200)
      expect(response.body).toEqual({
        status: 'none',
        takesPayments: false,
        connectUrl: `${new URL(tables.url).origin}/connect?form=${form._id}`,
      })
      expect(tables.received).toHaveLength(0)
    })

    it.each([OWNER, EDITOR])(
      'should show the connection to %s, with the name of now',
      async (email) => {
        const form = await insertForm()
        await connect(form)
        answerName()

        const response = await read(await login(email), form)

        expect(response.status).toBe(200)
        expect(response.body).toEqual({
          status: 'connected',
          connectionId: CONNECTION_ID,
          databaseName: checkAnswer.database.name,
          connectedBy: OWNER,
          connectedAt: '2026-01-02T03:04:05.000Z',
          takesPayments: false,
          connectUrl: expect.any(String),
        })
        expectSignedLike(checkExample, form)
        await expect(
          TablesConnection.findById(form._id).lean(),
        ).resolves.toMatchObject({
          database: { name: checkAnswer.database.name },
        })
      },
    )

    it.each([VIEWER, 'stranger@test.gov.sg'])(
      'should refuse %s, who cannot edit the form',
      async (email) => {
        const form = await insertForm()
        await connect(form)
        const session = await login(email)

        expect((await read(session, form)).status).toBe(403)
        expect((await disconnect(session, form)).status).toBe(403)
        expect(tables.received).toHaveLength(0)
        expect(await TablesConnection.countDocuments()).toBe(1)
      },
    )

    it('should refuse someone who is not logged in', async () => {
      const form = await insertForm()
      await connect(form)

      expect((await read(supertest(app), form)).status).toBe(401)
      expect((await disconnect(supertest(app), form)).status).toBe(401)
      expect(await TablesConnection.countDocuments()).toBe(1)
    })

    it('should show a disconnection that only Tables knew of', async () => {
      const form = await insertForm()
      await connect(form)
      tables.answerWith(answerDisconnected)

      const response = await read(await login(EDITOR), form)

      expect(response.body).toMatchObject({
        status: 'disconnected',
        databaseName: 'Old name',
        isTablesTold: true,
      })
      expect(await TablesConnection.countDocuments()).toBe(0)
    })

    it.each([
      ['is down', () => failTables()],
      [
        'answers with a 404 that is not its own',
        () => tables.answerWith((_req, res) => res.status(404).end()),
      ],
      ['does not answer', () => tables.answerWith(() => undefined)],
      [
        'answers with something else',
        () => tables.answerWith((_req, res) => res.send('<html></html>')),
      ],
    ])('should show what FormSG has when Tables %s', async (_why, fail) => {
      const form = await insertForm()
      await connect(form)
      fail()

      const response = await read(await login(EDITOR), form)

      expect(response.status).toBe(200)
      expect(response.body).toMatchObject({
        status: 'connected',
        databaseName: 'Old name',
      })
    })

    it('should not offer to connect a form that takes payments', async () => {
      const form = await insertForm({
        payments_channel: {
          channel: PaymentChannel.Stripe,
          target_account_id: 'acct_example',
          publishable_key: 'pk_example',
        },
        payments_field: { enabled: true },
      })

      const response = await read(await login(OWNER), form)

      expect(response.body).toEqual({ status: 'none', takesPayments: true })
    })
  })

  describe('POST /:formId/tables/disconnect', () => {
    it.each([OWNER, EDITOR])('should let %s disconnect', async (email) => {
      const form = await insertForm()
      await connect(form)

      const response = await disconnect(await login(email), form)

      expect(response.status).toBe(200)
      expect(response.body).toMatchObject({
        status: 'disconnected',
        databaseName: 'Old name',
        disconnectedAt: expect.any(String),
        isTablesTold: true,
      })
      expect(JSON.stringify(response.body)).not.toContain('secret-database-id')
      expect(await TablesConnection.countDocuments()).toBe(0)
      expect(tables.received).toHaveLength(1)
      expectSignedLike({ ...disconnectExample, by: email }, form)
    })

    it('should disconnect while Tables is down, and tell it later', async () => {
      const form = await insertForm()
      await connect(form)
      failTables()
      const session = await login(EDITOR)

      const response = await disconnect(session, form)

      expect(response.status).toBe(200)
      expect(response.body).toMatchObject({
        status: 'disconnected',
        isTablesTold: false,
      })
      expect(await TablesConnection.countDocuments()).toBe(0)

      tables.reset()
      const later = await read(session, form)
      expect(later.body).toMatchObject({
        status: 'disconnected',
        isTablesTold: true,
      })
      expectSignedLike({ ...disconnectExample, by: EDITOR }, form)
      await read(session, form)
      expect(tables.received).toHaveLength(1)
    })

    it('should tell Tables with the next response, without the answers', async () => {
      const form = await insertForm()
      await connect(form)
      failTables()
      await disconnect(await login(EDITOR), form)
      tables.reset()

      const submit = () =>
        sendResponseToTables({
          form,
          submission: {
            id: String(new mongoose.Types.ObjectId()),
            step: 0,
            submittedAt: new Date().toISOString(),
          },
          getQuestions: () => [],
        })
      await submit()
      await submit()

      expect(tables.received).toHaveLength(1)
      expectSignedLike({ ...disconnectExample, by: EDITOR }, form)
      expect(await TablesDelivery.countDocuments()).toBe(0)
    })

    it('should leave a newer connection alone', async () => {
      const form = await insertForm()
      await connect(form, NEWER_CONNECTION_ID)
      answerName()

      const response = await disconnect(await login(EDITOR), form)

      expect(response.body).toMatchObject({
        status: 'connected',
        connectionId: NEWER_CONNECTION_ID,
      })
      expect(await TablesConnection.countDocuments()).toBe(1)
    })

    it('should give two people at once the same answer', async () => {
      const form = await insertForm()
      await connect(form)
      const sessions = [await login(OWNER), await login(EDITOR)]

      const responses = await Promise.all(
        sessions.map((session) => disconnect(session, form)),
      )

      for (const { status, body } of responses) {
        expect(status).toBe(200)
        expect(body).toMatchObject({ status: 'disconnected' })
      }
      const state = await read(sessions[0], form)
      expect(state.body).toMatchObject({ isTablesTold: true })
    })

    it('should refuse a request that names no connection', async () => {
      const form = await insertForm()
      await connect(form)
      const session = await login(EDITOR)

      const response = await session.post(
        `/admin/forms/${form._id}/tables/disconnect`,
      )

      expect(response.status).toBe(400)
      expect(await TablesConnection.countDocuments()).toBe(1)
    })
  })

  describe('GET /:formId', () => {
    it('should say that the form can use Tables only when it can', async () => {
      const form = await insertForm()
      const session = await login(EDITOR)
      const readForm = async () => {
        const response = await session.get(`/admin/forms/${form._id}`)
        expect(response.status).toBe(200)
        return response.body.form
      }

      const on = await readForm()
      isFlagOn = false
      const off = await readForm()

      expect(off).not.toHaveProperty('isTablesOn')
      expect(on).toEqual({ ...off, isTablesOn: true })
    })
  })

  describe('while Tables is off', () => {
    const expectUnknown = async (form: IPopulatedForm, email = OWNER) => {
      const session = await login(email)
      const unknown = await session.get(
        `/admin/forms/${form._id}/no-such-route`,
      )
      expect(unknown.status).toBe(404)
      for (const [method, response] of [
        ['GET', await read(session, form)],
        ['POST', await disconnect(session, form)],
      ] as const) {
        expect(response.status).toBe(404)
        expect(response.text.replace(/\/tables(\/disconnect)?/, '')).toBe(
          unknown.text.replace('/no-such-route', '').replace('GET', method),
        )
      }
      expect(tables.received).toHaveLength(0)
      expect(await TablesConnection.countDocuments()).toBe(1)
    }

    it('should answer as a route that does not exist, by the flag', async () => {
      const form = await insertForm()
      await connect(form)
      isFlagOn = false

      await expectUnknown(form)
      // Also to someone who would be refused, so that it shows nothing.
      await expectUnknown(form, VIEWER)
    })

    it('should answer the same without an address of Tables', async () => {
      const form = await insertForm()
      await connect(form)
      setTablesUrl('')

      await expectUnknown(form)
    })
  })

  describe('responses that did not reach Tables', () => {
    const insertSubmission = async (form: IPopulatedForm) =>
      String(
        (
          await mongoose.model('encryptSubmission').create({
            form: form._id,
            authType: 'NIL',
            submissionType: 'encryptSubmission',
            encryptedContent: 'encrypted',
            version: 1,
          })
        )._id,
      )
    const deliver = (
      form: IPopulatedForm,
      submissionId: string,
      outcome: string,
      {
        minute = 0,
        ...rest
      }: { minute?: number; type?: string; _id?: unknown } = {},
    ) =>
      TablesDelivery.create({
        formId: form._id,
        submissionId,
        connectionId: CONNECTION_ID,
        type: 'response',
        step: minute,
        submittedAt: new Date(Date.UTC(2026, 0, 1, 0, minute)),
        outcome,
        ...rest,
      })
    const longAgo = () =>
      new mongoose.Types.ObjectId(Math.floor(Date.now() / 1000) - 120)

    const list = async (session: Session, form: IPopulatedForm) => {
      const response = await session
        .get(`/admin/forms/${form._id}/submissions/metadata`)
        .query({ page: 1 })
      expect(response.status).toBe(200)
      return Object.fromEntries(
        response.body.metadata.map((row: Record<string, unknown>) => [
          row.refNo,
          row.isNotSentToTables,
        ]),
      )
    }

    it('should be marked by their last delivery', async () => {
      const form = await insertForm()
      const refused = await insertSubmission(form)
      await deliver(form, refused, 'not_sent')
      const sent = await insertSubmission(form)
      await deliver(form, sent, 'sent')
      const stuck = await insertSubmission(form)
      await deliver(form, stuck, 'sending', { _id: longAgo() })
      const sending = await insertSubmission(form)
      await deliver(form, sending, 'sending')
      const laterStepArrived = await insertSubmission(form)
      await deliver(form, laterStepArrived, 'sent', { minute: 2 })
      await deliver(form, laterStepArrived, 'not_sent', { minute: 1 })
      const laterStepFailed = await insertSubmission(form)
      await deliver(form, laterStepFailed, 'not_sent', { minute: 2 })
      await deliver(form, laterStepFailed, 'sent', { minute: 1 })
      const onlyTest = await insertSubmission(form)
      await deliver(form, onlyTest, 'not_sent', { type: 'test' })
      const beforeConnecting = await insertSubmission(form)

      // Someone who can only read responses sees it as well.
      await expect(list(await login(VIEWER), form)).resolves.toEqual({
        [refused]: true,
        [sent]: undefined,
        [stuck]: true,
        [sending]: undefined,
        [laterStepArrived]: undefined,
        [laterStepFailed]: true,
        [onlyTest]: undefined,
        [beforeConnecting]: undefined,
      })
    })

    it('should be marked on their own page and when searched for', async () => {
      const form = await insertForm()
      const refused = await insertSubmission(form)
      await deliver(form, refused, 'not_sent')
      const sent = await insertSubmission(form)
      await deliver(form, sent, 'sent')
      const session = await login(OWNER)
      const readOne = (id: string) =>
        session.get(`/admin/forms/${form._id}/submissions/${id}`)

      expect((await readOne(refused)).body.isNotSentToTables).toBe(true)
      expect((await readOne(sent)).body).not.toHaveProperty('isNotSentToTables')
      const found = await session
        .get(`/admin/forms/${form._id}/submissions/metadata`)
        .query({ submissionId: refused })
      expect(found.body.metadata).toMatchObject([{ isNotSentToTables: true }])
    })

    it('should not be marked while the flag is off', async () => {
      const form = await insertForm()
      const refused = await insertSubmission(form)
      await deliver(form, refused, 'not_sent')
      isFlagOn = false
      const session = await login(OWNER)

      await expect(list(session, form)).resolves.toEqual({
        [refused]: undefined,
      })
      const one = await session.get(
        `/admin/forms/${form._id}/submissions/${refused}`,
      )
      expect(one.body).not.toHaveProperty('isNotSentToTables')
    })

    it('should still be listed when the marks cannot be read', async () => {
      const form = await insertForm()
      const refused = await insertSubmission(form)
      const broken = jest.spyOn(TablesDelivery, 'aggregate').mockReturnValue({
        exec: () => Promise.reject(new Error('Broken')),
      } as never)

      await expect(list(await login(OWNER), form)).resolves.toEqual({
        [refused]: undefined,
      })
      broken.mockRestore()
    })

    it('should be found through the index', async () => {
      const form = await insertForm()
      const id = await insertSubmission(form)
      await deliver(form, id, 'not_sent')
      await TablesDelivery.init()

      const plan = await waitUntil(() =>
        TablesDelivery.find({ formId: form._id, submissionId: { $in: [id] } })
          .sort({ formId: 1, submissionId: 1, submittedAt: -1 })
          .explain('queryPlanner'),
      )

      expect(JSON.stringify(plan)).toContain(
        'formId_1_submissionId_1_submittedAt_-1',
      )
      expect(JSON.stringify(plan)).not.toContain('"SORT"')
    })
  })
})
