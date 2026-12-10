import { createAuthedSession } from '__tests__/integration/helpers/express-auth'
import { setupApp } from '__tests__/integration/helpers/express-setup'
import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { GrowthBook } from '@growthbook/growthbook'
import { ObjectId } from 'bson'
import { Router } from 'express'
import {
  FormResponseMode,
  SubmissionType,
  WorkflowEventType,
  WorkflowStatus,
  WorkflowType,
} from 'formsg-shared/types'
import mongoose from 'mongoose'
import supertest, { Session } from 'supertest-session'

import formsgSdk from 'src/app/config/formsg-sdk'
import { getMultirespondentFormModel } from 'src/app/models/form.server.model'
import { getMultirespondentSubmissionModel } from 'src/app/models/submission.server.model'
import MailService from 'src/app/services/mail/mail.service'
import { IUserSchema } from 'src/types'

import { AdminFormsRouter } from '../admin-forms.routes'

jest.mock('src/app/utils/limit-rate')
jest.mock('nodemailer', () => ({
  createTransport: jest.fn().mockReturnValue({
    sendMail: jest.fn().mockResolvedValue(true),
  }),
}))
jest.mock('src/app/modules/spcp/spcp.oidc.client.ts')

let isFlagOn = true
let realGrowthbook: GrowthBook | undefined

const routerWithGrowthbook = Router()
routerWithGrowthbook.use((req, _res, next) => {
  ;(req as unknown as { growthbook: unknown }).growthbook = realGrowthbook ?? {
    isOn: () => isFlagOn,
    getAttributes: () => ({}),
    setAttributes: async () => undefined,
  }
  next()
})
routerWithGrowthbook.use(AdminFormsRouter)

const app = setupApp('/admin/forms', routerWithGrowthbook, {
  setupWithAuth: true,
})

const MultirespondentFormModel = getMultirespondentFormModel(mongoose)
const MultirespondentSubmission = getMultirespondentSubmissionModel(mongoose)

const step = (email: string) => ({
  _id: new ObjectId(),
  workflow_type: WorkflowType.Static,
  emails: [email],
  edit: [],
})

