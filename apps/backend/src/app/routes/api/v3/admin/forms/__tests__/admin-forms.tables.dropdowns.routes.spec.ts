import { createAuthedSession } from '__tests__/integration/helpers/express-auth'
import { setupApp } from '__tests__/integration/helpers/express-setup'
import { generateDefaultField } from '__tests__/unit/backend/helpers/generate-form-data'
import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import {
  BasicField,
  FormResponseMode,
  LogicConditionState,
  LogicIfValue,
  LogicType,
  WorkflowType,
} from 'formsg-shared/types'
import { omit, pick } from 'lodash'
import mongoose from 'mongoose'
import supertest, { Session } from 'supertest-session'

import { webhooksAndVerifiedContentConfig } from 'src/app/config/features/webhook-verified-content.config'
import getFormModel from 'src/app/models/form.server.model'
import getTablesDropdownModel from 'src/app/models/tables_dropdown.server.model'
import listExample from 'src/app/modules/tables/__tests__/examples/options-list.json'
import readExample from 'src/app/modules/tables/__tests__/examples/options-read.json'
import saveExample from 'src/app/modules/tables/__tests__/examples/options-save.json'
import savedExample from 'src/app/modules/tables/__tests__/examples/options-saved.json'
import {
  setTablesUrl,
  startFakeTables,
  waitUntil,
  withFlag,
} from 'src/app/modules/tables/__tests__/tables.helpers'
import {
  digestOptions,
  toDropdownId,
} from 'src/app/modules/tables/tables.dropdown.options'
import { createTablesSignatureHeader } from 'src/app/modules/tables/tables.signature'

import { AdminFormsRouter } from '../admin-forms.routes'

jest.mock('src/app/modules/spcp/spcp.oidc.client.ts')

const FormModel = getFormModel(mongoose)
const TablesDropdown = getTablesDropdownModel(mongoose)

const OWNER = 'owner@test.gov.sg'
const EDITOR = 'editor@test.gov.sg'
const VIEWER = 'viewer@test.gov.sg'
const FIELD = saveExample.questionId
const OTHER_FIELD = '6a0000000000000000000106'
const TYPED = ['Typed', 'By hand']
const CHOICE = pick(saveExample, ['tableId', 'columnId', 'acceptsPublic'])
const DETAILS = {
  table: {
    id: readExample.table.id,
    name: readExample.table.name,
    databaseName: readExample.table.database.name,
  },
  column: readExample.column,
}

let isFlagOn = true
const app = withFlag(
  setupApp('/admin/forms', AdminFormsRouter, { setupWithAuth: true }),
  () => isFlagOn,
)

