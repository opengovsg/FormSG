import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import bcrypt from 'bcrypt'
import express, { Express } from 'express'
import { FormResponseMode, SubmissionType } from 'formsg-shared/types'
import mongoose, { Types } from 'mongoose'
import supertest, { Session } from 'supertest-session'

import { errorHandlerMiddlewares } from 'src/app/loaders/express/error-handler'
import parserMiddlewares from 'src/app/loaders/express/parser'
import sessionMiddlewares, {
  ADMIN_LOGIN_SESSION_COOKIE_NAME,
} from 'src/app/loaders/express/session'
import { getEncryptedFormModel } from 'src/app/models/form.server.model'
import { getEncryptSubmissionModel } from 'src/app/models/submission.server.model'
import { AdminFormsRouter } from 'src/app/routes/api/v3/admin/forms/admin-forms.routes'
import { IUserSchema } from 'src/types'

import { AdminFormsPublicRouter } from '../admin-forms.public.routes'

// Prevent rate limiting.
jest.mock('src/app/utils/limit-rate')
jest.mock('nodemailer', () => ({
  createTransport: jest.fn().mockReturnValue({
    sendMail: jest.fn().mockResolvedValue(true),
  }),
}))

// Avoid async refresh calls
jest.mock('src/app/modules/spcp/spcp.oidc.client.ts')

const EncryptFormModel = getEncryptedFormModel(mongoose)
const EncryptSubmissionModel = getEncryptSubmissionModel(mongoose)

const PUBLIC_FORMS_ROUTE = '/api/public/v1/admin/forms'
const MIXED_CASE_PUBLIC_FORMS_ROUTES = [
  '/API/public/v1/admin/forms',
  '/api/Public/v1/admin/forms',
  '/Api/PUBLIC/v1/admin/forms',
]
const V3_FORMS_ROUTE = '/api/v3/admin/forms'
const SESSION_PROBE_ROUTE = '/api/v3/session-probe'

const countSessions = () =>
  mongoose.connection.collection('sessions').countDocuments()

