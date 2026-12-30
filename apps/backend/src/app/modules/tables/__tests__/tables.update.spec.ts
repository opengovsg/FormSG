import { setupApp } from '__tests__/integration/helpers/express-setup'
import { generateDefaultField } from '__tests__/unit/backend/helpers/generate-form-data'
import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { ObjectId } from 'bson'
import { createHmac } from 'crypto'
import { MULTIRESPONDENT_FORM_SUBMISSION_VERSION } from 'formsg-shared/constants'
import {
  BasicField,
  FormAuthType,
  FormStatus,
  LogicConditionState,
  LogicIfValue,
  LogicType,
  PaymentChannel,
  WorkflowType,
} from 'formsg-shared/types'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import { okAsync } from 'neverthrow'
import nodemailer from 'nodemailer'
import supertest from 'supertest-session'

import { aws } from 'src/app/config/config'
import { spcpMyInfoConfig } from 'src/app/config/features/spcp-myinfo.config'
import getTablesConnectionModel from 'src/app/models/tables_connection.server.model'
import getTablesPrefillModel from 'src/app/models/tables_prefill.server.model'
import { MYINFO_FAPI_SESSION_COOKIE_NAME } from 'src/app/modules/myinfo/fapi/myinfo.fapi.constants'
import * as MyInfoFapiService from 'src/app/modules/myinfo/fapi/myinfo.fapi.service'
import { MyInfoData } from 'src/app/modules/myinfo/myinfo.adapter'
import { MYINFO_LOGIN_COOKIE_NAME } from 'src/app/modules/myinfo/myinfo.constants'
import { IPersonResponse } from 'src/app/modules/myinfo/myinfo.person.types'
import {
  CpOidcClient,
  SpOidcClient,
} from 'src/app/modules/spcp/spcp.oidc.client'
import { PublicFormsRouter } from 'src/app/routes/api/v3/forms/public-forms.routes'

import noUpdateExample from './examples/prefill-values-no-update.json'
import updateExample from './examples/update.json'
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

const TablesConnection = getTablesConnectionModel(mongoose)
const TablesPrefill = getTablesPrefillModel(mongoose)

const { nric: NRIC, prefillId: PREFILL_ID } = updateExample.update
const OTHER_NRIC = 'S9912345A'
const EDITOR = 'editor@test.gov.sg'
const DAY_MS = 24 * 60 * 60 * 1000
const SESSION_ID = 'mock-fapi-session-id'
const FAPI_COOKIE = `${MYINFO_FAPI_SESSION_COOKIE_NAME}=s:${SESSION_ID}.${createHmac(
  'sha256',
  'test-session-secret',
)
  .update(SESSION_ID)
  .digest('base64')
  .replace(/=+$/, '')}`

// The one that opening a form gives has ended before it can be used in tests.
const MYINFO_LOGIN_COOKIE = `${MYINFO_LOGIN_COOKIE_NAME}=${jwt.sign(
  { uinFin: NRIC },
  spcpMyInfoConfig.myInfoJwtSecret,
)}`

const app = withFlag(setupApp('/forms', PublicFormsRouter), () => true)

const [NAME, ROLE, DIET, YEARS, DAY, ABOUT] = updateExample.questions.map(
  ({ id }) => id,
)
const VALUES = {
  [NAME]: 'Mei Lin',
  [ROLE]: 'First aid',
  [DIET]: ['Halal'],
  [ABOUT]: 'Hello',
}
const FORM_FIELDS = updateExample.questions.map(
  ({ id, title, type, options }) =>
    generateDefaultField(type as BasicField, {
      _id: id,
      title,
      required: false,
      ...(options && { fieldOptions: options }),
      ...(type === BasicField.Checkbox && { othersRadioButton: false }),
    }),
)
// Only first aiders are asked about themselves.
const HIDES_ABOUT = {
  logicType: LogicType.ShowFields,
  show: [ABOUT],
  conditions: [
    {
      field: ROLE,
      state: LogicConditionState.Equal,
      value: 'First aid',
      ifValueType: LogicIfValue.SingleSelect,
    },
  ],
}

