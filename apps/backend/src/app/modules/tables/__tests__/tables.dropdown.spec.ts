import { setupApp } from '__tests__/integration/helpers/express-setup'
import { generateDefaultField } from '__tests__/unit/backend/helpers/generate-form-data'
import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { ObjectId } from 'bson'
import { MULTIRESPONDENT_FORM_SUBMISSION_VERSION } from 'formsg-shared/constants'
import {
  BasicField,
  FormAuthType,
  FormStatus,
  TablesDropdownProblem,
} from 'formsg-shared/types'
import mongoose from 'mongoose'
import supertest from 'supertest-session'

import { aws } from 'src/app/config/config'
import getFormModel from 'src/app/models/form.server.model'
import getTablesConnectionModel from 'src/app/models/tables_connection.server.model'
import getTablesDropdownModel from 'src/app/models/tables_dropdown.server.model'
import { PublicFormsRouter } from 'src/app/routes/api/v3/forms/public-forms.routes'

import { digestOptions, toDropdownId } from '../tables.dropdown.options'

import listExample from './examples/options-list.json'
import listRequestExample from './examples/options-list-request.json'
import savedExample from './examples/options-saved.json'
import {
  captureLogs,
  setTablesUrl,
  startFakeTables,
  waitUntil,
  withFlag,
} from './tables.helpers'

jest.mock('src/app/modules/spcp/spcp.oidc.client')
jest.mock('src/app/modules/myinfo/fapi/myinfo.fapi.service')
jest.mock('nodemailer', () => {
  const sendMail = jest.fn().mockResolvedValue(true)
  return { createTransport: jest.fn().mockReturnValue({ sendMail }) }
})
// Long, so that only the test of a slow answer reaches it.
const mockWait = { ms: 60_000 }
jest.mock('src/app/modules/tables/tables.constants', () => ({
  ...jest.requireActual('src/app/modules/tables/tables.constants'),
  get TABLES_REFRESH_WAIT_MS() {
    return mockWait.ms
  },
}))

const FormModel = getFormModel(mongoose)
const TablesConnection = getTablesConnectionModel(mongoose)
const TablesDropdown = getTablesDropdownModel(mongoose)

const EDITOR = 'editor@test.gov.sg'
const FIELD = listRequestExample.questionId
const OLD = savedExample.options
const NEW = listExample.options
const HOUR_MS = 60 * 60 * 1000
const LAST_EDITED = new Date('2026-01-02T03:04:05.000Z')

let isFlagOn = true
const app = withFlag(setupApp('/forms', PublicFormsRouter), () => isFlagOn)

