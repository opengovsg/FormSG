import { setupApp } from '__tests__/integration/helpers/express-setup'
import { generateDefaultField } from '__tests__/unit/backend/helpers/generate-form-data'
import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { createHmac } from 'crypto'
import {
  BasicField,
  FormAuthType,
  FormStatus,
  MyInfoAttribute,
  WorkflowType,
} from 'formsg-shared/types'
import { omit } from 'lodash'
import mongoose from 'mongoose'
import { okAsync } from 'neverthrow'
import supertest from 'supertest-session'

import { webhooksAndVerifiedContentConfig } from 'src/app/config/features/webhook-verified-content.config'
import getTablesPrefillModel from 'src/app/models/tables_prefill.server.model'
import * as FormService from 'src/app/modules/form/form.service'
import { MYINFO_FAPI_SESSION_COOKIE_NAME } from 'src/app/modules/myinfo/fapi/myinfo.fapi.constants'
import * as MyInfoFapiService from 'src/app/modules/myinfo/fapi/myinfo.fapi.service'
import { MyInfoData } from 'src/app/modules/myinfo/myinfo.adapter'
import { IPersonResponse } from 'src/app/modules/myinfo/myinfo.person.types'
import {
  CpOidcClient,
  SpOidcClient,
} from 'src/app/modules/spcp/spcp.oidc.client'
import { PublicFormsRouter } from 'src/app/routes/api/v3/forms/public-forms.routes'

import { createTablesSignatureHeader } from '../tables.signature'

import lookupExample from './examples/prefill-lookup.json'
import valuesExample from './examples/prefill-values.json'
import {
  captureLogs,
  setTablesUrl,
  startFakeTables,
  withFlag,
} from './tables.helpers'

jest.mock('src/app/modules/spcp/spcp.oidc.client')
jest.mock('src/app/modules/myinfo/fapi/myinfo.fapi.service')
jest.mock('src/app/modules/tables/tables.constants', () => ({
  ...jest.requireActual('src/app/modules/tables/tables.constants'),
  TABLES_LOOKUP_TIMEOUT_MS: 1000,
  TABLES_LOOKUPS_PER_FORM: 45,
}))

const TablesPrefill = getTablesPrefillModel(mongoose)

const NRIC = lookupExample.nric
const OTHER_NRIC = 'S9912345A'
const OWNER = 'owner@test.gov.sg'
const EDITOR = 'editor@test.gov.sg'
const SESSION_ID = 'mock-fapi-session-id'
const FAPI_COOKIE = `${MYINFO_FAPI_SESSION_COOKIE_NAME}=s:${SESSION_ID}.${createHmac(
  'sha256',
  'test-session-secret',
)
  .update(SESSION_ID)
  .digest('base64')
  .replace(/=+$/, '')}`

let isFlagOn = true
const app = withFlag(setupApp('/forms', PublicFormsRouter), () => isFlagOn)

const [NAME, ROLE, DIET, YEARS, DAY] = Object.keys(valuesExample.values)
const FORM_FIELDS = [
  generateDefaultField(BasicField.ShortText, { _id: NAME }),
  generateDefaultField(BasicField.Dropdown, {
    _id: ROLE,
    fieldOptions: ['Usher', 'First aid'],
  }),
  generateDefaultField(BasicField.Checkbox, {
    _id: DIET,
    fieldOptions: ['Vegetarian', 'Halal'],
  }),
  generateDefaultField(BasicField.Number, { _id: YEARS }),
  generateDefaultField(BasicField.Date, { _id: DAY }),
]
const ANSWERS = { ...valuesExample.values, [DAY]: '15/01/2027' }