describe('responses that update a row in Tables', () => {
  let tables: Awaited<ReturnType<typeof startFakeTables>>
  let logs: ReturnType<typeof captureLogs>

  beforeAll(async () => {
    await dbHandler.connect()
    tables = await startFakeTables()
    logs = captureLogs()
  })
  beforeEach(() => {
    setTablesUrl(tables.url)
    tables.answerWith((req, res) =>
      JSON.parse(req.body).type === 'lookup'
        ? res.json({ values: VALUES })
        : res.status(204).end(),
    )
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

  const connect = (form: { _id?: unknown }) =>
    TablesConnection.create({
      _id: form._id,
      connectionId: updateExample.connectionId,
      database: { id: 'database', name: 'Volunteers' },
      connectedBy: EDITOR,
      connectedAt: new Date(),
    } as never)
  const setUp = async (form: { _id?: unknown }, more: object = {}) => {
    await connect(form)
    await TablesPrefill.create({
      _id: form._id,
      prefillId: PREFILL_ID,
      setUpBy: EDITOR,
      setUpAt: new Date(),
      isUpdating: true,
      ...more,
    } as never)
  }
  const insertForm = async (options: object = {}, prefill: object = {}) => {
    const { form } = await dbHandler.insertEncryptForm({
      formId: new ObjectId(updateExample.form.id) as never,
      formOptions: {
        title: updateExample.form.title,
        status: FormStatus.Public,
        hasCaptcha: false,
        authType: FormAuthType.SP,
        esrvcId: 'mockEsrvcId',
        form_fields: FORM_FIELDS,
        form_logics: [HIDES_ABOUT],
        permissionList: [{ email: EDITOR, write: true }],
        ...options,
      } as never,
    })
    await setUp(form, prefill)
    return form
  }

  const logIn = (userName: string) =>
    jest
      .spyOn(SpOidcClient.prototype, 'verifyJwt')
      .mockResolvedValue({ userName, iat: 1, exp: 2 } as never)

  /** What the browser is given when it opens the form. */
  const open = async (
    { _id }: { _id?: unknown },
    cookies = ['jwtSp=mockJwt'],
  ) => {
    const { body } = await supertest(app)
      .get(`/forms/${_id}`)
      .set('Cookie', cookies)
    const { record, person } = body.prefilledRecord ?? {}
    return { record: record as string, person: person as string, body }
  }

  const ANSWERS: Record<string, string | string[]> = {
    [NAME]: 'Mei Lin Example',
    [ROLE]: 'Usher',
    [DIET]: [],
    [YEARS]: '',
    [DAY]: '15 Jan 2027',
    [ABOUT]: '',
  }
  const submit = (
    form: { _id?: unknown },
    more: object = {},
    answers = ANSWERS,
    cookies = ['jwtSp=mockJwt'],
  ) =>
    supertest(app)
      .post(`/forms/${form._id}/submissions/storage`)
      .query({ captchaResponse: 'null', captchaType: '' })
      .set('Cookie', cookies)
      .field(
        'body',
        JSON.stringify({
          version: 2,
          responses: updateExample.questions.map(({ id, title, type }) => ({
            _id: id,
            question: title,
            fieldType: type,
            ...(Array.isArray(answers[id])
              ? { answerArray: answers[id] }
              : { answer: answers[id] }),
          })),
          ...more,
        }),
      )
  const isDelivery = ({ body }: { body: { type: string } }) =>
    body.type === 'response'
  const delivered = (count = 1) =>
    waitUntil(() => {
      const deliveries = tables.received.filter(isDelivery)
      return deliveries.length === count && deliveries[count - 1].body
    })
  const clearedIn = (delivery: {
    questions: { id: string; cleared?: true }[]
  }) => delivery.questions.filter(({ cleared }) => cleared).map(({ id }) => id)

  it('should send the shared example', async () => {
    const form = await insertForm()
    logIn(NRIC)
    const { record } = await open(form)

    const response = await submit(form, {
      tablesPrefill: { record, questionIds: [NAME, ROLE, DIET, ABOUT] },
    })

    expect(response.status).toBe(200)
    expect(await delivered()).toEqual({
      ...updateExample,
      submission: {
        id: response.body.submissionId,
        step: 0,
        submittedAt: new Date(response.body.timestamp).toISOString(),
      },
    })
  })

  it('should use only the NRIC of the login', async () => {
    const form = await insertForm()
    logIn(` ${NRIC.toLowerCase()}`)

    await submit(form, {}, { ...ANSWERS, [NAME]: OTHER_NRIC })

    expect((await delivered()).update).toEqual({
      prefillId: PREFILL_ID,
      nric: NRIC,
    })
    const response = await submit(form, { nric: OTHER_NRIC })
    expect(response.status).toBe(400)
  })

  it('should use the person of a MyInfo login', async () => {
    const form = await insertForm({ authType: FormAuthType.MyInfo })
    jest
      .mocked(MyInfoFapiService.loadPersonForSession)
      .mockReturnValueOnce(
        okAsync(new MyInfoData({ uinFin: NRIC, data: {} } as IPersonResponse)),
      )
    const { record } = await open(form, [FAPI_COOKIE])

    const response = await submit(
      form,
      { tablesPrefill: { record, questionIds: [DIET] } },
      ANSWERS,
      [MYINFO_LOGIN_COOKIE],
    )

    expect(response.status).toBe(200)
    const delivery = await delivered()
    expect(delivery.update.nric).toBe(NRIC)
    expect(clearedIn(delivery)).toEqual([DIET])
  })

  describe('should name nobody', () => {
    it.each([
      ['when responses add rows', {}, { isUpdating: undefined }],
      ['when it was removed', {}, { removedBy: EDITOR }],
      [
        'when who set it up cannot edit the form',
        { permissionList: [{ email: EDITOR, write: false }] },
        {},
      ],
    ])('%s', async (_, options, prefill) => {
      const form = await insertForm(options, prefill)
      logIn(NRIC)
      const { record } = await open(form)
      expect(record).toBeUndefined()

      const response = await submit(form)

      expect(response.status).toBe(200)
      const delivery = await delivered()
      expect(delivery).not.toHaveProperty('update')
      expect(JSON.stringify(tables.received.filter(isDelivery))).not.toContain(
        NRIC,
      )
    })

    it('for a form without a login or for a company', async () => {
      for (const authType of [FormAuthType.NIL, FormAuthType.CP]) {
        const form = await insertForm({ authType })
        jest
          .spyOn(CpOidcClient.prototype, 'verifyJwt')
          .mockResolvedValue({ userName: NRIC, userInfo: 'UEN' } as never)

        const response = await submit(form, {}, ANSWERS, ['jwtCp=mockJwt'])

        expect(response.status).toBe(200)
        expect(await delivered()).not.toHaveProperty('update')
        tables.received.length = 0
        await dbHandler.clearDatabase()
      }
    })

    it('when it cannot be read, and still send the response', async () => {
      const form = await insertForm()
      logIn(NRIC)
      jest.spyOn(TablesPrefill, 'findById').mockImplementation(() => {
        // eslint-disable-next-line typesafe/no-throw-sync-func
        throw new Error('no database')
      })

      expect((await submit(form)).status).toBe(200)
      expect(await delivered()).not.toHaveProperty('update')
    })
  })

  describe('what a respondent is told before they log in', () => {
    const readNricUse = async (form: { _id?: unknown }) =>
      (await open(form, [])).body.tablesNricUse

    it('should be that a response updates their row', async () => {
      expect(await readNricUse(await insertForm())).toBe('update')
    })

    it('should be only that it fills in the form when no row is updated', async () => {
      const form = await insertForm({}, { isUpdating: undefined })
      expect(await readNricUse(form)).toBe('fill')

      await TablesPrefill.updateOne({}, { isUpdating: true })
      expect(await readNricUse(form)).toBe('update')
      await TablesConnection.deleteMany({})
      expect(await readNricUse(form)).toBe('fill')
    })

    it('should be only that it fills in a form whose responses name nobody', async () => {
      const { form } = await dbHandler.insertMultirespondentForm({
        mailName: 'owner',
        formOptions: {
          status: FormStatus.Public,
          authType: FormAuthType.SP,
          esrvcId: 'mockEsrvcId',
          form_fields: FORM_FIELDS,
          permissionList: [{ email: EDITOR, write: true }],
        } as never,
      })
      await setUp(form)

      expect(await readNricUse(form)).toBe('fill')
    })

    it('should be nothing when Tables only gets the responses', async () => {
      const form = await insertForm()
      await TablesPrefill.deleteMany({})

      expect(await readNricUse(form)).toBeUndefined()
    })
  })

  describe('which answers were removed', () => {
    const ALL = [NAME, ROLE, DIET, YEARS, DAY, ABOUT]
    const BLANK = {
      [NAME]: '',
      [ROLE]: 'First aid',
      [DIET]: [],
      [YEARS]: '',
      [DAY]: '',
      [ABOUT]: '',
    }

    it('should be those that were filled in, seen and left blank', async () => {
      const form = await insertForm()
      logIn(NRIC)
      const { record } = await open(form)
      const clearedOf = async (questionIds: string[], answers = BLANK) => {
        tables.received.length = 0
        await submit(form, { tablesPrefill: { record, questionIds } }, answers)
        return clearedIn(await delivered())
      }

      // Tables had nothing for the years or the day.
      expect(await clearedOf(ALL)).toEqual([NAME, DIET, ABOUT])
      expect(await clearedOf([NAME])).toEqual([NAME])
      expect(await clearedOf([])).toEqual([])
      // Hidden by the role.
      expect(await clearedOf(ALL, { ...BLANK, [ROLE]: 'Usher' })).toEqual([
        NAME,
        DIET,
      ])
    })

    it('should be none without a record of this form, prefill and person', async () => {
      const form = await insertForm()
      logIn(OTHER_NRIC)
      const { record: ofAnother, person: another } = await open(form)
      logIn(NRIC)
      const { record, person } = await open(form)
      expect(person).not.toBe(another)
      const [content, signature] = record.split('.')
      const forged = Buffer.from(
        JSON.stringify({ questionIds: ALL, madeAt: Date.now() }),
      ).toString('base64url')

      const records = [
        ofAnother,
        `${forged}.${signature}`,
        content,
        `${content}.`,
        `.${person}`,
        'nothing',
      ]
      for (const [index, record] of records.entries()) {
        const response = await submit(
          form,
          { tablesPrefill: { record, questionIds: ALL } },
          BLANK,
        )
        expect(response.status).toBe(200)
        const delivery = await delivered(index + 1)
        expect(delivery.update.nric).toBe(NRIC)
        expect(clearedIn(delivery)).toEqual([])
      }

      // Set up again, it fills in other columns.
      await TablesPrefill.updateOne({}, { prefillId: 'newer' })
      await submit(form, { tablesPrefill: { record, questionIds: ALL } }, BLANK)
      const delivery = await delivered(records.length + 1)
      expect(delivery.update.prefillId).toBe('newer')
      expect(clearedIn(delivery)).toEqual([])
    })

    it('should be none once no login can be as old as the record', async () => {
      const form = await insertForm()
      logIn(NRIC)
      const now = Date.now()
      const recordMadeAt = async (time: number) => {
        const clock = jest.spyOn(Date, 'now').mockReturnValue(time)
        const { record } = await open(form)
        clock.mockRestore()
        return { record, questionIds: ALL }
      }

      await submit(
        form,
        { tablesPrefill: await recordMadeAt(now - 29 * DAY_MS) },
        BLANK,
      )
      expect(clearedIn(await delivered(1))).toEqual([NAME, DIET, ABOUT])
      await submit(
        form,
        { tablesPrefill: await recordMadeAt(now - 31 * DAY_MS) },
        BLANK,
      )
      expect(clearedIn(await delivered(2))).toEqual([])
    })

    it('should refuse anything that is not written like one', async () => {
      const form = await insertForm()
      logIn(NRIC)

      for (const tablesPrefill of [
        'text',
        { record: 'only' },
        { record: 1, questionIds: [] },
        { record: 'a', questionIds: [], nric: NRIC },
      ]) {
        expect((await submit(form, { tablesPrefill })).status).toBe(400)
      }
    })
  })

  it('should give a record without an NRIC or a value', async () => {
    const form = await insertForm()
    logIn(NRIC)

    const { record, person } = await open(form)

    expect(person).toMatch(/^[\w-]{43}$/)
    expect((await open(form)).person).toBe(person)
    const content = Buffer.from(record.split('.')[0], 'base64url').toString()
    expect(JSON.parse(content)).toEqual({
      questionIds: [NAME, ROLE, DIET, ABOUT],
      madeAt: expect.any(Number),
    })
  })

  // The form says that a response may update a row only if it has a record.
  describe('should give the answers without a record', () => {
    const openWithAnswers = async (form: { _id?: unknown }) => {
      logIn(NRIC)
      const { record, body } = await open(form)
      expect(body.prefilledAnswers).toEqual(VALUES)
      return record
    }

    it('when the form takes payments', async () => {
      const form = await insertForm({
        payments_channel: {
          channel: PaymentChannel.Stripe,
          target_account_id: 'acct_example',
          publishable_key: 'pk_example',
        },
        payments_field: { enabled: true },
      })

      expect(await openWithAnswers(form)).toBeUndefined()
    })

    it('when the form is disconnected, until it is connected again', async () => {
      const form = await insertForm()
      await TablesConnection.deleteOne({ _id: form._id })
      expect(await openWithAnswers(form)).toBeUndefined()

      await connect(form)
      expect(await openWithAnswers(form)).toEqual(expect.any(String))
    })

    it('when Tables says that responses go to another table', async () => {
      const form = await insertForm()
      tables.answerWith((_, res) => res.json(noUpdateExample))
      logIn(NRIC)

      const { record, body } = await open(form)

      expect(body.prefilledAnswers).toEqual(noUpdateExample.values)
      expect(record).toBeUndefined()
    })

    it('when a multi-respondent form does not use MyInfo', async () => {
      const { form } = await dbHandler.insertMultirespondentForm({
        mailName: 'owner',
        formOptions: {
          status: FormStatus.Public,
          authType: FormAuthType.SP,
          esrvcId: 'mockEsrvcId',
          form_fields: FORM_FIELDS,
          workflow: [
            {
              _id: String(new ObjectId()),
              workflow_type: WorkflowType.Static,
              emails: [],
              edit: FORM_FIELDS.map(({ _id }) => _id),
            },
          ],
        } as never,
      })
      await setUp(form, { setUpBy: 'owner@test.gov.sg' })

      expect(await openWithAnswers(form)).toBeUndefined()
    })
  })

  it('should leave no NRIC in the logs or the database', async () => {
    const form = await insertForm()
    logIn(NRIC)
    const { record } = await open(form)
    // A server that repeats what it was sent, and one that is gone.
    for (const [index, status] of [204, 400, 503].entries()) {
      tables.answerWith((req, res) => res.status(status).send(req.body))
      await submit(form, { tablesPrefill: { record, questionIds: [] } })
      expect((await delivered(index + 1)).update.nric).toBe(NRIC)
    }
    await waitUntil(
      () =>
        logs.lines.filter((line) => line.includes('Finished a delivery'))
          .length === 3,
    )

    const kept = [...logs.lines]
    const { db } = mongoose.connection
    for (const { name } of await db!.listCollections().toArray()) {
      kept.push(JSON.stringify(await db!.collection(name).find().toArray()))
    }
    expect(kept.join()).toContain(String(form._id))
    expect(kept.join()).not.toContain(NRIC)
  })

  it('should name only the person of the first step', async () => {
    const { sendMail } = nodemailer.createTransport() as unknown as {
      sendMail: jest.Mock
    }
    sendMail.mockResolvedValue(true)
    jest.spyOn(aws.s3, 'send').mockResolvedValue({} as never)
    const { form } = await dbHandler.insertMultirespondentForm({
      mailName: 'owner',
      formOptions: {
        status: FormStatus.Public,
        hasCaptcha: false,
        authType: FormAuthType.MyInfo,
        esrvcId: 'mockEsrvcId',
        form_fields: FORM_FIELDS,
        workflow: [
          { emails: [], edit: [NAME, YEARS] },
          { emails: ['reviewer@example.test'], edit: [NAME, ABOUT] },
        ].map((step) => ({
          _id: String(new ObjectId()),
          workflow_type: WorkflowType.Static,
          ...step,
        })),
      } as never,
    })
    await setUp(form, { setUpBy: 'owner@test.gov.sg' })
    jest
      .mocked(MyInfoFapiService.loadPersonForSession)
      .mockReturnValueOnce(
        okAsync(new MyInfoData({ uinFin: NRIC, data: {} } as IPersonResponse)),
      )
    const { record, body } = await open(form, [FAPI_COOKIE])
    expect(body.prefilledAnswers).toEqual({ [NAME]: VALUES[NAME] })
    const tablesPrefill = { record, questionIds: [NAME] }
    const toBody = (more: object, responses: object = {}) =>
      JSON.stringify({
        version: MULTIRESPONDENT_FORM_SUBMISSION_VERSION,
        responses,
        ...more,
      })

    const first = await supertest(app)
      .post(`/forms/${form._id}/submissions/multirespondent`)
      .query({ captchaResponse: 'null' })
      .set('Cookie', [MYINFO_LOGIN_COOKIE])
      .field('body', toBody({ tablesPrefill }))

    expect(first.body).toMatchObject({ mrfStep: 0 })
    const one = await delivered(1)
    expect(one.update).toEqual({ prefillId: PREFILL_ID, nric: NRIC })
    expect(clearedIn(one)).toEqual([NAME])

    const { submissionId } = first.body
    const link = await waitUntil(() =>
      sendMail.mock.calls
        .map(([{ html }]) => /href="([^"]*key=[^"]*)"/.exec(html)?.[1])
        .find((href) => href?.includes(submissionId)),
    )
    const query = new URL(link.replace(/&amp;/g, '&')).searchParams
    const submitSecond = (more: object = {}) =>
      supertest(app)
        .put(`/forms/${form._id}/submissions/${submissionId}`)
        .query({ captchaResponse: 'null' })
        // Even if the same person does it.
        .set('Cookie', [MYINFO_LOGIN_COOKIE])
        .field(
          'body',
          toBody(
            {
              submissionSecretKey: query.get('key'),
              stepToken: query.get('token'),
              ...more,
            },
            {
              [ABOUT]: {
                fieldType: BasicField.LongText,
                answer: { value: 'Approved' },
              },
            },
          ),
        )
    expect((await submitSecond({ tablesPrefill })).status).toBe(400)
    expect((await submitSecond()).body).toMatchObject({ mrfStep: 1 })

    const two = await delivered(2)
    expect(two.submission).toMatchObject({ id: submissionId, step: 1 })
    expect(two).not.toHaveProperty('update')
    expect(clearedIn(two)).toEqual([])
  })
})
