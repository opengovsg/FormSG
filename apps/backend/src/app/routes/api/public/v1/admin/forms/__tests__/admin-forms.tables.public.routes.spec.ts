import { generateDefaultField } from '__tests__/unit/backend/helpers/generate-form-data'
import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import bcrypt from 'bcrypt'
import express from 'express'
import { BasicField, FormStatus, PaymentChannel } from 'formsg-shared/types'
import mongoose, { Types } from 'mongoose'
import nodemailer from 'nodemailer'
import supertest from 'supertest-session'

import { errorHandlerMiddlewares } from 'src/app/loaders/express/error-handler'
import parserMiddlewares from 'src/app/loaders/express/parser'
import { getEncryptedFormModel } from 'src/app/models/form.server.model'
import getSubmissionModel from 'src/app/models/submission.server.model'
import getTablesConnectionModel from 'src/app/models/tables_connection.server.model'
import getTablesDeliveryModel from 'src/app/models/tables_delivery.server.model'
import {
  setTablesUrl,
  startFakeTables,
  waitUntil,
  withFlag,
} from 'src/app/modules/tables/__tests__/tables.helpers'
import { IFormDocument, IUserSchema, UserApiToken } from 'src/types'

import { AdminFormsPublicRouter } from '../admin-forms.public.routes'

// Prevent rate limiting.
jest.mock('src/app/utils/limit-rate')
jest.mock('nodemailer', () => {
  const sendMail = jest.fn().mockResolvedValue(true)
  return { createTransport: jest.fn().mockReturnValue({ sendMail }) }
})
jest.mock('src/app/modules/webhook/webhook.validation', () => ({
  validateWebhookUrl: jest.fn().mockResolvedValue(undefined),
}))
// Avoid async refresh calls
jest.mock('src/app/modules/spcp/spcp.oidc.client.ts')

const EncryptForm = getEncryptedFormModel(mongoose)
const Submission = getSubmissionModel(mongoose)
const TablesConnection = getTablesConnectionModel(mongoose)
const TablesDelivery = getTablesDeliveryModel(mongoose)

const CONNECTION_ID = '11111111-2222-4333-8444-555555555555'
const DATABASE = { id: 'database', name: 'Volunteers' }
const FORM_ROUTES = ['questions', 'connect', 'disconnect', 'test']

let isFlagOn = true
const app = withFlag(
  express()
    .use(parserMiddlewares())
    .use('/admin/forms', AdminFormsPublicRouter)
    .use(errorHandlerMiddlewares()),
  () => isFlagOn,
)