describe('options that come from Tables', () => {
  let tables: Awaited<ReturnType<typeof startFakeTables>>
  let logs: ReturnType<typeof captureLogs>

  beforeAll(async () => {
    await dbHandler.connect()
    tables = await startFakeTables()
    logs = captureLogs()
  })
  beforeEach(() => {
    isFlagOn = true
    mockWait.ms = 60_000
    setTablesUrl(tables.url)
    tables.answerWith((_req, res) => res.json(listExample))
  })
  afterEach(async () => {
    tables.reset()
    logs.lines.length = 0
    await dbHandler.clearDatabase()
    jest.restoreAllMocks()
  })
  afterAll(async () => {
    logs.stop()
    setTablesUrl('')
    await tables.stop()
    await dbHandler.closeDatabase()
  })

  const dropdownField = (more: object = {}) =>
    generateDefaultField(BasicField.Dropdown, {
      _id: FIELD,
      title: 'Place',
      required: false,
      fieldOptions: OLD,
      ...more,
    } as never)
  const insertForm = async (
    options: object = {},
    source: object = {},
    insert:
      | 'insertEncryptForm'
      | 'insertMultirespondentForm' = 'insertEncryptForm',
  ) => {
    const { form } = await dbHandler[insert]({
      formId: new ObjectId(listRequestExample.form.id) as never,
      formOptions: {
        title: listRequestExample.form.title,
        status: FormStatus.Public,
        hasCaptcha: false,
        authType: FormAuthType.NIL,
        form_fields: [dropdownField()],
        permissionList: [{ email: EDITOR, write: true }],
        ...options,
      } as never,
    })
    await FormModel.updateOne(
      { _id: form._id },
      { lastModified: LAST_EDITED },
      { timestamps: false },
    )
    await TablesDropdown.create({
      _id: toDropdownId(form._id, FIELD),
      fieldId: FIELD,
      sourceId: savedExample.sourceId,
      setUpBy: EDITOR,
      setUpAt: new Date(),
      version: savedExample.version,
      listDigest: digestOptions(OLD),
      checkAfter: new Date(0),
      refreshedAt: new Date(0),
      removed: [],
      ...source,
    } as never)
    return form
  }
  type Form = { _id?: unknown }

  const open = async ({ _id }: Form): Promise<string[]> => {
    const response = await supertest(app).get(`/forms/${_id}`)
    expect(response.status).toBe(200)
    return response.body.form.form_fields[0].fieldOptions
  }
  const saved = async ({ _id }: Form) => {
    const form = await FormModel.findById(_id).lean()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return { form, field: form!.form_fields![0] as any }
  }
  const source = () => TablesDropdown.findOne().lean()
  const makeDue = () =>
    TablesDropdown.updateOne({}, { checkAfter: new Date(0) })
  const asked = () => tables.received.map(({ body }) => body)

  describe('refresh', () => {
    it('should show and save the shared example to who opens the form', async () => {
      const form = await insertForm()

      expect(await open(form)).toEqual(NEW)

      expect(asked()).toEqual([listRequestExample])
      const { form: stored, field } = await saved(form)
      expect(field.fieldOptions).toEqual(NEW)
      // Nobody edited it.
      expect(stored!.lastModified).toEqual(LAST_EDITED)
      expect(await source()).toMatchObject({
        version: listExample.version,
        refreshedAt: expect.any(Date),
      })
    })

    it('should ask once for everyone who opens the form together', async () => {
      const form = await insertForm()

      await Promise.all(Array.from({ length: 10 }, () => open(form)))
      expect(await open(form)).toEqual(NEW)

      expect(asked()).toHaveLength(1)
    })

    it('should say which list it has, and keep it if that is the same', async () => {
      const form = await insertForm()
      tables.answerWith((_req, res) =>
        res.json({ version: savedExample.version }),
      )

      expect(await open(form)).toEqual(OLD)

      expect((await source())!.refreshedAt.getTime()).toBeGreaterThan(0)
    })

    it('should ask for the whole list if the options were changed since', async () => {
      const form = await insertForm({
        form_fields: [dropdownField({ fieldOptions: ['By hand'] })],
      })

      expect(await open(form)).toEqual(NEW)

      expect(asked()[0]).not.toHaveProperty('known')
    })

    it('should keep each translation with its option', async () => {
      const translated = (translation: string[]) =>
        dropdownField({
          fieldOptionsTranslations: [{ language: 'zh-SG', translation }],
        })
      const form = await insertForm({
        form_fields: [translated(['二', '十', '主'])],
      })
      tables.answerWith((_req, res) =>
        res.json({ options: ['Main stage', 'New', 'Hall 2'], version: 'v' }),
      )

      await open(form)

      expect((await saved(form)).field.fieldOptionsTranslations).toEqual([
        expect.objectContaining({
          language: 'zh-SG',
          translation: ['主', 'New', '二'],
        }),
      ])
    })

    it('should not keep someone waiting for a slow answer', async () => {
      mockWait.ms = 20
      const form = await insertForm()
      let answer = () => {}
      tables.answerWith((_req, res) => {
        answer = () => res.json(listExample)
      })

      expect(await open(form)).toEqual(OLD)

      await waitUntil(() => tables.received.length)
      answer()
      await waitUntil(async () => {
        const { field } = await saved(form)
        return field.fieldOptions.length === NEW.length
      })
      expect(await open(form)).toEqual(NEW)
      expect(asked()).toHaveLength(1)
    })

    it.each<[string, number | object, TablesDropdownProblem]>([
      ['has failed', 500, 'unknown'],
      ['is too busy', 429, 'unknown'],
      ['refuses the signature', 401, 'unknown'],
      ['does not know the source', 404, 'missing'],
      ['sends something else', { options: [''], version: 'v' }, 'unknown'],
      [
        'sends the same twice',
        { options: ['A', 'A'], version: 'v' },
        'unknown',
      ],
      ['sends no options', { options: [], version: 'v' }, 'unknown'],
      ['finds no values', { problem: 'empty' }, 'empty'],
      ['finds too many', { problem: 'tooMany' }, 'tooMany'],
      ['finds personal data', { problem: 'personal' }, 'personal'],
      ['has no such column any more', { problem: 'column' }, 'column'],
    ])(
      'should keep the last list when Tables %s, and not ask at once again',
      async (_, answer, problem) => {
        const form = await insertForm()
        tables.answerWith((_req, res) =>
          typeof answer === 'number'
            ? res.status(answer).end()
            : res.json(answer),
        )

        expect(await open(form)).toEqual(OLD)
        expect(await open(form)).toEqual(OLD)

        expect(asked()).toHaveLength(1)
        expect(await source()).toMatchObject({
          problem,
          refreshedAt: new Date(0),
        })

        await makeDue()
        tables.answerWith((_req, res) => res.json(listExample))
        expect(await open(form)).toEqual(NEW)
        expect(await source()).not.toHaveProperty('problem')
      },
    )

    it('should keep the last list when nothing is there to answer', async () => {
      const form = await insertForm()
      setTablesUrl('http://127.0.0.1:1/api/formsg/responses')

      expect(await open(form)).toEqual(OLD)

      expect(await source()).toMatchObject({ problem: 'unknown' })
    })

    it('should not ask for someone who cannot edit the form any more', async () => {
      const form = await insertForm({
        permissionList: [{ email: EDITOR, write: false }],
      })

      expect(await open(form)).toEqual(OLD)

      expect(asked()).toHaveLength(0)
      expect(await source()).toMatchObject({ problem: 'access' })
    })

    it('should not ask when it is off, has ended or has no form', async () => {
      const form = await insertForm()
      isFlagOn = false
      expect(await open(form)).toEqual(OLD)
      isFlagOn = true
      setTablesUrl('')
      expect(await open(form)).toEqual(OLD)
      setTablesUrl(tables.url)
      await TablesDropdown.updateOne({}, { endedBy: EDITOR })
      expect(await open(form)).toEqual(OLD)

      expect(asked()).toHaveLength(0)
    })

    it('should not depend on the connection for responses', async () => {
      const form = await insertForm()
      await TablesConnection.create({
        _id: form._id,
        connectionId: 'connection',
        database: { id: 'database', name: 'Volunteers' },
        connectedBy: EDITOR,
        connectedAt: new Date(),
        disconnectedBy: EDITOR,
      } as never)

      expect(await open(form)).toEqual(NEW)
    })

    it('should leave a source alone that replaced the one it asked about', async () => {
      const form = await insertForm()
      tables.answerWith((_req, res) => {
        void TablesDropdown.updateOne({}, { sourceId: 'newer' }).then(() =>
          res.json(listExample),
        )
      })

      expect(await open(form)).toEqual(OLD)

      expect((await saved(form)).field.fieldOptions).toEqual(OLD)
      expect(await source()).toMatchObject({ version: savedExample.version })
    })

    it('should log no options', async () => {
      const form = await insertForm()
      await open(form)
      await makeDue()
      tables.answerWith((_req, res) => res.json({ options: ['Secret place'] }))
      await open(form)

      expect(logs.lines.join()).toContain('Tables did not answer as asked')
      for (const option of [...OLD, ...NEW, 'Secret place']) {
        expect(logs.lines.join()).not.toContain(option)
      }
    })
  })

  describe('a submission', () => {
    const submit = ({ _id }: Form, answer: string) =>
      supertest(app)
        .post(`/forms/${_id}/submissions/storage`)
        .query({ captchaResponse: 'null', captchaType: '' })
        .field(
          'body',
          JSON.stringify({
            version: 2,
            responses: [
              {
                _id: FIELD,
                question: 'Place',
                fieldType: BasicField.Dropdown,
                answer,
              },
            ],
          }),
        )
    const removedAgo = (ms: number) => ({
      removed: [{ value: 'Gone', removedAt: new Date(Date.now() - ms) }],
    })

    it('should accept an option that a refresh has just removed', async () => {
      const form = await insertForm()
      tables.answerWith((_req, res) =>
        res.json({ options: ['Hall 2'], version: 'v' }),
      )
      expect(await open(form)).toEqual(['Hall 2'])

      expect((await submit(form, 'Hall 10')).status).toBe(200)
      expect((await submit(form, 'Hall 2')).status).toBe(200)
      expect((await submit(form, 'Hall 11')).status).toBe(400)
      // It is accepted, and not an option again.
      expect((await saved(form)).field.fieldOptions).toEqual(['Hall 2'])
    })

    it('should accept it for a day', async () => {
      const form = await insertForm({}, removedAgo(23 * HOUR_MS))
      expect((await submit(form, 'Gone')).status).toBe(200)

      await TablesDropdown.updateOne({}, removedAgo(25 * HOUR_MS))
      expect((await submit(form, 'Gone')).status).toBe(400)
    })

    it('should accept it after Tables is off or not used any more', async () => {
      const form = await insertForm(
        {},
        { ...removedAgo(HOUR_MS), endedBy: EDITOR },
      )
      isFlagOn = false
      setTablesUrl('')

      expect((await submit(form, 'Gone')).status).toBe(200)
    })

    it('should not accept what another question had', async () => {
      const form = await insertForm(
        {},
        { ...removedAgo(HOUR_MS), _id: 'other', fieldId: 'other' },
      )

      expect((await submit(form, 'Gone')).status).toBe(400)
    })

    it('should send Tables the option that was removed', async () => {
      const form = await insertForm({}, removedAgo(HOUR_MS))
      await TablesConnection.create({
        _id: form._id,
        connectionId: 'connection',
        database: { id: 'database', name: 'Volunteers' },
        connectedBy: EDITOR,
        connectedAt: new Date(),
      } as never)
      tables.answerWith((_req, res) => res.status(204).end())

      await submit(form, 'Gone')

      const { body } = await waitUntil(() => tables.received[0])
      expect(body.questions).toEqual([
        expect.objectContaining({
          options: [...OLD, 'Gone'],
          answer: 'Gone',
        }),
      ])
    })

    it('should do the same for a multi-respondent form', async () => {
      jest.spyOn(aws.s3, 'send').mockResolvedValue({} as never)
      const form = await insertForm(
        {},
        removedAgo(HOUR_MS),
        'insertMultirespondentForm',
      )
      const submitFirst = (value: string) =>
        supertest(app)
          .post(`/forms/${form._id}/submissions/multirespondent`)
          .query({ captchaResponse: 'null' })
          .field(
            'body',
            JSON.stringify({
              version: MULTIRESPONDENT_FORM_SUBMISSION_VERSION,
              responses: {
                [FIELD]: { fieldType: BasicField.Dropdown, answer: { value } },
              },
            }),
          )

      expect((await submitFirst('Gone')).status).toBe(200)
      expect((await submitFirst('Never')).status).toBe(400)
    })
  })
})
