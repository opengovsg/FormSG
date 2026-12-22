import { createAuthedSession } from '__tests__/integration/helpers/express-auth'
import { setupApp } from '__tests__/integration/helpers/express-setup'
import { generateDefaultField } from '__tests__/unit/backend/helpers/generate-form-data'
import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import {
  BasicField,
  FormAuthType,
  FormResponseMode,
  FormStatus,
  PaymentChannel,
  TablesPrefillDto,
} from 'formsg-shared/types'
import { omit, pick } from 'lodash'
import mongoose from 'mongoose'
import supertest, { Session } from 'supertest-session'

import { webhooksAndVerifiedContentConfig } from 'src/app/config/features/webhook-verified-content.config'
import getTablesConnectionModel from 'src/app/models/tables_connection.server.model'
import getTablesPrefillModel from 'src/app/models/tables_prefill.server.model'
import columnsExample from 'src/app/modules/tables/__tests__/examples/prefill-columns.json'
import readExample from 'src/app/modules/tables/__tests__/examples/prefill-read.json'
import saveExample from 'src/app/modules/tables/__tests__/examples/prefill-save.json'
import updateExample from 'src/app/modules/tables/__tests__/examples/prefill-save-update.json'
import tablesExample from 'src/app/modules/tables/__tests__/examples/prefill-tables.json'
import {
  setTablesUrl,
  startFakeTables,
  withFlag,
} from 'src/app/modules/tables/__tests__/tables.helpers'
import { createTablesSignatureHeader } from 'src/app/modules/tables/tables.signature'

import { AdminFormsRouter } from '../admin-forms.routes'

jest.mock('src/app/modules/spcp/spcp.oidc.client.ts')
jest.mock('src/app/modules/tables/tables.constants', () => ({
  ...jest.requireActual('src/app/modules/tables/tables.constants'),
  TABLES_NOTICE_TIMEOUT_MS: 200,
  TABLES_PREFILL_SAVE_TIMEOUT_MS: 200,
}))

const TablesPrefill = getTablesPrefillModel(mongoose)
const TablesConnection = getTablesConnectionModel(mongoose)

const PREFILL_ID = readExample.prefill.id
const OWNER = 'owner@test.gov.sg'
const EDITOR = 'editor@test.gov.sg'
const VIEWER = 'viewer@test.gov.sg'
const CHOICE = pick(saveExample, ['tableId', 'matchColumnId', 'fields'])
const TABLE = {
  id: readExample.prefill.table.id,
  name: 'People',
  databaseName: 'Volunteers 2026',
}

let isFlagOn = true
const app = withFlag(
  setupApp('/admin/forms', AdminFormsRouter, { setupWithAuth: true }),
  () => isFlagOn,
)