describe('answers from Tables in a form', () => {
  let tables: Awaited<ReturnType<typeof startFakeTables>>
  let logs: ReturnType<typeof captureLogs>

  beforeAll(async () => {
    await dbHandler.connect()
    tables = await startFakeTables()
    logs = captureLogs()
  })
  beforeEach(() => {
    isFlagOn = true
    setTablesUrl(tables.url)
    answerWithValues(valuesExample)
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

  const answerWithValues = (body: object) =>
    tables.answerWith((_req, res) => res.json(body))

  const insertForm = async (options: object = {}, mailName = 'owner') => {
    const { form } = await dbHandler.insertEncryptForm({
      mailName,
      formOptions: {
        title: lookupExample.form.title,
        status: FormStatus.Public,
        authType: FormAuthType.SP,
        esrvcId: 'mockEsrvcId',
        form_fields: FORM_FIELDS,
        permissionList: [{ email: EDITOR, write: true }],
        ...options,
      } as never,
    })
    return form
  }
  const setUp = (form: { _id?: unknown }, more: object = {}) =>
    TablesPrefill.create({
      _id: form._id,
      prefillId: lookupExample.prefillId,
      setUpBy: EDITOR,
      setUpAt: new Date(),
      ...more,
    } as never)

  const logIn = (userName: string) =>
    jest
      .spyOn(SpOidcClient.prototype, 'verifyJwt')
      .mockResolvedValue({ userName, iat: 1, exp: 2 } as never)
  const logInWithMyInfo = () =>
    jest
      .mocked(MyInfoFapiService.loadPersonForSession)
      .mockReturnValueOnce(
        okAsync(new MyInfoData({ uinFin: NRIC, data: {} } as IPersonResponse)),
      )
  const open = (form: { _id?: unknown }, cookie = 'jwtSp=mockJwt') =>
    supertest(app).get(`/forms/${form._id}`).set('Cookie', [cookie])

  /** Everything that a respondent could compare. */
  const seen = ({
    status,
    body,
    headers,
  }: {
    status: number
    body: object
    headers: Record<string, string>
  }) => ({
    status,
    body,
    // The nonce is random.
    headers: JSON.stringify(omit(headers, 'date')).replace(/nonce-\w+/g, ''),
  })

  it('should ask as in the shared example, and answer with what fits', async () => {
    const form = await insertForm()
    await setUp(form)
    logIn(NRIC)

    const response = await open(form)

    expect(response.status).toBe(200)
    expect(response.body.prefilledAnswers).toEqual(ANSWERS)
    expect(response.headers['cache-control']).toBe('no-store')
    const [{ headers, rawBody, body }] = tables.received
    const formId = String(form._id)
    expect(body).toEqual({
      ...lookupExample,
      form: { ...lookupExample.form, id: formId },
    })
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
    // Not a part of the form, where it could pass for what the login gave.
    expect(JSON.stringify(response.body.form)).not.toContain('Mei Lin')
  })

  it('should use only the NRIC of the login', async () => {
    const form = await insertForm()
    await setUp(form)
    logIn(NRIC)

    await supertest(app)
      .get(`/forms/${form._id}`)
      .query({ nric: OTHER_NRIC, userName: OTHER_NRIC, [NAME]: OTHER_NRIC })
      .set('Cookie', ['jwtSp=mockJwt', `nric=${OTHER_NRIC}`])
      .set('X-User-Name', OTHER_NRIC)
      .send({ nric: OTHER_NRIC })

    expect(tables.received).toHaveLength(1)
    expect(tables.received[0].body.nric).toBe(NRIC)
    expect(tables.received[0].rawBody).not.toContain(OTHER_NRIC)
  })

  it('should use the person of a MyInfo login', async () => {
    const form = await insertForm({
      authType: FormAuthType.MyInfo,
      form_fields: [
        ...FORM_FIELDS,
        generateDefaultField(BasicField.ShortText, {
          myInfo: { attr: MyInfoAttribute.Name },
        } as never),
      ],
    })
    await setUp(form)
    logInWithMyInfo()

    const response = await open(form, FAPI_COOKIE)

    expect(response.body.spcpSession).toEqual({ userName: NRIC })
    expect(response.body.prefilledAnswers).toEqual(ANSWERS)
    expect(response.headers['cache-control']).toBe('no-store')
    expect(tables.received[0].body.nric).toBe(NRIC)
  })

  it('should not ask for a person who acts for a company', async () => {
    const form = await insertForm({ authType: FormAuthType.CP })
    await setUp(form)
    jest
      .mocked(jest.mocked(CpOidcClient).mock.instances[0])
      .verifyJwt.mockResolvedValueOnce({
        userName: '53212345A',
        userInfo: NRIC,
      } as never)

    const response = await open(form, 'jwtCp=mockJwt')

    expect(response.body.spcpSession.userName).toBe('53212345A')
    expect(response.body).not.toHaveProperty('prefilledAnswers')
    expect(tables.received).toHaveLength(0)
  })

  it('should not ask before the respondent logs in', async () => {
    const form = await insertForm()
    await setUp(form)
    const loggedOut = await supertest(app).get(`/forms/${form._id}`)
    jest
      .spyOn(SpOidcClient.prototype, 'verifyJwt')
      .mockRejectedValue(new Error('Bad signature'))
    const forged = await open(form)

    for (const { body } of [loggedOut, forged]) {
      expect(body).not.toHaveProperty('spcpSession')
      expect(body).not.toHaveProperty('prefilledAnswers')
    }
    expect(tables.received).toHaveLength(0)
  })

  describe('what a respondent is told before they log in', () => {
    const openLoggedOut = (form: { _id?: unknown }) =>
      supertest(app).get(`/forms/${form._id}`)

    it.each([FormAuthType.SP, FormAuthType.MyInfo])(
      'should be only that their NRIC fills in the form, with %s login',
      async (authType) => {
        const form = await insertForm({ authType })
        const before = await openLoggedOut(form)
        await setUp(form)

        const response = await openLoggedOut(form)

        expect(before.body).not.toHaveProperty('tablesNricUse')
        expect(response.body).toEqual({ ...before.body, tablesNricUse: 'fill' })
        expect(tables.received).toHaveLength(0)
      },
    )

    it('should be the same when their login is refused', async () => {
      const form = await insertForm({ isSingleSubmission: true })
      await setUp(form)
      logIn(NRIC)
      jest
        .spyOn(FormService, 'checkHasSingleSubmissionValidationFailure')
        .mockReturnValueOnce(okAsync(true))

      const { body } = await open(form)

      expect(body.errorCodes).toHaveLength(1)
      expect(body.tablesNricUse).toBe('fill')
    })

    it.each([
      ['it was removed', { removedBy: OWNER }, {}],
      [
        'the person who set it up may only view the form',
        {},
        { permissionList: [{ email: EDITOR, write: false }] },
      ],
      ['the person who set it up left the form', {}, { permissionList: [] }],
      ['they act for a company', {}, { authType: FormAuthType.CP }],
      ['they do not log in', {}, { authType: FormAuthType.NIL }],
    ])('should be nothing when %s', async (_why, prefill, options) => {
      const form = await insertForm(options)
      await setUp(form, prefill)

      const { status, body } = await openLoggedOut(form)

      expect(status).toBe(200)
      expect(body).not.toHaveProperty('tablesNricUse')
    })

    it('should be nothing, without a look, when the flag is off', async () => {
      const form = await insertForm()
      await setUp(form)
      isFlagOn = false
      const read = jest.spyOn(TablesPrefill, 'findById')

      expect((await openLoggedOut(form)).body).not.toHaveProperty(
        'tablesNricUse',
      )
      expect(read).not.toHaveBeenCalled()
    })

    it('should be that it is not known when it cannot be read', async () => {
      const form = await insertForm()
      jest.spyOn(TablesPrefill, 'findById').mockImplementation(() => {
        // eslint-disable-next-line typesafe/no-throw-sync-func
        throw new Error('no database')
      })

      const { status, body } = await openLoggedOut(form)

      expect(status).toBe(200)
      expect(body.form.title).toBe(lookupExample.form.title)
      expect(body.tablesNricUse).toBe('unknown')
    })
  })

  it('should not ask for a respondent who may not answer the form', async () => {
    const form = await insertForm({ isSingleSubmission: true })
    await setUp(form)
    logIn(NRIC)
    jest
      .spyOn(FormService, 'checkHasSingleSubmissionValidationFailure')
      .mockReturnValueOnce(okAsync(true))

    const response = await open(form)

    expect(response.body.errorCodes).toHaveLength(1)
    expect(tables.received).toHaveLength(0)
  })

  describe('when there is nothing to fill in', () => {
    it('should answer the same, whatever the reason', async () => {
      const form = await insertForm()
      await setUp(form)
      logIn(NRIC)
      const reasons: Record<string, Parameters<typeof tables.answerWith>[0]> = {
        'no row or several': (_req, res) => res.json({ values: {} }),
        'nothing fits': (_req, res) => res.json({ values: { [YEARS]: 'ten' } }),
        'no such prefill': (_req, res) => res.sendStatus(404),
        'too many': (_req, res) => res.sendStatus(429),
        error: (_req, res) => res.sendStatus(503),
        'no JSON': (_req, res) => res.send('<html>'),
        'another shape': (_req, res) => res.json({ values: { [NAME]: 5 } }),
        redirect: (_req, res) => res.redirect('https://example.test'),
        'cut off': (req) => req.socket.destroy(),
        'no answer': () => undefined,
        'half an answer': (_req, res) => {
          res.status(200).type('json').write('{"values":')
        },
      }

      const answers = []
      for (const answer of Object.values(reasons)) {
        tables.answerWith(answer)
        answers.push(await open(form))
      }
      await TablesPrefill.deleteMany({})
      const without = await open(form)

      expect(without.status).toBe(200)
      expect(without.body).not.toHaveProperty('prefilledAnswers')
      for (const answer of answers) expect(seen(answer)).toEqual(seen(without))
      expect(tables.received).toHaveLength(Object.keys(reasons).length)
    })

    it('should not wait long for a slow server', async () => {
      const form = await insertForm()
      await setUp(form)
      logIn(NRIC)
      tables.answerWith((_req, res) => {
        setTimeout(() => res.json(valuesExample), 10000).unref()
      })
      const startedAt = Date.now()

      const response = await open(form)

      expect(Date.now() - startedAt).toBeLessThan(5000)
      expect(response.status).toBe(200)
      expect(response.body).not.toHaveProperty('prefilledAnswers')
    })
  })

  describe('when it is not allowed any more', () => {
    it.each([
      ['it was removed', { removedBy: OWNER }, {}],
      [
        'the person who set it up may only view the form',
        {},
        { permissionList: [{ email: EDITOR, write: false }] },
      ],
      ['the person who set it up left the form', {}, { permissionList: [] }],
    ])('should not ask once %s', async (_why, prefill, options) => {
      const form = await insertForm(options)
      await setUp(form, prefill)
      logIn(NRIC)

      expect((await open(form)).body).not.toHaveProperty('prefilledAnswers')
      expect(tables.received).toHaveLength(0)
    })

    it('should ask for a form whose owner set it up', async () => {
      const form = await insertForm({ permissionList: [] })
      await setUp(form, { setUpBy: OWNER })
      logIn(NRIC)

      expect((await open(form)).body.prefilledAnswers).toEqual(ANSWERS)
    })

    it('should not fill in another form, such as a copy', async () => {
      const form = await insertForm()
      await setUp(form)
      const copy = await insertForm({}, 'another')
      logIn(NRIC)

      expect((await open(copy)).body).not.toHaveProperty('prefilledAnswers')
      expect(tables.received).toHaveLength(0)
    })

    it('should not ask for a form that is closed or archived', async () => {
      logIn(NRIC)
      for (const status of [FormStatus.Private, FormStatus.Archived]) {
        const form = await insertForm({ status }, status.toLowerCase())
        await setUp(form)
        expect((await open(form)).status).not.toBe(200)
      }
      expect(tables.received).toHaveLength(0)
    })
  })

  it('should answer as before when the flag is off', async () => {
    const form = await insertForm()
    logIn(NRIC)
    isFlagOn = false
    const before = await open(form)
    await setUp(form)
    const after = await open(form)

    expect(seen(after)).toEqual(seen(before))
    expect(after.body).not.toHaveProperty('prefilledAnswers')
    expect(after.headers).not.toHaveProperty('cache-control')
    expect(tables.received).toHaveLength(0)
  })

  it('should leave fields to the login and to verification', async () => {
    const fields = [
      generateDefaultField(BasicField.ShortText, {
        myInfo: { attr: MyInfoAttribute.Name },
      } as never),
      generateDefaultField(BasicField.Email),
      generateDefaultField(BasicField.Mobile),
      generateDefaultField(BasicField.Nric),
    ]
    const form = await insertForm({
      authType: FormAuthType.MyInfo,
      form_fields: [...FORM_FIELDS, ...fields],
    })
    await setUp(form)
    logInWithMyInfo()
    const more = ['Mallory', 'a@example.test', '+6591234567', NRIC]
    answerWithValues({
      values: {
        ...valuesExample.values,
        ...Object.fromEntries(fields.map(({ _id }, at) => [_id, more[at]])),
      },
    })

    expect((await open(form, FAPI_COOKIE)).body.prefilledAnswers).toEqual(
      ANSWERS,
    )
  })

  it('should fill in only the first step of a workflow', async () => {
    const { form } = await dbHandler.insertMultirespondentForm({
      mailName: 'owner',
      formOptions: {
        title: lookupExample.form.title,
        status: FormStatus.Public,
        authType: FormAuthType.SP,
        esrvcId: 'mockEsrvcId',
        form_fields: FORM_FIELDS,
        workflow: [
          { workflow_type: WorkflowType.Static, emails: [], edit: [NAME] },
          { workflow_type: WorkflowType.Static, emails: [], edit: [ROLE] },
        ],
      } as never,
    })
    await setUp(form, { setUpBy: OWNER })
    logIn(NRIC)

    expect((await open(form)).body.prefilledAnswers).toEqual({
      [NAME]: ANSWERS[NAME as never],
    })
  })

  it('should limit each respondent and each form', async () => {
    const [form, otherForm] = [
      await insertForm(),
      await insertForm({}, 'another'),
    ]
    await setUp(form)
    await setUp(otherForm)
    const isFilledIn = async (nric: string, of = form) => {
      logIn(nric)
      return 'prefilledAnswers' in (await open(of)).body
    }

    for (let time = 0; time < 20; time++) {
      expect(await isFilledIn(NRIC)).toBe(true)
    }
    expect(await isFilledIn(NRIC)).toBe(false)
    // Neither other respondents nor other forms pay for it.
    expect(await isFilledIn(OTHER_NRIC)).toBe(true)
    expect(await isFilledIn(NRIC, otherForm)).toBe(true)

    for (let person = 0; person < 24; person++) {
      expect(await isFilledIn(`person ${person}`)).toBe(true)
    }
    expect(await isFilledIn('one more person')).toBe(false)
    expect(await isFilledIn('one more person', otherForm)).toBe(true)
  })

  it('should leave no NRIC or value in the logs or the database', async () => {
    const form = await insertForm()
    await setUp(form)
    logIn(NRIC)
    await open(form)
    // A server that repeats what it was sent.
    for (const status of [200, 400, 503]) {
      tables.answerWith((req, res) => res.status(status).send(req.body))
      await open(form)
    }
    tables.answerWith((req) => req.socket.destroy())
    await open(form)

    const kept = [...logs.lines]
    const { db } = mongoose.connection
    for (const { name } of await db!.listCollections().toArray()) {
      kept.push(JSON.stringify(await db!.collection(name).find().toArray()))
    }
    // The search works: these are there.
    expect(kept.join()).toContain(String(form._id))
    expect(logs.lines.join()).toContain('askTables')
    for (const secret of [NRIC, 'Mei Lin', '2027-01-15', '15/01/2027']) {
      expect(kept.join()).not.toContain(secret)
    }
  })
})