describe('POST /admin/forms/:formId/submissions/:submissionId/stop', () => {
  let request: Session
  let defaultUser: IUserSchema

  beforeAll(async () => await dbHandler.connect())
  beforeEach(async () => {
    request = supertest(app)
    const { user } = await dbHandler.insertFormCollectionReqs()
    request = await createAuthedSession(user.email, request)
    defaultUser = user
    isFlagOn = true
    realGrowthbook = undefined
  })
  afterEach(async () => {
    await dbHandler.clearDatabase()
    jest.restoreAllMocks()
  })
  afterAll(async () => await dbHandler.closeDatabase())

  const createForm = (overrides: Record<string, unknown> = {}) =>
    MultirespondentFormModel.create({
      title: 'mrf form',
      admin: defaultUser._id,
      responseMode: FormResponseMode.Multirespondent,
      // A real key, so remarks can be stored encrypted.
      publicKey: formsgSdk.crypto.generate().publicKey,
      workflow: [step('one@example.com'), step('two@example.com')],
      ...overrides,
    })

  const createSubmission = (
    formId: unknown,
    {
      submittedSteps = [
        {
          isApproval: false,
          submittedAt: new Date().toISOString(),
          nextStepRecipientEmails: ['two@example.com'],
        },
      ],
    }: {
      submittedSteps?: Record<string, unknown>[]
    } = {},
  ) =>
    MultirespondentSubmission.create({
      form: formId,
      submissionType: SubmissionType.Multirespondent,
      form_fields: [],
      form_logics: [],
      workflow: [step('one@example.com'), step('two@example.com')],
      submissionPublicKey: 'pk',
      encryptedSubmissionSecretKey: 'esk',
      encryptedContent: 'ec',
      version: 3,
      workflowStep: submittedSteps.length - 1,
      submittedSteps,
    })

  const stop = (
    formId: unknown,
    submissionId: unknown,
    emails: unknown,
    remarks?: string,
  ) =>
    request
      .post(`/admin/forms/${formId}/submissions/${submissionId}/stop`)
      .send({ emails, remarks })

  it('stops the workflow, records the event and emails the chosen people', async () => {
    const sendSpy = jest.spyOn(MailService, 'sendMrfWorkflowStoppedEmail')
    const form = await createForm()
    const submission = await createSubmission(form._id)

    const response = await stop(
      form._id,
      submission._id,
      ['Records@Example.com'],
      'Duplicate application',
    )

    expect(response.status).toEqual(200)
    expect(response.body.stoppedAt).toEqual(expect.any(String))
    const stored = await MultirespondentSubmission.findById(submission._id)
    expect(stored?.stoppedAt).toBeInstanceOf(Date)
    expect(String(stored?.stoppedBy)).toEqual(String(defaultUser._id))
    expect(stored?.workflowEvents).toHaveLength(1)
    expect(stored?.workflowEvents?.[0]).toMatchObject({
      type: WorkflowEventType.Stopped,
      actorEmail: defaultUser.email,
      stepNumber: 2,
      emails: ['records@example.com'],
    })
    expect(sendSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        emails: ['records@example.com'],
        remarks: 'Duplicate application',
      }),
    )
  })

  it('stops a workflow sent back to step 1', async () => {
    const form = await createForm()
    const submission = await createSubmission(form._id, { submittedSteps: [] })

    const response = await stop(form._id, submission._id, [])

    expect(response.status).toEqual(200)
    const stored = await MultirespondentSubmission.findById(submission._id)
    expect(stored?.stoppedAt).toBeInstanceOf(Date)
    expect(stored?.workflowEvents?.[0]).toMatchObject({
      type: WorkflowEventType.Stopped,
      stepNumber: 1,
    })
  })

  it('sends no email when nobody is chosen', async () => {
    const sendSpy = jest.spyOn(MailService, 'sendMrfWorkflowStoppedEmail')
    const form = await createForm()
    const submission = await createSubmission(form._id)

    const response = await stop(form._id, submission._id, [])

    expect(response.status).toEqual(200)
    expect(sendSpy).not.toHaveBeenCalled()
  })

  it('returns 403 with the flag off', async () => {
    isFlagOn = false
    const form = await createForm()
    const submission = await createSubmission(form._id)

    const response = await stop(form._id, submission._id, [])

    expect(response.status).toEqual(403)
    const stored = await MultirespondentSubmission.findById(submission._id)
    expect(stored?.stoppedAt).toBeUndefined()
  })

  describe('with the flag targeted by admin email', () => {
    const initGrowthbook = async (allowedEmails: string[]) => {
      realGrowthbook = new GrowthBook()
      await realGrowthbook.init({
        payload: {
          features: {
            'workflow-actions': {
              defaultValue: true,
              rules: [
                {
                  condition: { adminEmail: { $nin: allowedEmails } },
                  force: false,
                },
              ],
            },
          },
        },
      })
    }

    it('lets an allowlisted admin stop the workflow', async () => {
      await initGrowthbook([defaultUser.email])
      const form = await createForm()
      const submission = await createSubmission(form._id)

      const response = await stop(form._id, submission._id, [])

      expect(response.status).toEqual(200)
    })

    it('returns 403 for an admin outside the allowlist', async () => {
      await initGrowthbook(['someone-else@test.gov.sg'])
      const form = await createForm()
      const submission = await createSubmission(form._id)

      const response = await stop(form._id, submission._id, [])

      expect(response.status).toEqual(403)
    })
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

    const response = await stop(form._id, submission._id, [])

    expect(response.status).toEqual(403)
  })

  it('lets an editor collaborator stop the workflow', async () => {
    const owner = await dbHandler.insertUser({
      agencyId: defaultUser.agency as never,
      mailName: 'owner',
    })
    const form = await createForm({
      admin: owner._id,
      permissionList: [{ email: defaultUser.email, write: true }],
    })
    const submission = await createSubmission(form._id)

    const response = await stop(form._id, submission._id, [])

    expect(response.status).toEqual(200)
  })

  it('returns 409 for a workflow that is no longer pending', async () => {
    const form = await createForm()
    const submission = await createSubmission(form._id, {
      submittedSteps: [
        { isApproval: false, submittedAt: new Date().toISOString() },
        {
          isApproval: true,
          status: WorkflowStatus.REJECTED,
          submittedAt: new Date().toISOString(),
        },
      ],
    })

    const response = await stop(form._id, submission._id, [])

    expect(response.status).toEqual(409)
  })

  it('returns 400 for an invalid email', async () => {
    const form = await createForm()
    const submission = await createSubmission(form._id)

    const response = await stop(form._id, submission._id, ['not-an-email'])

    expect(response.status).toEqual(400)
  })
})
