import { createAuthedSession } from '__tests__/integration/helpers/express-auth'
import { setupApp } from '__tests__/integration/helpers/express-setup'
import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { GrowthBook } from '@growthbook/growthbook'
import { ObjectId } from 'bson'
import { Router } from 'express'
import {
  featureFlags,
  WorkflowActionsSendBackMiscValue,
} from 'formsg-shared/constants'
import {
  FormAuthType,
  FormResponseMode,
  SubmissionType,
  WorkflowEventType,
  WorkflowType,
} from 'formsg-shared/types'
import { decryptWithSecretKey } from 'formsg-shared/utils/crypto'
import mongoose from 'mongoose'
import supertest, { Session } from 'supertest-session'

import formsgSdk from 'src/app/config/formsg-sdk'
import { getMultirespondentFormModel } from 'src/app/models/form.server.model'
import { getMultirespondentSubmissionModel } from 'src/app/models/submission.server.model'
import * as StepToken from 'src/app/modules/submission/multirespondent-submission/step-token'
import MailService from 'src/app/services/mail/mail.service'
import { AgencyDocument, IUserSchema } from 'src/types'

import { AdminFormsRouter } from '../admin-forms.routes'

jest.mock('src/app/utils/limit-rate')
jest.mock('nodemailer', () => ({
  createTransport: jest.fn().mockReturnValue({
    sendMail: jest.fn().mockResolvedValue(true),
  }),
}))
jest.mock('src/app/modules/spcp/spcp.oidc.client.ts')

let flagsOn: string[] = []
let sendBackMisc: string = WorkflowActionsSendBackMiscValue.BOTH
let features: ConstructorParameters<typeof GrowthBook>[0]['features'] = {}

const routerWithGrowthbook = Router()
routerWithGrowthbook.use((req, _res, next) => {
  req.growthbook = new GrowthBook({
    features: {
      ...Object.fromEntries(
        flagsOn.map((flag) => [flag, { defaultValue: true }]),
      ),
      [featureFlags.workflowActionsSendBackMisc]: {
        defaultValue: sendBackMisc,
      },
      ...features,
    },
  })
  next()
})
routerWithGrowthbook.use(AdminFormsRouter)

const app = setupApp('/admin/forms', routerWithGrowthbook, {
  setupWithAuth: true,
})

const MultirespondentFormModel = getMultirespondentFormModel(mongoose)
const MultirespondentSubmission = getMultirespondentSubmissionModel(mongoose)
const { publicKey, secretKey } = formsgSdk.crypto.generate()

const step = (email: string) => ({
  _id: new ObjectId(),
  workflow_type: WorkflowType.Static,
  emails: [email],
  edit: [],
})