describe('admin-form.tables.prefill.routes', () => {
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

  const insertForm = async (options: object = {}) => {
    const { agency, form } = await dbHandler.insertEncryptForm({
      mailName: 'owner',
      formOptions: {
        title: saveExample.form.title,
        status: FormStatus.Public,
        authType: FormAuthType.SP,
        esrvcId: 'mockEsrvcId',
        form_fields: saveExample.fields.map(({ questionId }) =>
          generateDefaultField(BasicField.ShortText, { _id: questionId }),
        ),
        permissionList: [
          { email: EDITOR, write: true },
          { email: VIEWER, write: false },
        ],
        ...options,
      } as never,
    })
    for (const mailName of ['editor', 'viewer', 'stranger']) {
      await dbHandler.insertUser({ agencyId: agency._id, mailName })
    }
    return form
  }
  type Form = Awaited<ReturnType<typeof insertForm>>

  const setUp = (form: Form, more: object = {}) =>
    TablesPrefill.create({
      _id: form._id,
      prefillId: PREFILL_ID,
      setUpBy: EDITOR,
      setUpAt: new Date('2026-01-02T03:04:05.000Z'),
      ...more,
    } as never)

  /** What Tables answers by the type of request, or the status. */
  const answerWith = (answers: Record<string, object | number>) =>
    tables.answerWith((req, res) => {
      const answer = answers[JSON.parse(req.body).type] ?? 500
      return typeof answer === 'number'
        ? res.status(answer).end()
        : res.json(answer)
    })

  const login = (email: string) => createAuthedSession(email, supertest(app))
  const path = (form: Form, rest = '') =>
    `/admin/forms/${form._id}/tables/prefill${rest}`
  const read = (session: Session, form: Form) => session.get(path(form))
  const save = (session: Session, form: Form, body: object = CHOICE) =>
    session.post(path(form)).send(body)
  const remove = (session: Session, form: Form, prefillId = PREFILL_ID) =>
    session.post(path(form, '/remove')).send({ prefillId })

  const expectSigned = (form: Form) => {
    for (const { headers, rawBody, body } of tables.received) {
      const formId = String(form._id)
      expect(body.form).toEqual({ id: formId, title: saveExample.form.title })
      const signature = String(headers['x-formsg-signature'])
      expect(signature).toBe(
        createTablesSignatureHeader({
          url: new URL('/api/formsg/prefill', tables.url).href,
          submissionId: formId,
          formId,
          time: Number(/t=(\d+)/.exec(signature)![1]),
          body: Buffer.from(rawBody),
          secretKey: webhooksAndVerifiedContentConfig.signingSecretKey,
        }),
      )
    }
  }

  describe('who can use it', () => {
    it.each([VIEWER, 'stranger@test.gov.sg'])(
      'should refuse %s, who cannot edit the form',
      async (email) => {
        const form = await insertForm()
        await setUp(form)
        const session = await login(email)

        for (const response of [
          await read(session, form),
          await session.get(path(form, '/options')),
          await session.get(path(form, `/options/${TABLE.id}`)),
          await save(session, form),
          await remove(session, form),
        ]) {
          expect(response.status).toBe(403)
        }
        expect(tables.received).toHaveLength(0)
        expect(await TablesPrefill.findById(form._id).lean()).toMatchObject({
          prefillId: PREFILL_ID,
        })
      },
    )

    it('should refuse someone who is not logged in', async () => {
      const form = await insertForm()

      expect((await read(supertest(app), form)).status).toBe(401)
      expect((await save(supertest(app), form)).status).toBe(401)
      expect((await remove(supertest(app), form)).status).toBe(401)
      expect(tables.received).toHaveLength(0)
    })

    it('should not exist when the flag is off', async () => {
      const form = await insertForm()
      const session = await login(EDITOR)
      isFlagOn = false

      expect((await read(session, form)).status).toBe(404)
      expect((await save(session, form)).status).toBe(404)
      expect(tables.received).toHaveLength(0)
    })
  })

  describe('lists', () => {
    it('should list what Tables shows to this person', async () => {
      const form = await insertForm()
      answerWith({ tables: tablesExample, columns: columnsExample })
      const session = await login(EDITOR)

      const listed = await session.get(path(form, '/options'))
      const columns = await session.get(path(form, `/options/${TABLE.id}`))

      expect(listed.body).toEqual([TABLE])
      expect(columns.body).toEqual(columnsExample.columns)
      expect(tables.received.map(({ body }) => body)).toEqual([
        expect.objectContaining({ version: 1, type: 'tables', by: EDITOR }),
        expect.objectContaining({
          version: 1,
          type: 'columns',
          by: EDITOR,
          tableId: TABLE.id,
        }),
      ])
      expectSigned(form)
    })

    it('should say when Tables does not know or answer', async () => {
      const form = await insertForm()
      const session = await login(EDITOR)
      answerWith({ tables: 503, columns: 404 })

      expect((await session.get(path(form, '/options'))).status).toBe(503)
      expect(
        (await session.get(path(form, `/options/${TABLE.id}`))).status,
      ).toBe(404)
    })
  })

  describe('POST /:formId/tables/prefill', () => {
    it('should set it up as in the shared example', async () => {
      const form = await insertForm()
      answerWith({ save: { prefillId: PREFILL_ID }, read: readExample })

      const response = await save(await login(EDITOR), form)

      expect(response.status).toBe(200)
      expect(response.body).toEqual({
        usesSingpass: true,
        canSetUp: true,
        prefill: {
          prefillId: PREFILL_ID,
          setUpBy: EDITOR,
          setUpAt: expect.any(String),
          onSubmit: 'add',
          details: {
            table: TABLE,
            matchColumn: readExample.prefill.matchColumn,
            fields: readExample.prefill.fields,
          },
        },
      })
      expect(tables.received[0].body).toEqual({
        ...saveExample,
        form: { ...saveExample.form, id: String(form._id) },
        // Never one that the browser sends.
        by: EDITOR,
      })
      expectSigned(form)
      // Nothing about the table is kept here.
      const stored = await TablesPrefill.findById(form._id).lean()
      expect(omit(stored, '__v')).toEqual({
        _id: form._id,
        prefillId: PREFILL_ID,
        setUpBy: EDITOR,
        setUpAt: expect.any(Date),
      })
    })

    it('should replace the one before, also one that was removed', async () => {
      const form = await insertForm()
      await setUp(form, { prefillId: 'before', removedBy: OWNER })
      answerWith({ save: { prefillId: PREFILL_ID }, read: readExample })

      const response = await save(await login(OWNER), form)

      expect(response.body.prefill).toMatchObject({
        prefillId: PREFILL_ID,
        setUpBy: OWNER,
      })
      const stored = await TablesPrefill.find().lean()
      expect(stored).toHaveLength(1)
      expect(stored[0]).not.toHaveProperty('removedBy')
    })

    it.each([
      [404, 404],
      [412, 409],
      [500, 503],
      [503, 503],
    ])(
      'should keep the one before when Tables answers %i',
      async (status, expected) => {
        const form = await insertForm()
        await setUp(form, { prefillId: 'before' })
        answerWith({ save: status })

        expect((await save(await login(EDITOR), form)).status).toBe(expected)
        expect(await TablesPrefill.findById(form._id).lean()).toMatchObject({
          prefillId: 'before',
        })
      },
    )

    it('should refuse questions that cannot be filled in', async () => {
      const form = await insertForm({
        form_fields: [
          generateDefaultField(BasicField.Email, {
            _id: CHOICE.fields[0].questionId,
          }),
        ],
      })
      const session = await login(EDITOR)
      const [field] = CHOICE.fields

      expect(
        (await save(session, form, { ...CHOICE, fields: [field] })).status,
      ).toBe(409)
      for (const body of [
        { ...CHOICE, fields: [] },
        { ...CHOICE, fields: [field, field] },
        { ...CHOICE, by: OWNER },
        { ...CHOICE, tableId: undefined },
      ]) {
        expect((await save(session, form, body)).status).toBe(400)
      }
      expect(tables.received).toHaveLength(0)
    })

    it.each([FormAuthType.NIL, FormAuthType.CP])(
      'should refuse a form with login type %s',
      async (authType) => {
        const form = await insertForm({ authType })

        expect((await save(await login(EDITOR), form)).status).toBe(409)
        expect(tables.received).toHaveLength(0)
      },
    )
  })

  describe('when a response updates a row', () => {
    const UPDATE = { ...CHOICE, onSubmit: 'update' }
    const payments = {
      payments_field: { enabled: true },
      payments_channel: { channel: PaymentChannel.Stripe },
    }
    const readUpdating = (more: object = {}) => ({
      prefill: { ...readExample.prefill, onSubmit: 'update', ...more },
    })

    it('should set it up as in the shared example', async () => {
      const form = await insertForm()
      answerWith({
        save: { prefillId: PREFILL_ID, onSubmit: 'update' },
        read: readUpdating(),
      })

      const response = await save(await login(EDITOR), form, UPDATE)

      expect(response.body.prefill).toMatchObject({ onSubmit: 'update' })
      expect(response.body.prefill).not.toHaveProperty('hasUpdateProblem')
      expect(tables.received[0].body).toEqual({
        ...updateExample,
        form: { ...updateExample.form, id: String(form._id) },
        by: EDITOR,
      })
      expect(await TablesPrefill.findById(form._id).lean()).toMatchObject({
        isUpdating: true,
      })
    })

    it('should believe only what Tables confirms', async () => {
      const form = await insertForm()
      await setUp(form, { isUpdating: true })
      // An older version, which knows nothing of updates.
      answerWith({ save: { prefillId: PREFILL_ID }, read: readExample })

      const response = await save(await login(EDITOR), form, UPDATE)

      expect(response.body.prefill.onSubmit).toBe('add')
      expect(await TablesPrefill.findById(form._id).lean()).not.toHaveProperty(
        'isUpdating',
      )
    })

    it('should say when responses do not go to the table any more', async () => {
      const form = await insertForm()
      await setUp(form, { isUpdating: true })
      answerWith({ read: readUpdating({ updateProblem: 'responses' }) })

      const response = await read(await login(EDITOR), form)

      expect(response.body.prefill).toMatchObject({
        onSubmit: 'update',
        hasUpdateProblem: true,
      })
      expect(response.body.prefill).not.toHaveProperty('problem')
    })

    it('should offer it only for a table that gets responses', async () => {
      const [table] = tablesExample.tables
      const other = { ...table, id: 'other' }
      answerWith({
        tables: { tables: [{ ...table, getsResponses: true }, other] },
      })
      const form = await insertForm()
      const session = await login(EDITOR)

      const response = await session.get(path(form, '/options'))

      expect(response.body).toEqual([
        { ...TABLE, getsResponses: true },
        { ...TABLE, id: 'other' },
      ])
    })

    it.each([
      ['takes payments', payments],
      [
        'has many respondents and does not check who submits it',
        { responseMode: FormResponseMode.Multirespondent },
      ],
    ])('should refuse a form that %s', async (_, options) => {
      const form = await insertForm()
      await mongoose.connection
        .collection('forms')
        .updateOne({ _id: form._id }, { $set: options })
      await setUp(form, { isUpdating: true })
      answerWith({
        tables: {
          tables: [{ ...tablesExample.tables[0], getsResponses: true }],
        },
        read: readUpdating(),
      })
      const session = await login(EDITOR)

      expect((await save(session, form, UPDATE)).status).toBe(409)
      expect(tables.received).toHaveLength(0)
      expect((await session.get(path(form, '/options'))).body).toEqual([TABLE])
      expect((await read(session, form)).body.prefill.hasUpdateProblem).toBe(
        true,
      )
    })

    it('should refuse anything else', async () => {
      const form = await insertForm()

      const response = await save(await login(EDITOR), form, {
        ...CHOICE,
        onSubmit: 'replace',
      })

      expect(response.status).toBe(400)
    })
  })

  describe('GET /:formId/tables/prefill', () => {
    const problemOf = async (session: Session, form: Form) =>
      ((await read(session, form)).body as TablesPrefillDto).prefill?.problem

    it('should answer without one', async () => {
      const form = await insertForm({ authType: FormAuthType.NIL })

      const response = await read(await login(EDITOR), form)

      expect(response.body).toEqual({ usesSingpass: false, canSetUp: true })
      expect(tables.received).toHaveLength(0)
    })

    it('should name nothing in a database that this person cannot edit', async () => {
      const form = await insertForm()
      await setUp(form)
      answerWith({ read: { prefill: { id: PREFILL_ID } } })

      const response = await read(await login(OWNER), form)

      expect(tables.received[0].body.by).toBe(OWNER)
      expect(response.body.prefill).toEqual({
        prefillId: PREFILL_ID,
        setUpBy: EDITOR,
        setUpAt: '2026-01-02T03:04:05.000Z',
        onSubmit: 'add',
      })
    })

    it('should say why the form opens blank', async () => {
      const form = await insertForm()
      await setUp(form)
      const session = await login(OWNER)

      answerWith({ read: 503 })
      expect(await problemOf(session, form)).toBe('unknown')
      answerWith({ read: { prefill: null } })
      expect(await problemOf(session, form)).toBe('missing')
      answerWith({ read: { prefill: { id: 'another' } } })
      expect(await problemOf(session, form)).toBe('missing')
      answerWith({
        read: { prefill: { id: PREFILL_ID, problem: 'matchColumn' } },
      })
      expect(await problemOf(session, form)).toBe('matchColumn')

      await TablesPrefill.updateOne({}, { setUpBy: VIEWER })
      answerWith({ read: { prefill: { id: PREFILL_ID } } })
      expect(await problemOf(session, form)).toBe('access')
    })
  })

  describe('POST /:formId/tables/prefill/remove', () => {
    it('should stop it and tell Tables', async () => {
      const form = await insertForm()
      await setUp(form)
      answerWith({ remove: 204 })

      const response = await remove(await login(OWNER), form)

      expect(response.body).toEqual({ usesSingpass: true, canSetUp: true })
      expect(tables.received[0].body).toMatchObject({
        type: 'remove',
        by: OWNER,
        prefillId: PREFILL_ID,
      })
      expectSigned(form)
      expect(await TablesPrefill.countDocuments()).toBe(0)
    })

    it('should stop it at once and tell Tables later', async () => {
      const form = await insertForm()
      await setUp(form)
      const session = await login(OWNER)
      answerWith({ remove: 503 })

      expect((await remove(session, form)).body).not.toHaveProperty('prefill')
      expect(await TablesPrefill.findById(form._id).lean()).toMatchObject({
        removedBy: OWNER,
      })

      answerWith({ remove: 204 })
      expect((await read(session, form)).body).not.toHaveProperty('prefill')
      expect(await TablesPrefill.countDocuments()).toBe(0)
    })

    it('should not stop a newer one', async () => {
      const form = await insertForm()
      await setUp(form)
      answerWith({ read: readExample })

      const response = await remove(await login(OWNER), form, 'before')

      expect(response.body.prefill.prefillId).toBe(PREFILL_ID)
      expect(await TablesPrefill.countDocuments()).toBe(1)
    })
  })

  it('should stay when the form is disconnected from its database', async () => {
    const form = await insertForm()
    await setUp(form)
    await TablesConnection.create({
      _id: form._id,
      connectionId: 'connection',
      database: { id: 'database', name: 'Responses' },
      connectedBy: OWNER,
      connectedAt: new Date(),
    })

    const session = await login(OWNER)
    await session
      .post(`/admin/forms/${form._id}/tables/disconnect`)
      .send({ connectionId: 'connection' })

    expect(await TablesConnection.countDocuments()).toBe(0)
    expect(await TablesPrefill.countDocuments()).toBe(1)
  })
})