describe('admin-forms.public.routes', () => {
  let app: Express
  let request: Session
  let apiUser: IUserSchema
  let apiKey: string

  beforeAll(async () => {
    await dbHandler.connect()

    app = express()
    app.use(parserMiddlewares())
    app.use(sessionMiddlewares(mongoose.connection))
    app.get(SESSION_PROBE_ROUTE, (req, res) => {
      req.session.user = { _id: new Types.ObjectId() }
      return res.sendStatus(200)
    })
    app.use(PUBLIC_FORMS_ROUTE, AdminFormsPublicRouter)
    app.use(V3_FORMS_ROUTE, AdminFormsRouter)
    app.use(errorHandlerMiddlewares())
  })
  beforeEach(async () => {
    request = supertest(app)
    const userId = new Types.ObjectId()
    apiKey = `test_v1_${userId.toHexString()}_secretkey`
    const keyHash = await bcrypt.hash(apiKey, 1)
    const { user } = await dbHandler.insertFormCollectionReqs({
      userId,
      apiToken: { keyHash, createdAt: new Date(), lastUsedAt: new Date() },
    })
    apiUser = user
  })
  afterEach(async () => {
    await dbHandler.clearDatabase()
    await mongoose.connection.collection('sessions').deleteMany({})
    jest.restoreAllMocks()
  })
  afterAll(async () => await dbHandler.closeDatabase())

  describe('session middleware scope', () => {
    it('should still mint a session cookie for routes outside the public api', async () => {
      // Act
      const response = await request.get(SESSION_PROBE_ROUTE)

      // Assert
      expect(response.status).toEqual(200)
      expect(response.headers['set-cookie']).toEqual([
        expect.stringContaining(`${ADMIN_LOGIN_SESSION_COOKIE_NAME}=`),
      ])
      await expect(countSessions()).resolves.toEqual(1)
    })
  })

  describe(`GET ${PUBLIC_FORMS_ROUTE}`, () => {
    it('should return 200 without a session cookie or a stored session', async () => {
      // Act
      const response = await request
        .get(PUBLIC_FORMS_ROUTE)
        .set('Authorization', `Bearer ${apiKey}`)

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual([])
      expect(response.headers['set-cookie']).toBeUndefined()
      expect(request.cookies).toHaveLength(0)
      await expect(countSessions()).resolves.toEqual(0)
    })

    it('should return 401 without a session cookie when the api key is invalid', async () => {
      // Act
      const response = await request
        .get(PUBLIC_FORMS_ROUTE)
        .set(
          'Authorization',
          `Bearer test_v1_${apiUser._id.toHexString()}_wrongkey`,
        )

      // Assert
      expect(response.status).toEqual(401)
      expect(response.body).toEqual({ message: 'Invalid API Key' })
      expect(response.headers['set-cookie']).toBeUndefined()
      await expect(countSessions()).resolves.toEqual(0)
    })

    it('should return 401 when the authorisation header is missing', async () => {
      // Act
      const response = await request.get(PUBLIC_FORMS_ROUTE)

      // Assert
      expect(response.status).toEqual(401)
      expect(response.headers['set-cookie']).toBeUndefined()
    })
  })

  describe(`GET ${PUBLIC_FORMS_ROUTE}/:formId/submissions/download`, () => {
    it('should return 200 without a session cookie when downloading with attachments', async () => {
      // Arrange
      const form = await EncryptFormModel.create({
        title: 'api user form',
        admin: apiUser._id,
        responseMode: FormResponseMode.Encrypt,
        publicKey: 'vuUYOfkrC7eiyqZ1OCZhMcjAvMQ7R4Z4zzDWB+og4G4=',
      })

      // Act
      const response = await request
        .get(`${PUBLIC_FORMS_ROUTE}/${form._id}/submissions/download`)
        .query({ downloadAttachments: true })
        .set('Authorization', `Bearer ${apiKey}`)

      // Assert
      expect(response.status).toEqual(200)
      expect(response.headers['set-cookie']).toBeUndefined()
      await expect(countSessions()).resolves.toEqual(0)
    })
  })

  describe('mixed-case public api paths', () => {
    const createStorageForm = () =>
      EncryptFormModel.create({
        title: 'api user form',
        admin: apiUser._id,
        responseMode: FormResponseMode.Encrypt,
        publicKey: 'vuUYOfkrC7eiyqZ1OCZhMcjAvMQ7R4Z4zzDWB+og4G4=',
      })

    const expectNoSession = async (response: supertest.Response) => {
      expect(response.headers['set-cookie']).toBeUndefined()
      expect(request.cookies).toHaveLength(0)
      await expect(countSessions()).resolves.toEqual(0)
    }

    it.each(MIXED_CASE_PUBLIC_FORMS_ROUTES)(
      'should list forms via %s without minting a session',
      async (route) => {
        // Act
        const response = await request
          .get(route)
          .set('Authorization', `Bearer ${apiKey}`)

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body).toEqual([])
        await expectNoSession(response)
      },
    )

    it('should count submissions via /api/Public without minting a session', async () => {
      // Arrange
      const form = await createStorageForm()

      // Act
      const response = await request
        .get(`/api/Public/v1/admin/forms/${form._id}/submissions/count`)
        .set('Authorization', `Bearer ${apiKey}`)

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual(0)
      await expectNoSession(response)
    })

    it('should download zero submissions via /API/public without minting a session', async () => {
      // Arrange
      const form = await createStorageForm()

      // Act
      const response = await request
        .get(`/API/public/v1/admin/forms/${form._id}/submissions/download`)
        .set('Authorization', `Bearer ${apiKey}`)

      // Assert
      expect(response.status).toEqual(200)
      await expectNoSession(response)
    })

    it('should download one submission via /API/public without minting a session', async () => {
      // Arrange
      const form = await createStorageForm()
      const submission = await EncryptSubmissionModel.create({
        submissionType: SubmissionType.Encrypt,
        form: form._id,
        authType: form.authType,
        myInfoFields: [],
        encryptedContent: 'encryptedContent',
        version: 1,
      })

      // Act
      const response = await request
        .get(`/API/public/v1/admin/forms/${form._id}/submissions/download`)
        .set('Authorization', `Bearer ${apiKey}`)

      // Assert
      expect(response.status).toEqual(200)
      expect(response.text).toContain(submission._id.toHexString())
      await expectNoSession(response)
    })
  })

  describe('replaying a public api response against the admin api', () => {
    it('should return 401 from the v3 admin api after a successful api key request', async () => {
      // Arrange
      const publicResponse = await request
        .get(PUBLIC_FORMS_ROUTE)
        .set('Authorization', `Bearer ${apiKey}`)
      expect(publicResponse.status).toEqual(200)

      // Act
      const v3Response = await request.get(V3_FORMS_ROUTE)

      // Assert
      expect(request.cookies).toHaveLength(0)
      expect(v3Response.status).toEqual(401)
    })
  })
})