describe('POST /admin/forms/:formId/submissions/:submissionId/send-back', () => {
  let request: Session
  let defaultUser: IUserSchema
  let defaultAgency: AgencyDocument

  beforeAll(async () => await dbHandler.connect())
  beforeEach(async () => {
    request = supertest(app)
    const { user, agency } = await dbHandler.insertFormCollectionReqs()
    request = await createAuthedSession(user.email, request)
    defaultUser = user
    defaultAgency = agency
    flagsOn = [featureFlags.workflowActionsSendBack]
    sendBackMisc = WorkflowActionsSendBackMiscValue.BOTH
    features = {}
  })
  afterEach(async () => {
    await dbHandler.clearDatabase()
    jest.restoreAllMocks()
  })
  afterAll(async () => await dbHandler.closeDatabase())

  const workflow = [
    step('one@example.com'),
    step('two@example.com'),
    step('three@example.com'),
    step('four@example.com'),
  ]

  const createForm = (overrides: Record<string, unknown> = {}) =>
    MultirespondentFormModel.create({
      title: 'mrf form',
      admin: defaultUser._id,
      responseMode: FormResponseMode.Multirespondent,
      publicKey,
      workflow,
      ...overrides,
    })

  const createSubmission = (formId: unknown) =>
    MultirespondentSubmission.create({
      form: formId,
      submissionType: SubmissionType.Multirespondent,
      form_fields: [],
      form_logics: [],
      workflow,
      submissionPublicKey: 'pk',
      encryptedSubmissionSecretKey: 'esk',
      encryptedContent: 'ec',
      version: 3,
      workflowStep: 2,
      submittedSteps: ['two', 'three', 'four'].map((name, index) => ({
        isApproval: false,
        submittedAt: `2026-10-08T0${index + 1}:00:00.000Z`,
        nextStepRecipientEmails: [`${name}@example.com`],
      })),
      stepTokenHash: StepToken.hash('old-token'),
    })

  const sendBack = (
    formId: unknown,
    submissionId: unknown,
    body: Record<string, unknown> = {},
  ) =>
    request
      .post(`/admin/forms/${formId}/submissions/${submissionId}/send-back`)
      .send({
        targetStepNumber: 2,
        expectedStepNumber: 4,
        submissionSecretKey: 'submission-secret-key',
        remarks: 'Please fix the dates',
        ...body,
      })

  it('sends the workflow back and emails the step a new link with the remarks', async () => {
    const sendSpy = jest.spyOn(MailService, 'sendMrfWorkflowSentBackEmail')
    const form = await createForm()
    const submission = await createSubmission(form._id)

    const response = await sendBack(form._id, submission._id)

    expect(response.status).toEqual(200)
    expect(response.body).toEqual({
      stepNumber: 2,
      emails: ['two@example.com'],
    })
    const stored = await MultirespondentSubmission.findById(submission._id)
    expect(stored?.submittedSteps).toHaveLength(1)
    expect(stored?.workflowEvents?.at(-1)).toMatchObject({
      type: WorkflowEventType.SentBack,
      actorEmail: defaultUser.email,
      stepNumber: 2,
      fromStepNumber: 4,
    })
    expect(
      decryptWithSecretKey(
        secretKey,
        stored?.workflowEvents?.at(-1)?.remarks as string,
      ),
    ).toBe('Please fix the dates')
    expect(sendSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        emails: ['two@example.com'],
        remarks: 'Please fix the dates',
        responseUrl: expect.stringContaining('key=submission-secret-key'),
      }),
    )
    const { responseUrl } = sendSpy.mock.calls[0][0]
    const token = new URL(responseUrl).searchParams.get('token')
    expect(token).toBeTruthy()
    expect(StepToken.verify(token!, stored!.stepTokenHash!)).toBe(true)
  })

  it('leaves the remarks out when none are given', async () => {
    const sendSpy = jest.spyOn(MailService, 'sendMrfWorkflowSentBackEmail')
    const form = await createForm()
    const submission = await createSubmission(form._id)

    const response = await sendBack(form._id, submission._id, { remarks: '  ' })

    expect(response.status).toEqual(200)
    expect(sendSpy.mock.calls[0][0].remarks).toBeUndefined()
  })

  it.each([
    ['step 1', { targetStepNumber: 1 }],
    ['the pending step', { targetStepNumber: 4 }],
    ['remarks that are too long', { remarks: 'x'.repeat(1001) }],
    ['no secret key', { submissionSecretKey: undefined }],
    ['clearing with a key that cannot decrypt', { clearResponses: true }],
  ])('returns 400 for %s', async (_label, body) => {
    const form = await createForm()
    const submission = await createSubmission(form._id)

    const response = await sendBack(form._id, submission._id, body)

    expect(response.status).toEqual(400)
  })

  it('returns 409 when the page saw an earlier pending step', async () => {
    const form = await createForm()
    const submission = await createSubmission(form._id)

    const response = await sendBack(form._id, submission._id, {
      expectedStepNumber: 3,
    })

    expect(response.status).toEqual(409)
  })

  it('works with only the send back flag on', async () => {
    const form = await createForm()
    const submission = await createSubmission(form._id)

    expect((await sendBack(form._id, submission._id)).status).toEqual(200)
  })

  it.each([
    WorkflowActionsSendBackMiscValue.OFF,
    WorkflowActionsSendBackMiscValue.FIX_STEP,
  ])('returns 403 for clearing answers with %s', async (value) => {
    sendBackMisc = value
    const form = await createForm()
    const submission = await createSubmission(form._id)

    const response = await sendBack(form._id, submission._id, {
      clearResponses: true,
    })

    expect(response.status).toEqual(403)
    const stored = await MultirespondentSubmission.findById(submission._id)
    expect(stored?.submittedSteps).toHaveLength(3)
  })

  it('lets CLEAR_ANSWERS through to clearing', async () => {
    sendBackMisc = WorkflowActionsSendBackMiscValue.CLEAR_ANSWERS
    const form = await createForm()
    const submission = await createSubmission(form._id)

    const response = await sendBack(form._id, submission._id, {
      clearResponses: true,
    })

    expect(response.status).toEqual(400)
  })

  it('sends back without clearing with the misc flag OFF', async () => {
    sendBackMisc = WorkflowActionsSendBackMiscValue.OFF
    const form = await createForm()
    const submission = await createSubmission(form._id)

    expect((await sendBack(form._id, submission._id)).status).toEqual(200)
  })

  it('returns 403 for a form with a non-Plumber webhook', async () => {
    const form = await createForm({
      webhook: { url: 'https://example.com/webhooks/abc' },
    })
    const submission = await createSubmission(form._id)

    const response = await sendBack(form._id, submission._id)

    expect(response.status).toEqual(403)
    expect(response.body.message).toEqual(
      'Send back is not available yet for forms with a webhook. Contact us to request it.',
    )
    const stored = await MultirespondentSubmission.findById(submission._id)
    expect(stored?.submittedSteps).toHaveLength(3)
  })

  it.each([
    'https://plumber.gov.sg/webhooks/abc',
    'https://staging.plumber.gov.sg/webhooks/abc',
  ])('sends back a form with a Plumber webhook: %s', async (url) => {
    const form = await createForm({ webhook: { url } })
    const submission = await createSubmission(form._id)

    const response = await sendBack(form._id, submission._id)

    expect(response.status).toEqual(200)
  })

  describe('allowed platforms flag', () => {
    const setAllowedPlatforms = (
      defaultValue: Record<string, string>,
      rules: { condition: object; force: Record<string, string> }[] = [],
    ) => {
      features = {
        [featureFlags.workflowActionsSendBackAllowedPlatforms]: {
          defaultValue,
          rules,
        },
      }
    }
    const sendBackWithWebhook = async (
      url: string,
      formId = new ObjectId(),
    ) => {
      const form = await createForm({ _id: formId, webhook: { url } })
      const submission = await createSubmission(form._id)
      return (await sendBack(form._id, submission._id)).status
    }

    it.each([
      [200, 'https://example.com/hook'],
      [403, 'https://plumber.gov.sg/webhooks/abc'],
    ])(
      'returns %s for %s when only example.com is listed',
      async (status, url) => {
        setAllowedPlatforms({ 'example.com': 'Example' })

        expect(await sendBackWithWebhook(url)).toEqual(status)
      },
    )

    it.each(['formId', 'adminEmail', 'adminAgency'])(
      'lets a rule on %s open every webhook',
      async (attribute) => {
        const formId = new ObjectId()
        const values: Record<string, string> = {
          formId: String(formId),
          adminEmail: defaultUser.email,
          adminAgency: defaultAgency.shortName,
        }
        setAllowedPlatforms({}, [
          {
            condition: { [attribute]: values[attribute] },
            force: { '*': 'your connected system' },
          },
        ])

        expect(
          await sendBackWithWebhook('https://example.com/hook', formId),
        ).toEqual(200)
        expect(await sendBackWithWebhook('https://example.com/hook')).toEqual(
          attribute === 'formId' ? 403 : 200,
        )
      },
    )
  })

  it.each([
    [200, 'the agency', () => defaultAgency.shortName],
    [403, 'another agency', () => 'other'],
  ])('returns %s with send back on for %s', async (status, _label, agency) => {
    flagsOn = []
    features = {
      [featureFlags.workflowActionsSendBack]: {
        defaultValue: false,
        rules: [{ condition: { adminAgency: agency() }, force: true }],
      },
    }
    const form = await createForm()
    const submission = await createSubmission(form._id)

    const response = await sendBack(form._id, submission._id)

    expect(response.status).toEqual(status)
  })

  it('returns 403 with only the workflow actions flag on', async () => {
    flagsOn = [featureFlags.workflowActions]
    const form = await createForm()
    const submission = await createSubmission(form._id)

    const response = await sendBack(form._id, submission._id)

    expect(response.status).toEqual(403)
    const stored = await MultirespondentSubmission.findById(submission._id)
    expect(stored?.submittedSteps).toHaveLength(3)
  })

  it('returns 403 for a read-only collaborator', async () => {
    const owner = await dbHandler.insertUser({
      agencyId: defaultUser.agency as never,
      mailName: 'owner',
    })
    const form = await createForm({
      admin: owner._id,
      permissionList: [{ email: defaultUser.email, write: false }],
    })
    const submission = await createSubmission(form._id)

    const response = await sendBack(form._id, submission._id)

    expect(response.status).toEqual(403)
  })

  describe('to step 1', () => {
    it('emails the entered address a new link', async () => {
      const sendSpy = jest.spyOn(MailService, 'sendMrfWorkflowSentBackEmail')
      const form = await createForm()
      const submission = await createSubmission(form._id)

      const response = await sendBack(form._id, submission._id, {
        targetStepNumber: 1,
        stepOneRecipientEmail: 'Applicant@example.com',
      })

      expect(response.status).toEqual(200)
      expect(response.body).toEqual({
        stepNumber: 1,
        emails: ['applicant@example.com'],
      })
      expect(sendSpy).toHaveBeenCalledWith(
        expect.objectContaining({ emails: ['applicant@example.com'] }),
      )
      const stored = await MultirespondentSubmission.findById(submission._id)
      expect(stored?.submittedSteps).toHaveLength(0)
      expect(stored?.workflowStep).toBe(-1)
    })

    it.each([
      ['step 1 without an email', { targetStepNumber: 1 }],
      [
        'an email for a later step',
        { targetStepNumber: 2, stepOneRecipientEmail: 'a@example.com' },
      ],
      [
        'an invalid email',
        { targetStepNumber: 1, stepOneRecipientEmail: 'not-an-email' },
      ],
    ])('returns 400 for %s', async (_label, body) => {
      const form = await createForm()
      const submission = await createSubmission(form._id)

      const response = await sendBack(form._id, submission._id, body)

      expect(response.status).toEqual(400)
    })

    it('returns 400 on a form with a Singpass login', async () => {
      const form = await createForm({
        authType: FormAuthType.SP,
        esrvcId: 'mock-esrvc-id',
      })
      const submission = await createSubmission(form._id)

      const response = await sendBack(form._id, submission._id, {
        targetStepNumber: 1,
        stepOneRecipientEmail: 'applicant@example.com',
      })

      expect(response.status).toEqual(400)
      const stored = await MultirespondentSubmission.findById(submission._id)
      expect(stored?.submittedSteps).toHaveLength(3)
    })
  })
})