describe('admin-form.tables.dropdowns.routes', () => {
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

  const dropdown = (more: object = {}) =>
    generateDefaultField(BasicField.Dropdown, {
      _id: FIELD,
      title: 'Place',
      fieldOptions: TYPED,
      ...more,
    } as never)
  const insertForm = async (
    options: object = {},
    insert:
      | 'insertEncryptForm'
      | 'insertMultirespondentForm' = 'insertEncryptForm',
  ) => {
    const { agency, form } = await dbHandler[insert]({
      mailName: 'owner',
      formOptions: {
        title: saveExample.form.title,
        form_fields: [
          dropdown(),
          generateDefaultField(BasicField.ShortText, { _id: OTHER_FIELD }),
        ],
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
  type Form = { _id?: unknown }

  /** A dropdown that has the list of the shared example. */
  const insertFromTables = async (source: object = {}, options?: object) => {
    const form = await insertForm({
      form_fields: [
        dropdown({ fieldOptions: savedExample.options }),
        generateDefaultField(BasicField.ShortText, { _id: OTHER_FIELD }),
      ],
      ...options,
    })
    await TablesDropdown.create({
      _id: toDropdownId(form._id, FIELD),
      fieldId: FIELD,
      sourceId: savedExample.sourceId,
      setUpBy: EDITOR,
      setUpAt: new Date('2026-01-02T03:04:05.000Z'),
      version: savedExample.version,
      listDigest: digestOptions(savedExample.options),
      checkAfter: new Date(Date.now() + 60 * 60 * 1000),
      refreshedAt: new Date('2026-01-02T03:04:05.000Z'),
      removed: [],
      ...source,
    } as never)
    return form
  }

  const answerWith = (answers: Record<string, object | number>) =>
    tables.answerWith((req, res) => {
      const answer = answers[JSON.parse(req.body).type] ?? 500
      return typeof answer === 'number'
        ? res.status(answer).end()
        : res.json(answer)
    })

  const login = (email: string) => createAuthedSession(email, supertest(app))
  const path = (form: Form, rest = '', field = FIELD) =>
    `/admin/forms/${form._id}/tables/dropdowns/${field}${rest}`
  const read = (session: Session, form: Form) => session.get(path(form))
  const save = (session: Session, form: Form, body: object = CHOICE) =>
    session.post(path(form)).send(body)
  const remove = (
    session: Session,
    form: Form,
    sourceId = savedExample.sourceId,
  ) => session.post(path(form, '/remove')).send({ sourceId })

  const stored = () => TablesDropdown.findOne().lean()
  const savedField = async ({ _id }: Form) => {
    const form = await FormModel.findById(_id).lean()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return form!.form_fields![0] as any
  }
  const asked = (type: string) =>
    tables.received.filter(({ body }) => body.type === type)

  describe('who can use it', () => {
    it.each([VIEWER, 'stranger@test.gov.sg'])(
      'should refuse %s, who cannot edit the form',
      async (email) => {
        const form = await insertFromTables()
        const session = await login(email)

        for (const response of [
          await read(session, form),
          await save(session, form),
          await remove(session, form),
        ]) {
          expect(response.status).toBe(403)
        }
        expect(tables.received).toHaveLength(0)
        expect(await stored()).not.toHaveProperty('endedBy')
      },
    )

    it('should refuse someone who is not logged in', async () => {
      const form = await insertForm()

      expect((await read(supertest(app), form)).status).toBe(401)
      expect((await save(supertest(app), form)).status).toBe(401)
      expect((await remove(supertest(app), form)).status).toBe(401)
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

  describe('choosing a column', () => {
    it('should fill the dropdown as in the shared example', async () => {
      const form = await insertForm()
      answerWith({ save: savedExample, read: readExample })

      const response = await save(await login(EDITOR), form)

      expect(response.status).toBe(200)
      expect(response.body).toEqual({
        canSetUp: true,
        isUsedForRouting: false,
        field: {
          fieldOptions: savedExample.options,
          fieldOptionsTranslations: [],
        },
        source: {
          sourceId: savedExample.sourceId,
          setUpBy: EDITOR,
          setUpAt: expect.any(String),
          refreshedAt: expect.any(String),
          missingInLogic: [],
          details: DETAILS,
        },
      })
      expect((await savedField(form)).fieldOptions).toEqual(
        savedExample.options,
      )
      const [{ body, rawBody, headers }] = tables.received
      expect(body).toEqual({
        ...saveExample,
        form: { ...saveExample.form, id: String(form._id) },
        // Never one that the browser sends.
        by: EDITOR,
      })
      const signature = String(headers['x-formsg-signature'])
      expect(signature).toBe(
        createTablesSignatureHeader({
          url: new URL('/api/formsg/options', tables.url).href,
          submissionId: String(form._id),
          formId: String(form._id),
          time: Number(/t=(\d+)/.exec(signature)![1]),
          body: Buffer.from(rawBody),
          secretKey: webhooksAndVerifiedContentConfig.signingSecretKey,
        }),
      )
      // Who accepted it and when, and nothing about the table.
      expect(omit(await stored(), '__v')).toEqual({
        _id: toDropdownId(form._id, FIELD),
        fieldId: FIELD,
        sourceId: savedExample.sourceId,
        setUpBy: EDITOR,
        setUpAt: expect.any(Date),
        version: savedExample.version,
        listDigest: expect.any(String),
        checkAfter: expect.any(Date),
        refreshedAt: expect.any(Date),
        removed: TYPED.map((value) => ({
          value,
          removedAt: expect.any(Date),
        })),
      })
    })

    it('should need each choice to be accepted', async () => {
      const form = await insertForm()
      const session = await login(EDITOR)

      for (const body of [
        omit(CHOICE, 'acceptsPublic'),
        { ...CHOICE, acceptsPublic: false },
        { ...CHOICE, acceptsPersonal: false },
        { ...CHOICE, by: OWNER },
        { ...CHOICE, columnId: undefined },
      ]) {
        expect((await save(session, form, body)).status).toBe(400)
      }
      expect(tables.received).toHaveLength(0)
    })

    it('should pass on that personal data was accepted', async () => {
      const form = await insertForm()
      const session = await login(EDITOR)
      answerWith({ save: { problem: 'personal' } })

      const refused = await save(session, form)
      expect(refused.status).toBe(422)
      expect(refused.body).toEqual({ message: 'personal' })
      expect((await savedField(form)).fieldOptions).toEqual(TYPED)
      expect(await stored()).toBeNull()

      answerWith({ save: savedExample, read: readExample })
      const accepted = { ...CHOICE, acceptsPersonal: true }
      expect((await save(session, form, accepted)).status).toBe(200)
      expect(asked('save')[1].body).toMatchObject({ acceptsPersonal: true })
    })

    it.each([
      [404, 404],
      [412, 409],
      [429, 503],
      [500, 503],
    ])(
      'should keep the one before when Tables answers %i',
      async (status, expected) => {
        const form = await insertFromTables()
        answerWith({ save: status })

        expect((await save(await login(EDITOR), form)).status).toBe(expected)
        expect(await stored()).toMatchObject({
          sourceId: savedExample.sourceId,
        })
        expect((await savedField(form)).fieldOptions).toEqual(
          savedExample.options,
        )
      },
    )

    it('should refuse a field that is no dropdown of its own', async () => {
      const form = await insertForm()
      const session = await login(EDITOR)

      for (const field of [OTHER_FIELD, '6a0000000000000000000999']) {
        const response = await session.post(path(form, '', field)).send(CHOICE)
        expect(response.status).toBe(404)
        expect((await session.get(path(form, '', field))).status).toBe(404)
      }
      expect(tables.received).toHaveLength(0)
    })

    it.each([
      [
        'its options name recipients',
        {
          form_fields: [
            dropdown({ optionsToRecipientsMap: { Typed: ['a@test.gov.sg'] } }),
          ],
        },
      ],
      [
        'a step waits for it',
        {
          workflow: [
            {
              workflow_type: WorkflowType.Conditional,
              conditional_field: FIELD,
              edit: [],
            },
          ],
        },
      ],
    ])('should refuse a field if %s', async (_, options) => {
      const form = await insertForm(options, 'insertMultirespondentForm')
      const session = await login(OWNER)

      expect((await read(session, form)).body.isUsedForRouting).toBe(true)
      expect((await save(session, form)).status).toBe(409)
      expect(tables.received).toHaveLength(0)
    })
  })

  describe('reading', () => {
    it('should name the table only if Tables does', async () => {
      const form = await insertFromTables()
      const session = await login(OWNER)

      answerWith({ read: {} })
      expect((await read(session, form)).body.source).not.toHaveProperty(
        'details',
      )
      answerWith({ read: { table: readExample.table } })
      expect((await read(session, form)).body.source.details).toEqual({
        table: DETAILS.table,
      })
      answerWith({ read: 503 })
      expect((await read(session, form)).body.field.fieldOptions).toEqual(
        savedExample.options,
      )
    })

    it('should say why the last list is kept', async () => {
      const form = await insertFromTables({ problem: 'tooMany' })
      const session = await login(OWNER)
      expect((await read(session, form)).body.source.problem).toBe('tooMany')

      await FormModel.updateOne(
        { _id: form._id },
        { permissionList: [{ email: EDITOR, write: false }] },
      )
      expect((await read(session, form)).body.source.problem).toBe('access')
    })

    it('should name the options that only logic still has', async () => {
      const condition = (
        value: string | string[],
        ifValueType: LogicIfValue,
      ) => ({
        field: FIELD,
        state: LogicConditionState.Either,
        value,
        ifValueType,
      })
      const form = await insertFromTables(
        {},
        {
          form_logics: [
            {
              logicType: LogicType.ShowFields,
              show: [OTHER_FIELD],
              conditions: [
                condition(['Hall 2', 'Hall 9'], LogicIfValue.MultiSelect),
              ],
            },
          ],
        },
      )

      const { body } = await read(await login(EDITOR), form)

      expect(body.source.missingInLogic).toEqual(['Hall 9'])
    })

    it('should refresh when an editor opens the form', async () => {
      const form = await insertFromTables({ checkAfter: new Date(0) })
      answerWith({ list: listExample })
      const session = await login(VIEWER)

      const { body } = await session.get(`/admin/forms/${form._id}`)

      expect(body.form.form_fields[0].fieldOptions).toEqual(listExample.options)
      await TablesDropdown.updateOne({}, { checkAfter: new Date(0) })
      answerWith({ list: { options: ['Newer'], version: 'v' } })
      const preview = await session.get(`/admin/forms/${form._id}/preview`)
      expect(preview.body.form.form_fields[0].fieldOptions).toEqual(['Newer'])
    })
  })

  describe('stopping', () => {
    it('should keep the options and tell Tables', async () => {
      const form = await insertFromTables()
      answerWith({ remove: 204 })
      const session = await login(OWNER)

      const response = await remove(session, form)

      expect(response.status).toBe(200)
      expect(response.body).toEqual({
        canSetUp: true,
        isUsedForRouting: false,
        field: {
          fieldOptions: savedExample.options,
          fieldOptionsTranslations: [],
        },
      })
      expect(asked('remove')[0].body).toMatchObject({
        by: OWNER,
        questionId: FIELD,
        sourceId: savedExample.sourceId,
      })
      expect((await savedField(form)).fieldOptions).toEqual(
        savedExample.options,
      )
      await read(session, form)
      expect(asked('remove')).toHaveLength(1)
    })

    it('should tell Tables later if it did not answer', async () => {
      const form = await insertFromTables()
      answerWith({ remove: 503 })
      const session = await login(EDITOR)
      expect((await remove(session, form)).body).not.toHaveProperty('source')

      answerWith({ remove: 204 })
      expect((await read(session, form)).body).not.toHaveProperty('source')
      await read(session, form)

      expect(asked('remove')).toHaveLength(2)
    })

    it('should leave a newer one alone', async () => {
      const form = await insertFromTables({ sourceId: 'newer' })

      const { body } = await remove(await login(EDITOR), form)

      expect(body.source.sourceId).toBe('newer')
    })

    it.each(['one question', 'several questions'])(
      'should stop when someone deletes %s',
      async (deleted) => {
        const form = await insertFromTables()
        answerWith({ remove: 204 })
        const session = await login(EDITOR)
        const fields = `/admin/forms/${form._id}/fields`

        const response = await (deleted === 'one question'
          ? session.delete(`${fields}/${FIELD}`)
          : session
              .post(`${fields}/delete`)
              .send({ fieldIds: [FIELD, OTHER_FIELD] }))

        expect(response.status).toBe(204)
        await waitUntil(async () => (await stored())!.isTablesTold)
        expect(await stored()).toMatchObject({ endedBy: EDITOR })
      },
    )
  })

  describe('editing the question', () => {
    const edit = (session: Session, form: Form, more: object) =>
      session
        .put(`/admin/forms/${form._id}/fields/${FIELD}`)
        .send({ ...dropdown(more), _id: FIELD })

    it('should keep the list from Tables and save the rest', async () => {
      const form = await insertFromTables()

      const { status, body } = await edit(await login(EDITOR), form, {
        title: 'Where',
        fieldOptions: ['An older list'],
      })

      expect(status).toBe(200)
      expect(body).toMatchObject({
        title: 'Where',
        fieldOptions: savedExample.options,
      })
    })

    it('should give a copy of the form the options and not the source', async () => {
      const form = await insertFromTables()
      const session = await login(OWNER)

      const { body: copy } = await session
        .post(`/admin/forms/${form._id}/duplicate`)
        .send({
          title: 'Copy of the form',
          emails: [],
          responseMode: FormResponseMode.Encrypt,
          publicKey: 'publicKey',
        })

      expect((await savedField(copy)).fieldOptions).toEqual(
        savedExample.options,
      )
      const { body } = await session.get(
        path(copy, '', String((await savedField(copy))._id)),
      )
      expect(body).not.toHaveProperty('source')
      expect(await TablesDropdown.countDocuments()).toBe(1)
    })

    it('should take the options as they are after it was stopped', async () => {
      const form = await insertFromTables({ endedBy: EDITOR })

      const { body } = await edit(await login(EDITOR), form, {
        fieldOptions: ['Typed'],
      })

      expect(body.fieldOptions).toEqual(['Typed'])
    })

    it('should not let its options decide who gets a step', async () => {
      const form = await insertFromTables()

      const response = await (await login(EDITOR))
        .put(
          `/admin/forms/${form._id}/fields/${FIELD}/options-to-recipients-map`,
        )
        .send({
          fieldOptions: savedExample.options,
          optionsToRecipientsMap: Object.fromEntries(
            savedExample.options.map((option) => [option, ['a@test.gov.sg']]),
          ),
        })

      expect(response.status).toBe(400)
      expect(response.body.message).toContain('come from Tables')
    })
  })
})