describe('admin-forms.tables.public.routes', () => {
  let tables: Awaited<ReturnType<typeof startFakeTables>>
  let editor: IUserSchema
  let platformKey: string
  let personalKey: string

  beforeAll(async () => {
    await dbHandler.connect()
    tables = await startFakeTables()
  })
  beforeEach(async () => {
    isFlagOn = true
    setTablesUrl(tables.url)
    platformKey = await insertKey('platform', true)
    personalKey = await insertKey('personal', false)
    const { user } = await dbHandler.insertFormCollectionReqs({
      mailName: 'editor',
    })
    editor = user
  })
  afterEach(async () => {
    tables.reset()
    await dbHandler.clearDatabase()
    jest.restoreAllMocks()
  })
  afterAll(async () => {
    setTablesUrl('')
    await tables.stop()
    await dbHandler.closeDatabase()
  })

  const insertKey = async (mailName: string, isPlatform: boolean) => {
    const userId = new Types.ObjectId()
    const key = `test_v1_${userId.toHexString()}_secretkey`
    await dbHandler.insertFormCollectionReqs({
      userId,
      mailName,
      apiToken: {
        keyHash: await bcrypt.hash(key, 1),
        createdAt: new Date(),
        lastUsedAt: new Date(),
        isPlatform,
      } as UserApiToken,
    })
    return key
  }

  const insertForm = async (
    options: object = {},
    admin: IUserSchema = editor,
  ) => {
    const form = await EncryptForm.create({
      title: 'Volunteer registration',
      admin: admin._id,
      publicKey: 'vuUYOfkrC7eiyqZ1OCZhMcjAvMQ7R4Z4zzDWB+og4G4=',
      form_fields: [
        generateDefaultField(BasicField.ShortText, { title: 'Name' }),
        generateDefaultField(BasicField.Statement),
      ],
      ...options,
    })
    return form as unknown as IFormDocument
  }

  const post = (path: string, body: object = {}, key = platformKey) =>
    supertest(app)
      .post(`/admin/forms${path}`)
      .set('Authorization', `Bearer ${key}`)
      .send({ userEmail: editor.email, ...body })

  const postForm = (
    form: { _id?: unknown },
    action: string,
    body: object = {},
    key?: string,
  ) =>
    post(
      `/${form._id}/tables/${action}`,
      { connectionId: CONNECTION_ID, database: DATABASE, ...body },
      key,
    )

  describe.each(['list', ...FORM_ROUTES])('access to %s', (action) => {
    const call = async (body: object = {}, key?: string) =>
      action === 'list'
        ? post('/tables/list', body, key)
        : postForm(await insertForm(), action, body, key)

    it('should return 401 when the key is not valid', async () => {
      const response = await call({}, `${platformKey}x`)

      expect(response.status).toBe(401)
    })

    it('should return 403 when the key is not a platform key', async () => {
      const response = await call({}, personalKey)

      expect(response.status).toBe(403)
    })

    it('should return 400 without an email', async () => {
      const response = await call({ userEmail: undefined })

      expect(response.status).toBe(400)
    })

    it('should return 422 when there is no such user', async () => {
      const response = await call({ userEmail: 'nobody@test.gov.sg' })

      expect(response.status).toBe(422)
    })
  })

  describe.each(FORM_ROUTES)('the form of %s', (action) => {
    const insertOther = async () => {
      const { user } = await dbHandler.insertFormCollectionReqs({
        mailName: 'other',
      })
      return user
    }

    it('should return 403 when the user has no access', async () => {
      const form = await insertForm({}, await insertOther())

      expect((await postForm(form, action)).status).toBe(403)
    })

    it('should return 403 when the user can only read', async () => {
      const form = await insertForm(
        { permissionList: [{ email: editor.email, write: false }] },
        await insertOther(),
      )

      expect((await postForm(form, action)).status).toBe(403)
      expect(await TablesConnection.countDocuments()).toBe(0)
    })

    it('should accept a collaborator who can edit', async () => {
      const form = await insertForm(
        { permissionList: [{ email: editor.email, write: true }] },
        await insertOther(),
      )
      await postForm(form, 'connect')

      expect((await postForm(form, action)).status).toBeLessThan(300)
    })

    it('should return 404 when there is no such form', async () => {
      const response = await postForm({ _id: new Types.ObjectId() }, action)

      expect(response.status).toBe(404)
    })

    it('should return 410 when the form is archived', async () => {
      const form = await insertForm({ status: FormStatus.Archived })

      expect((await postForm(form, action)).status).toBe(410)
    })
  })

  describe('POST /tables/list', () => {
    it('should list the forms that can be edited and connected, newest first', async () => {
      const { user: other } = await dbHandler.insertFormCollectionReqs({
        mailName: 'other',
      })
      const write = [{ email: editor.email, write: true }]
      const read = [{ email: editor.email, write: false }]
      await insertForm({ title: 'Mine' })
      await insertForm({ title: 'Shared', permissionList: write }, other)
      await insertForm({ title: 'Read only', permissionList: read }, other)
      await insertForm({ title: 'Not shared' }, other)
      await insertForm({ title: 'Archived', status: FormStatus.Archived })
      await insertForm({
        title: 'Payment',
        payments_field: {
          enabled: true,
          description: 'Fee',
          amount_cents: 100,
        },
        payments_channel: {
          channel: PaymentChannel.Stripe,
          target_account_id: 'acct_test',
          publishable_key: 'pk_test',
        },
      })
      await dbHandler.insertEmailForm({ mailName: 'emailer' })

      const response = await post('/tables/list')

      expect(response.status).toBe(200)
      expect(
        response.body.forms.map(({ title }: { title: string }) => title),
      ).toEqual(['Shared', 'Mine'])
      expect(response.body.forms[0]).toEqual({
        id: expect.stringMatching(/^[0-9a-f]{24}$/),
        title: 'Shared',
        lastModified: expect.stringMatching(/^\d{4}-.*Z$/),
      })
    })
  })

  describe('POST /:formId/tables/questions', () => {
    it('should return the questions', async () => {
      const form = await insertForm()

      const response = await postForm(form, 'questions')

      expect(response.status).toBe(200)
      expect(response.body).toEqual({
        form: { id: String(form._id), title: 'Volunteer registration' },
        questions: [
          {
            id: String(form.form_fields![0]._id),
            title: 'Name',
            type: 'textfield',
          },
        ],
      })
    })

    it('should return 404 for a form that saves no responses', async () => {
      const { form, user } = await dbHandler.insertEmailForm({
        mailName: 'emailer',
      })

      const response = await postForm(form, 'questions', {
        userEmail: user.email,
      })

      expect(response.status).toBe(404)
    })
  })

  describe('POST /:formId/tables/connect', () => {
    it('should keep who connected the form to what', async () => {
      const form = await insertForm()

      const response = await postForm(form, 'connect')

      expect(response.status).toBe(204)
      await expect(
        TablesConnection.findById(form._id).lean(),
      ).resolves.toMatchObject({
        connectionId: CONNECTION_ID,
        database: DATABASE,
        connectedBy: editor.email,
        connectedAt: expect.any(Date),
      })
    })

    it('should only change the name when it is sent again', async () => {
      const form = await insertForm()
      await postForm(form, 'connect')
      const before = await TablesConnection.findById(form._id).lean()

      await postForm(form, 'connect', { database: { id: 'x', name: 'New' } })

      await expect(TablesConnection.findById(form._id).lean()).resolves.toEqual(
        {
          ...before,
          database: { id: DATABASE.id, name: 'New' },
        },
      )
    })

    it('should replace another connection', async () => {
      const form = await insertForm()
      await postForm(form, 'connect')

      await postForm(form, 'connect', { connectionId: 'newer' })

      const connections = await TablesConnection.find().lean()
      expect(connections).toHaveLength(1)
      expect(connections[0].connectionId).toBe('newer')
    })

    it('should not take an address', async () => {
      const form = await insertForm()

      const response = await postForm(form, 'connect', {
        url: 'https://elsewhere.example.test',
        responsesUrl: 'https://elsewhere.example.test',
      })

      expect(response.status).toBe(204)
      expect(
        JSON.stringify(await TablesConnection.find().lean()),
      ).not.toContain('elsewhere')
    })

    it.each([
      { connectionId: undefined },
      { connectionId: { $ne: '' } },
      { database: undefined },
      { database: { name: 'Volunteers' } },
    ])('should return 400 for %j', async (body) => {
      const response = await postForm(await insertForm(), 'connect', body)

      expect(response.status).toBe(400)
    })

    it('should not be copied to a duplicate of the form', async () => {
      const form = await insertForm()
      await postForm(form, 'connect')

      const copy = await EncryptForm.create({
        ...form.getDuplicateParams({
          title: 'Copy',
          admin: editor._id,
          publicKey: 'vuUYOfkrC7eiyqZ1OCZhMcjAvMQ7R4Z4zzDWB+og4G4=',
        } as never),
      } as never)

      expect(await TablesConnection.countDocuments()).toBe(1)
      expect(await TablesConnection.findById(copy._id)).toBeNull()
      expect(JSON.stringify(form)).not.toContain(CONNECTION_ID)
    })
  })

  describe('POST /:formId/tables/disconnect', () => {
    it('should end the connection', async () => {
      const form = await insertForm()
      await postForm(form, 'connect')

      const response = await postForm(form, 'disconnect')

      expect(response.status).toBe(204)
      expect(await TablesConnection.countDocuments()).toBe(0)
    })

    it('should leave another connection alone', async () => {
      const form = await insertForm()
      await postForm(form, 'connect', { connectionId: 'newer' })

      const response = await postForm(form, 'disconnect')

      expect(response.status).toBe(204)
      expect(await TablesConnection.countDocuments()).toBe(1)
    })
  })

  describe('POST /:formId/tables/test', () => {
    it('should send made-up answers and create nothing else', async () => {
      const { sendMail } = nodemailer.createTransport() as unknown as {
        sendMail: jest.Mock
      }
      const form = await insertForm({
        webhook: { url: 'https://webhook.example.test', isRetryEnabled: false },
      })
      await postForm(form, 'connect')

      const response = await postForm(form, 'test')

      expect(response.status).toBe(202)
      const delivery = await waitUntil(() =>
        TablesDelivery.findOne({ outcome: 'sent' }).lean(),
      )
      const [{ body }] = tables.received
      expect(body).toMatchObject({
        type: 'test',
        connectionId: CONNECTION_ID,
        submission: { id: String(delivery.submissionId), step: 0 },
        questions: [{ title: 'Name', answer: 'Test answer' }],
      })
      expect(delivery.type).toBe('test')
      expect(await Submission.countDocuments()).toBe(0)
      expect(sendMail).not.toHaveBeenCalled()
    })

    it('should return 404 for another connection', async () => {
      const form = await insertForm()
      await postForm(form, 'connect', { connectionId: 'newer' })

      const response = await postForm(form, 'test')

      expect(response.status).toBe(404)
      expect(tables.received).toEqual([])
    })
  })

  describe('when it is turned off', () => {
    it.each([
      ['the flag is off', () => (isFlagOn = false)],
      ['there is no address', () => setTablesUrl('')],
    ])('should answer like an unknown route when %s', async (_, turnOff) => {
      const form = await insertForm()
      turnOff()

      for (const key of [platformKey, personalKey, 'x', `${platformKey}x`]) {
        for (const userEmail of [
          editor.email,
          undefined,
          'nobody@test.sg',
          1,
        ]) {
          for (const path of ['tables/list', `${form._id}/tables/connect`]) {
            const call = (url: string) =>
              supertest(app)
                .post(`/admin/forms/${url}`)
                .set('Authorization', `Bearer ${key}`)
                .send({ userEmail })
            const actual = await call(path)
            const expected = await call(path.replace('tables', 'unknown'))
            expect(actual.status).toBe(expected.status)
            expect(actual.body).toEqual(expected.body)
          }
        }
      }
      expect(await TablesConnection.countDocuments()).toBe(0)
    })
  })
})
