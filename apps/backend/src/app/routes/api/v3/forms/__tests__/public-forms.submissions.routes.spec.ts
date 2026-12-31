import { setupApp } from '__tests__/integration/helpers/express-setup'
import { generateDefaultField } from '__tests__/unit/backend/helpers/generate-form-data'
import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { MAX_ATTACHMENTS_PER_FIELD } from 'formsg-shared/constants'
import { BasicField, FormAuthType, FormStatus } from 'formsg-shared/types'
import jwt from 'jsonwebtoken'
import { omit } from 'lodash'
import mongoose from 'mongoose'
import session, { Session } from 'supertest-session'

import { MAX_PRESIGNED_POST_ATTACHMENTS } from 'src/app/modules/submission/submission.constants'
import { s3Operations } from 'src/app/utils/aws-s3'
import { FormFieldSchema } from 'src/types'

import {
  MOCK_COOKIE_AGE,
  MOCK_MYINFO_JWT,
  MOCK_UINFIN,
} from '../../../../../modules/myinfo/__tests__/myinfo.test.constants'
import { MYINFO_LOGIN_COOKIE_NAME } from '../../../../../modules/myinfo/myinfo.constants'
import getMyInfoHashModel from '../../../../../modules/myinfo/myinfo_hash.model'
import {
  CpOidcClient,
  SpOidcClient,
} from '../../../../../modules/spcp/spcp.oidc.client'
// Import last so mocks are imported correctly
// eslint-disable-next-line import/first
import { PublicFormsRouter } from '../public-forms.routes'

import {
  MOCK_ATTACHMENT_RESPONSE,
  MOCK_CHECKBOX_FIELD,
  MOCK_CHECKBOX_RESPONSE,
  MOCK_OPTIONAL_VERIFIED_FIELD,
  MOCK_OPTIONAL_VERIFIED_RESPONSE,
  MOCK_SECTION_FIELD,
  MOCK_SECTION_RESPONSE,
  MOCK_STORAGE_NO_RESPONSES_BODY,
  MOCK_TEXT_FIELD,
  MOCK_TEXTFIELD_RESPONSE,
} from './public-forms.routes.spec.constants'

const MyInfoHashModel = getMyInfoHashModel(mongoose)

const MockCpOidcClient = jest.mocked(CpOidcClient)

jest.mock('../../../../../modules/spcp/spcp.oidc.client')

jest.mock('src/app/utils/limit-rate')

jest.mock('nodemailer', () => ({
  createTransport: jest.fn().mockReturnValue({
    sendMail: jest.fn().mockResolvedValue(true),
  }),
}))

const app = setupApp('/forms', PublicFormsRouter)

describe('public-form.submissions.routes', () => {
  let request: Session

  const mockCpClient = jest.mocked(MockCpOidcClient.mock.instances[0])

  beforeAll(async () => await dbHandler.connect())
  beforeEach(async () => {
    request = session(app)
  })
  afterEach(async () => {
    await dbHandler.clearDatabase()
    jest.restoreAllMocks()
  })

  afterAll(async () => await dbHandler.closeDatabase())

  describe('POST /forms/submissions/storage/email-mode-feedback', () => {
    it('should return 401 when user is not logged in', async () => {
      // Act
      const response = await request
        .post('/forms/submissions/storage/email-mode-feedback')
        .send({})

      // Assert
      expect(response.status).toEqual(401)
      expect(response.body).toEqual({
        message: 'User is unauthorized.',
        messageKey: 'features.login.backendErrors.unauthorized',
      })
    })
  })

  describe('SP, CP and MyInfo authentication', () => {
    describe('SingPass', () => {
      it('should return 200 when submission is valid', async () => {
        // Arrange
        jest.spyOn(SpOidcClient.prototype, 'verifyJwt').mockResolvedValueOnce({
          userName: 'S1234567A',
        })

        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            esrvcId: 'mockEsrvcId',
            authType: FormAuthType.SP,
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
          .query({ captchaResponse: 'null', captchaType: '' })
          .set('Cookie', ['jwtSp=mockJwt'])

        // Assert
        expect(response.status).toBe(200)
        expect(response.body).toEqual({
          message: 'Form submission successful.',
          messageKey: 'features.publicForm.backendSuccess.submittedWithPeriod',
          submissionId: expect.any(String),
          timestamp: expect.any(Number),
        })
      })

      it('should return 401 when submission does not have JWT', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            esrvcId: 'mockEsrvcId',
            authType: FormAuthType.SP,
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
          .query({ captchaResponse: 'null', captchaType: '' })
        // Note cookie is not set

        // Assert
        expect(response.status).toBe(401)
        expect(response.body).toEqual({
          message:
            'Something went wrong with your login. Please try logging in and submitting again.',
          messageKey:
            'features.publicForm.backendErrors.submission.loginFailed',
          spcpSubmissionFailure: true,
        })
      })

      it('should return 401 when submission has the wrong JWT type', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            esrvcId: 'mockEsrvcId',
            authType: FormAuthType.SP,
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
          .query({ captchaResponse: 'null', captchaType: '' })
          // Note cookie is for CorpPass, not SingPass
          .set('Cookie', ['jwtCp=mockJwt'])

        // Assert
        expect(response.status).toBe(401)
        expect(response.body).toEqual({
          message:
            'Something went wrong with your login. Please try logging in and submitting again.',
          messageKey:
            'features.publicForm.backendErrors.submission.loginFailed',
          spcpSubmissionFailure: true,
        })
      })

      it('should return 401 when submission has invalid JWT', async () => {
        // Arrange
        // Mock auth client to return error when decoding JWT
        jest
          .spyOn(SpOidcClient.prototype, 'verifyJwt')
          .mockRejectedValueOnce(new Error())

        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            esrvcId: 'mockEsrvcId',
            authType: FormAuthType.SP,
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
          .query({ captchaResponse: 'null', captchaType: '' })
          .set('Cookie', ['jwtSp=mockJwt'])

        // Assert
        expect(response.status).toBe(401)
        expect(response.body).toEqual({
          message:
            'Something went wrong with your login. Please try logging in and submitting again.',
          messageKey:
            'features.publicForm.backendErrors.submission.loginFailed',
          spcpSubmissionFailure: true,
        })
      })

      it('should return 401 when submission has JWT with the wrong shape', async () => {
        // Arrange
        // Mock auth client to return wrong decoded shape
        jest.spyOn(SpOidcClient.prototype, 'verifyJwt').mockResolvedValueOnce({
          wrongKey: 'S1234567A',
        })

        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            esrvcId: 'mockEsrvcId',
            authType: FormAuthType.SP,
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
          .query({ captchaResponse: 'null', captchaType: '' })
          .set('Cookie', ['jwtSp=mockJwt'])

        // Assert
        expect(response.status).toBe(401)
        expect(response.body).toEqual({
          message:
            'Something went wrong with your login. Please try logging in and submitting again.',
          messageKey:
            'features.publicForm.backendErrors.submission.loginFailed',
          spcpSubmissionFailure: true,
        })
      })
    })

    describe('MyInfo', () => {
      afterEach(() => jest.restoreAllMocks())

      it('should return 200 when submission is valid', async () => {
        // Arrange
        // Ignore TS errors as .verify has multiple overloads
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        jest.spyOn(jwt, 'verify').mockReturnValue({ uinFin: MOCK_UINFIN })
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            esrvcId: 'mockEsrvcId',
            authType: FormAuthType.MyInfo,
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })
        await MyInfoHashModel.updateHashes(
          MOCK_UINFIN,
          form._id,
          {},
          MOCK_COOKIE_AGE,
        )

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
          .query({ captchaResponse: 'null', captchaType: '' })
          .set('Cookie', [
            // The j: indicates that the cookie is in JSON
            `${MYINFO_LOGIN_COOKIE_NAME}=j:${encodeURIComponent(
              MOCK_MYINFO_JWT,
            )}`,
          ])

        // Assert
        // expect(response.status).toBe(200)
        expect(response.body).toEqual({
          message: 'Form submission successful.',
          messageKey: 'features.publicForm.backendSuccess.submittedWithPeriod',
          submissionId: expect.any(String),
          timestamp: expect.any(Number),
        })
      })

      it('should return 401 when submission is missing MyInfo cookie', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            esrvcId: 'mockEsrvcId',
            authType: FormAuthType.MyInfo,
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
          .query({ captchaResponse: 'null', captchaType: '' })
        // Note cookie is not set

        // Assert
        expect(response.status).toBe(401)
        expect(response.body).toEqual({
          message:
            'Something went wrong with your login. Please try logging in and submitting again.',
          messageKey:
            'features.publicForm.backendErrors.submission.loginFailed',
          spcpSubmissionFailure: true,
        })
      })

      it('should return 401 when submission has the wrong cookie type', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            esrvcId: 'mockEsrvcId',
            authType: FormAuthType.MyInfo,
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
          .query({ captchaResponse: 'null', captchaType: '' })
          // Note cookie is for SingPass, not MyInfo
          .set('Cookie', ['jwtSp=mockJwt'])

        // Assert
        expect(response.status).toBe(401)
        expect(response.body).toEqual({
          message:
            'Something went wrong with your login. Please try logging in and submitting again.',
          messageKey:
            'features.publicForm.backendErrors.submission.loginFailed',
          spcpSubmissionFailure: true,
        })
      })

      it('should return 401 when submission has invalid cookie', async () => {
        // Arrange
        jest.spyOn(jwt, 'verify').mockImplementationOnce(() => {
          throw new Error()
        })
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            esrvcId: 'mockEsrvcId',
            authType: FormAuthType.MyInfo,
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
          .query({ captchaResponse: 'null', captchaType: '' })
          .set('Cookie', [`${MYINFO_LOGIN_COOKIE_NAME}=${MOCK_MYINFO_JWT}`])

        // Assert
        expect(response.status).toBe(401)
        expect(response.body).toEqual({
          message:
            'Something went wrong with your login. Please try logging in and submitting again.',
          messageKey:
            'features.publicForm.backendErrors.submission.loginFailed',
          spcpSubmissionFailure: true,
        })
      })

      it('should return 401 when submission has cookie with the wrong shape', async () => {
        // Arrange
        jest
          .spyOn(jwt, 'verify')
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          // @ts-ignore
          .mockReturnValueOnce({ someKey: 'someValue' })
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            esrvcId: 'mockEsrvcId',
            authType: FormAuthType.MyInfo,
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
          .query({ captchaResponse: 'null', captchaType: '' })
          .set('Cookie', [
            // The j: indicates that the cookie is in JSON
            `${MYINFO_LOGIN_COOKIE_NAME}=j:${MOCK_MYINFO_JWT}`,
          ])

        // Assert
        expect(response.status).toBe(401)
        expect(response.body).toEqual({
          message:
            'Something went wrong with your login. Please try logging in and submitting again.',
          messageKey:
            'features.publicForm.backendErrors.submission.loginFailed',
          spcpSubmissionFailure: true,
        })
      })
    })

    describe('CorpPass', () => {
      it('should return 200 when submission is valid', async () => {
        // Arrange
        mockCpClient.verifyJwt.mockResolvedValueOnce({
          userName: 'S1234567A',
          userInfo: 'MyCorpPassUEN',
        })
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            esrvcId: 'mockEsrvcId',
            authType: FormAuthType.CP,
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
          .query({ captchaResponse: 'null', captchaType: '' })
          .set('Cookie', ['jwtCp=mockJwt'])

        // Assert
        expect(response.status).toBe(200)
        expect(response.body).toEqual({
          message: 'Form submission successful.',
          messageKey: 'features.publicForm.backendSuccess.submittedWithPeriod',
          submissionId: expect.any(String),
          timestamp: expect.any(Number),
        })
      })

      it('should return 401 when submission does not have JWT', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            esrvcId: 'mockEsrvcId',
            authType: FormAuthType.CP,
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
          .query({ captchaResponse: 'null', captchaType: '' })
        // Note cookie is not set

        // Assert
        expect(response.status).toBe(401)
        expect(response.body).toEqual({
          message:
            'Something went wrong with your login. Please try logging in and submitting again.',
          messageKey:
            'features.publicForm.backendErrors.submission.loginFailed',
          spcpSubmissionFailure: true,
        })
      })

      it('should return 401 when submission has the wrong JWT type', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            esrvcId: 'mockEsrvcId',
            authType: FormAuthType.CP,
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
          .query({ captchaResponse: 'null', captchaType: '' })
          // Note cookie is for SingPass, not CorpPass
          .set('Cookie', ['jwtSp=mockJwt'])

        // Assert
        expect(response.status).toBe(401)
        expect(response.body).toEqual({
          message:
            'Something went wrong with your login. Please try logging in and submitting again.',
          messageKey:
            'features.publicForm.backendErrors.submission.loginFailed',
          spcpSubmissionFailure: true,
        })
      })

      it('should return 401 when submission has invalid JWT', async () => {
        // Arrange
        // Mock auth client to return error when decoding JWT
        mockCpClient.verifyJwt.mockRejectedValueOnce(new Error())
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            esrvcId: 'mockEsrvcId',
            authType: FormAuthType.CP,
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
          .query({ captchaResponse: 'null', captchaType: '' })
          .set('Cookie', ['jwtCp=mockJwt'])

        // Assert
        expect(response.status).toBe(401)
        expect(response.body).toEqual({
          message:
            'Something went wrong with your login. Please try logging in and submitting again.',
          messageKey:
            'features.publicForm.backendErrors.submission.loginFailed',
          spcpSubmissionFailure: true,
        })
      })

      it('should return 401 when submission has JWT with the wrong shape', async () => {
        // Arrange
        // Mock auth client to return wrong decoded JWT shape
        mockCpClient.verifyJwt.mockResolvedValueOnce({
          wrongKey: 'S1234567A',
        })
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            esrvcId: 'mockEsrvcId',
            authType: FormAuthType.CP,
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
          .query({ captchaResponse: 'null', captchaType: '' })
          .set('Cookie', ['jwtCp=mockJwt'])

        // Assert
        expect(response.status).toBe(401)
        expect(response.body).toEqual({
          message:
            'Something went wrong with your login. Please try logging in and submitting again.',
          messageKey:
            'features.publicForm.backendErrors.submission.loginFailed',
          spcpSubmissionFailure: true,
        })
      })
    })
  })

  describe('POST /forms/:formId/submissions/get-s3-presigned-post-data', () => {
    const FILE_MAP_1 = { id: '64ed84955ac23100636a00a0', size: 1 }
    const FILE_MAP_2 = { id: '64ed84a35ac23100636a00af', size: 19999999 }
    const MULTI_FIELD_ID = '64ed84b05ac23100636a00b3'
    const VALID_PAYLOAD = [FILE_MAP_1, FILE_MAP_2]
    const ATTACHMENT_FIELDS = [
      generateDefaultField(BasicField.Attachment, { _id: FILE_MAP_1.id }),
      generateDefaultField(BasicField.Attachment, { _id: FILE_MAP_2.id }),
    ]

    const insertFormWithAttachments = (
      formOptions: Record<string, unknown> = {},
    ) =>
      dbHandler.insertEncryptForm({
        formOptions: {
          esrvcId: 'mockEsrvcId',
          authType: FormAuthType.CP,
          hasCaptcha: false,
          status: FormStatus.Public,
          form_fields: ATTACHMENT_FIELDS,
          ...formOptions,
        },
      })

    it('should return 400 if payload is not an array', async () => {
      const { form } = await insertFormWithAttachments()

      const response = await request
        .post(`/forms/${form._id}/submissions/get-s3-presigned-post-data`)
        .send(FILE_MAP_1)

      expect(response.status).toBe(400)
      expect(response.body).toEqual({
        error: 'Bad Request',
        message: 'Validation failed',
        statusCode: 400,
        validation: {
          body: expect.objectContaining({
            message: '"value" must be an array',
            source: 'body',
          }),
        },
      })
    })

    it('should return 400 before signing if payload has too many attachments', async () => {
      const { form } = await insertFormWithAttachments()
      const awsSpy = jest.spyOn(s3Operations, 'createPresignedPost')
      const OVERSIZED_PAYLOAD = Array.from(
        { length: MAX_PRESIGNED_POST_ATTACHMENTS + 1 },
        () => ({ id: new mongoose.Types.ObjectId().toHexString(), size: 1 }),
      )

      const response = await request
        .post(`/forms/${form._id}/submissions/get-s3-presigned-post-data`)
        .send(OVERSIZED_PAYLOAD)

      expect(response.status).toBe(400)
      expect(response.body).toEqual({
        error: 'Bad Request',
        message: 'Validation failed',
        statusCode: 400,
        validation: {
          body: expect.objectContaining({
            message: `"value" must contain less than or equal to ${MAX_PRESIGNED_POST_ATTACHMENTS} items`,
            source: 'body',
          }),
        },
      })
      expect(awsSpy).not.toHaveBeenCalled()
    })

    it.each([
      'invalidObjectId',
      `${FILE_MAP_1.id}:${MAX_ATTACHMENTS_PER_FIELD}`,
    ])('should return 400 if id is %s', async (id) => {
      const { form } = await insertFormWithAttachments()

      const INVALID_ID_PAYLOAD = JSON.parse(JSON.stringify(VALID_PAYLOAD))
      INVALID_ID_PAYLOAD[0].id = id

      const response = await request
        .post(`/forms/${form._id}/submissions/get-s3-presigned-post-data`)
        .send(INVALID_ID_PAYLOAD)

      expect(response.status).toBe(400)
      expect(response.body).toEqual({
        error: 'Bad Request',
        message: 'Validation failed',
        statusCode: 400,
        validation: {
          body: expect.objectContaining({
            keys: ['0.id'],
            message: '"[0].id" contains an invalid value',
            source: 'body',
          }),
        },
      })
    })

    it.each([
      [0, '"[0].size" must be greater than or equal to 1'],
      [-5, '"[0].size" must be greater than or equal to 1'],
      [1.5, '"[0].size" must be an integer'],
    ])('should return 400 if size is %s', async (size, message) => {
      const { form } = await insertFormWithAttachments()
      const awsSpy = jest.spyOn(s3Operations, 'createPresignedPost')

      const INVALID_SIZE_PAYLOAD = JSON.parse(JSON.stringify(VALID_PAYLOAD))
      INVALID_SIZE_PAYLOAD[0].size = size

      const response = await request
        .post(`/forms/${form._id}/submissions/get-s3-presigned-post-data`)
        .send(INVALID_SIZE_PAYLOAD)

      expect(response.status).toBe(400)
      expect(response.body).toEqual({
        error: 'Bad Request',
        message: 'Validation failed',
        statusCode: 400,
        validation: {
          body: expect.objectContaining({
            keys: ['0.size'],
            message,
            source: 'body',
          }),
        },
      })
      expect(awsSpy).not.toHaveBeenCalled()
    })

    it('should return 400 if size of a file is higher than the limit (20MB)', async () => {
      const { form } = await insertFormWithAttachments()

      const INVALID_FILE_SIZE_PAYLOAD = JSON.parse(
        JSON.stringify(VALID_PAYLOAD),
      )
      INVALID_FILE_SIZE_PAYLOAD[1].size += 10000000

      const response = await request
        .post(`/forms/${form._id}/submissions/get-s3-presigned-post-data`)
        .send(INVALID_FILE_SIZE_PAYLOAD)

      expect(response.status).toBe(400)
      expect(response.body).toEqual({
        error: 'Bad Request',
        message: 'Validation failed',
        statusCode: 400,
        validation: {
          body: expect.objectContaining({
            keys: ['1.size'],
            message: '"[1].size" must be less than or equal to 20000000',
            source: 'body',
          }),
        },
      })
    })

    it('should return 400 if size of total file size is higher than the limit (20MB)', async () => {
      const { form } = await insertFormWithAttachments()

      const INVALID_TOTAL_FILE_SIZE_PAYLOAD = JSON.parse(
        JSON.stringify(VALID_PAYLOAD),
      )
      INVALID_TOTAL_FILE_SIZE_PAYLOAD[0].size += 1

      const response = await request
        .post(`/forms/${form._id}/submissions/get-s3-presigned-post-data`)
        .send(INVALID_TOTAL_FILE_SIZE_PAYLOAD)

      expect(response.status).toBe(400)
      expect(response.body).toEqual({
        error: 'Bad Request',
        message: 'Validation failed',
        statusCode: 400,
        validation: {
          body: expect.objectContaining({
            keys: [''],
            message: 'Total file size exceeds 20MB',
            source: 'body',
          }),
        },
      })
    })

    it('should return 404 without signing if the form does not exist', async () => {
      const awsSpy = jest.spyOn(s3Operations, 'createPresignedPost')
      const MOCK_FORM_ID = new mongoose.Types.ObjectId().toHexString()

      const response = await request
        .post(`/forms/${MOCK_FORM_ID}/submissions/get-s3-presigned-post-data`)
        .send(VALID_PAYLOAD)

      expect(response.status).toBe(404)
      expect(response.body).toEqual({
        message: 'Form not found',
        messageKey: 'features.publicForm.errors.notFound',
      })
      expect(awsSpy).not.toHaveBeenCalled()
    })

    it('should return 404 without signing if the form is private', async () => {
      const { form } = await insertFormWithAttachments({
        status: FormStatus.Private,
      })
      const awsSpy = jest.spyOn(s3Operations, 'createPresignedPost')

      const response = await request
        .post(`/forms/${form._id}/submissions/get-s3-presigned-post-data`)
        .send(VALID_PAYLOAD)

      expect(response.status).toBe(404)
      expect(response.body).toEqual({
        message:
          'This form has been taken down. For assistance, please contact the person who asked you to fill in this form.',
        messageKey: 'features.publicForm.errors.takenDown',
      })
      expect(awsSpy).not.toHaveBeenCalled()
    })

    it.each([
      ['not an attachment field of the form', '64ed84c15ac23100636a00c7'],
      ['indexed on a single-attachment field', `${FILE_MAP_1.id}:0`],
    ])('should return 400 without signing if an id is %s', async (_, id) => {
      const { form } = await insertFormWithAttachments()
      const awsSpy = jest.spyOn(s3Operations, 'createPresignedPost')

      const response = await request
        .post(`/forms/${form._id}/submissions/get-s3-presigned-post-data`)
        .send([FILE_MAP_1, { id, size: 1 }])

      expect(response.status).toBe(400)
      expect(response.body).toEqual({
        message:
          'Invalid field id. Field id should be a valid MongoDB ObjectId.',
      })
      expect(awsSpy).not.toHaveBeenCalled()
    })

    it('should return 500 if creating of presigned post data fails', async () => {
      const { form } = await insertFormWithAttachments()

      jest
        .spyOn(s3Operations, 'createPresignedPost')
        .mockRejectedValueOnce(new Error('some error'))

      const response = await request
        .post(`/forms/${form._id}/submissions/get-s3-presigned-post-data`)
        .send(VALID_PAYLOAD)

      expect(response.status).toBe(500)
      expect(response.body).toEqual({
        message: 'Could not create presigned post data. Please try again.',
      })
    })

    const expectedPresignedPostData = expect.objectContaining({
      fields: expect.objectContaining({
        Policy: expect.any(String),
        'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
        'X-Amz-Credential': expect.stringMatching(
          /^\w+\/\d{8}\/ap-southeast-1\/s3\/aws4_request$/,
        ),
        'X-Amz-Date': expect.stringMatching(/^\d{8}T\d{6}Z$/),
        'X-Amz-Signature': expect.any(String),
        bucket: expect.any(String),
        key: expect.any(String),
      }),
      url: expect.stringMatching(/^https?:\/\/\w+:?(\d*)?\/.+$/),
    })

    it('should return 200 with presigned post data for attachment fields of the form', async () => {
      const { form } = await insertFormWithAttachments()

      const response = await request
        .post(`/forms/${form._id}/submissions/get-s3-presigned-post-data`)
        .send(VALID_PAYLOAD)

      expect(response.status).toBe(200)
      expect(response.body).toEqual([
        expect.objectContaining({
          id: VALID_PAYLOAD[0].id,
          presignedPostData: expectedPresignedPostData,
        }),
        expect.objectContaining({
          id: VALID_PAYLOAD[1].id,
          presignedPostData: expectedPresignedPostData,
        }),
      ])
    })

    it('should return 200 for indexed ids of a multi-attachment field on a multirespondent form', async () => {
      const { form } = await dbHandler.insertMultirespondentForm({
        formOptions: {
          hasCaptcha: false,
          status: FormStatus.Public,
          form_fields: [
            generateDefaultField(BasicField.Attachment, {
              _id: MULTI_FIELD_ID,
              allowMultiple: true,
            }),
          ],
        },
      })
      const payload = [
        { id: `${MULTI_FIELD_ID}:0`, size: 1 },
        { id: `${MULTI_FIELD_ID}:1`, size: 1 },
      ]

      const response = await request
        .post(`/forms/${form._id}/submissions/get-s3-presigned-post-data`)
        .send(payload)

      expect(response.status).toBe(200)
      expect(response.body).toEqual(
        payload.map(({ id }) =>
          expect.objectContaining({
            id,
            presignedPostData: expectedPresignedPostData,
          }),
        ),
      )
    })
  })

  describe('POST /forms/:formId/submissions/storage', () => {
    describe('Joi validation', () => {
      it('should return 200 when submission is valid', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            esrvcId: 'mockEsrvcId',
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          // MOCK_RESPONSE contains all required keys
          .field(
            'body',
            JSON.stringify({
              responses: [MOCK_TEXTFIELD_RESPONSE],
              version: 2,
            }),
          )
          .query({ captchaResponse: 'null', captchaType: '' })

        // Assert
        expect(response.status).toBe(200)
        expect(response.body).toEqual({
          message: 'Form submission successful.',
          messageKey: 'features.publicForm.backendSuccess.submittedWithPeriod',
          submissionId: expect.any(String),
          timestamp: expect.any(Number),
        })
      })

      it('should return 200 when answer is empty string for optional field', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            esrvcId: 'mockEsrvcId',
            hasCaptcha: false,
            status: FormStatus.Public,
            form_fields: [
              { ...MOCK_TEXT_FIELD, required: false } as FormFieldSchema,
            ],
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field(
            'body',
            JSON.stringify({
              responses: [{ ...MOCK_TEXTFIELD_RESPONSE, answer: '' }],
              version: 2,
            }),
          )
          .query({ captchaResponse: 'null', captchaType: '' })

        // Assert
        expect(response.status).toBe(200)
        expect(response.body).toEqual({
          message: 'Form submission successful.',
          messageKey: 'features.publicForm.backendSuccess.submittedWithPeriod',
          submissionId: expect.any(String),
          timestamp: expect.any(Number),
        })
      })

      it('should return 200 when response has isHeader key', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            hasCaptcha: false,
            status: FormStatus.Public,
            form_fields: [MOCK_SECTION_FIELD],
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field(
            'body',
            JSON.stringify({
              responses: [{ ...MOCK_SECTION_RESPONSE, isHeader: true }],
              version: 2,
            }),
          )
          .query({ captchaResponse: 'null', captchaType: '' })

        // Assert
        expect(response.status).toBe(200)
        expect(response.body).toEqual({
          message: 'Form submission successful.',
          messageKey: 'features.publicForm.backendSuccess.submittedWithPeriod',
          submissionId: expect.any(String),
          timestamp: expect.any(Number),
        })
      })

      it('should return 200 when signature is empty string for optional verified field', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            hasCaptcha: false,
            status: FormStatus.Public,
            form_fields: [MOCK_OPTIONAL_VERIFIED_FIELD],
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field(
            'body',
            JSON.stringify({
              responses: [
                { ...MOCK_OPTIONAL_VERIFIED_RESPONSE, signature: '' },
              ],
              version: 2,
            }),
          )
          .query({ captchaResponse: 'null', captchaType: '' })

        // Assert
        expect(response.status).toBe(200)
        expect(response.body).toEqual({
          message: 'Form submission successful.',
          messageKey: 'features.publicForm.backendSuccess.submittedWithPeriod',
          submissionId: expect.any(String),
          timestamp: expect.any(Number),
        })
      })

      it('should return 200 when response has answerArray and no answer', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            hasCaptcha: false,
            status: FormStatus.Public,
            form_fields: [MOCK_CHECKBOX_FIELD],
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field(
            'body',
            JSON.stringify({
              responses: [MOCK_CHECKBOX_RESPONSE],
              version: 2,
            }),
          )
          .query({ captchaResponse: 'null', captchaType: '' })

        // Assert
        expect(response.status).toBe(200)
        expect(response.body).toEqual({
          message: 'Form submission successful.',
          messageKey: 'features.publicForm.backendSuccess.submittedWithPeriod',
          submissionId: expect.any(String),
          timestamp: expect.any(Number),
        })
      })

      it('should return 400 when version key is missing', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          // Note missing responses
          .field(
            'body',
            JSON.stringify({ responses: [MOCK_TEXTFIELD_RESPONSE] }),
          )
          .query({ captchaResponse: 'null', captchaType: '' })

        // Assert
        expect(response.status).toBe(400)
        expect(response.body.message).toEqual('Validation failed')
      })

      it('should return 400 when responses key is missing', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          // Note missing responses
          .field('body', JSON.stringify({ version: 2 }))
          .query({ captchaResponse: 'null', captchaType: '' })

        // Assert
        expect(response.status).toBe(400)
        expect(response.body.message).toEqual('Validation failed')
      })

      it('should return 400 when response is missing _id', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field(
            'body',
            JSON.stringify({
              responses: [omit(MOCK_TEXTFIELD_RESPONSE, '_id')],
              version: 2,
            }),
          )
          .query({ captchaResponse: 'null', captchaType: '' })

        // Assert
        expect(response.status).toBe(400)
        expect(response.body.message).toEqual('Validation failed')
      })

      it('should return 400 when response is missing fieldType', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field(
            'body',
            JSON.stringify({
              responses: [omit(MOCK_TEXTFIELD_RESPONSE, 'fieldType')],
              version: 2,
            }),
          )
          .query({ captchaResponse: 'null', captchaType: '' })

        // Assert
        expect(response.status).toBe(400)
        expect(response.body.message).toEqual('Validation failed')
      })

      it('should return 400 when response has invalid fieldType', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field(
            'body',
            JSON.stringify({
              responses: [
                { ...MOCK_TEXTFIELD_RESPONSE, fieldType: 'definitelyInvalid' },
              ],
              version: 2,
            }),
          )
          .query({ captchaResponse: 'null', captchaType: '' })

        // Assert
        expect(response.status).toBe(400)
        expect(response.body.message).toEqual('Validation failed')
      })

      it('should return 400 when response is missing answer', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field(
            'body',
            JSON.stringify({
              responses: [omit(MOCK_TEXTFIELD_RESPONSE, 'answer')],
              version: 2,
            }),
          )
          .query({ captchaResponse: 'null', captchaType: '' })

        // Assert
        expect(response.status).toBe(400)
        expect(response.body.message).toEqual('Validation failed')
      })

      it('should return 400 when response has both answer and answerArray', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field(
            'body',
            JSON.stringify({
              responses: [{ ...MOCK_TEXTFIELD_RESPONSE, answerArray: [] }],
              version: 2,
            }),
          )
          .query({ captchaResponse: 'null', captchaType: '' })

        // Assert
        expect(response.status).toBe(400)
        expect(response.body.message).toEqual('Validation failed')
      })

      it('should return 400 when attachment response has filename but not content', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field(
            'body',
            JSON.stringify({
              responses: [omit(MOCK_ATTACHMENT_RESPONSE), 'content'],
              version: 2,
            }),
          )
          .query({ captchaResponse: 'null', captchaType: '' })

        // Assert
        expect(response.status).toBe(400)
        expect(response.body.message).toEqual('Validation failed')
      })

      it('should return 400 when attachment response has content but not filename', async () => {
        // Arrange
        const { form } = await dbHandler.insertEncryptForm({
          formOptions: {
            hasCaptcha: false,
            status: FormStatus.Public,
          },
        })

        // Act
        const response = await request
          .post(`/forms/${form._id}/submissions/storage`)
          .field(
            'body',
            JSON.stringify({
              responses: [omit(MOCK_ATTACHMENT_RESPONSE), 'filename'],
              version: 2,
            }),
          )
          .query({ captchaResponse: 'null', captchaType: '' })

        // Assert
        expect(response.status).toBe(400)
        expect(response.body.message).toEqual('Validation failed')
      })
    })

    describe('SP, CP and MyInfo authentication', () => {
      describe('SingPass', () => {
        it('should return 200 when submission is valid', async () => {
          // Arrange
          jest
            .spyOn(SpOidcClient.prototype, 'verifyJwt')
            .mockResolvedValueOnce({
              userName: 'S1234567A',
            })

          const { form } = await dbHandler.insertEncryptForm({
            formOptions: {
              esrvcId: 'mockEsrvcId',
              authType: FormAuthType.SP,
              hasCaptcha: false,
              status: FormStatus.Public,
            },
          })

          // Act
          const response = await request
            .post(`/forms/${form._id}/submissions/storage`)
            .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
            .query({ captchaResponse: 'null', captchaType: '' })
            .set('Cookie', ['jwtSp=mockJwt'])

          // Assert
          expect(response.status).toBe(200)
          expect(response.body).toEqual({
            message: 'Form submission successful.',
            messageKey:
              'features.publicForm.backendSuccess.submittedWithPeriod',
            submissionId: expect.any(String),
            timestamp: expect.any(Number),
          })
        })

        it('should return 401 when submission does not have JWT', async () => {
          // Arrange
          const { form } = await dbHandler.insertEncryptForm({
            formOptions: {
              esrvcId: 'mockEsrvcId',
              authType: FormAuthType.SP,
              hasCaptcha: false,
              status: FormStatus.Public,
            },
          })

          // Act
          const response = await request
            .post(`/forms/${form._id}/submissions/storage`)
            .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
            .query({ captchaResponse: 'null', captchaType: '' })
          // Note cookie is not set

          // Assert
          expect(response.status).toBe(401)
          expect(response.body).toEqual({
            message:
              'Something went wrong with your login. Please try logging in and submitting again.',
            messageKey:
              'features.publicForm.backendErrors.submission.loginFailed',
            spcpSubmissionFailure: true,
          })
        })

        it('should return 401 when submission has the wrong JWT type', async () => {
          // Arrange
          const { form } = await dbHandler.insertEncryptForm({
            formOptions: {
              esrvcId: 'mockEsrvcId',
              authType: FormAuthType.SP,
              hasCaptcha: false,
              status: FormStatus.Public,
            },
          })

          // Act
          const response = await request
            .post(`/forms/${form._id}/submissions/storage`)
            .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
            .query({ captchaResponse: 'null', captchaType: '' })
            // Note cookie is for CorpPass, not SingPass
            .set('Cookie', ['jwtCp=mockJwt'])

          // Assert
          expect(response.status).toBe(401)
          expect(response.body).toEqual({
            message:
              'Something went wrong with your login. Please try logging in and submitting again.',
            messageKey:
              'features.publicForm.backendErrors.submission.loginFailed',
            spcpSubmissionFailure: true,
          })
        })

        it('should return 401 when submission has invalid JWT', async () => {
          // Arrange
          // Mock auth client to return error when decoding JWT
          jest
            .spyOn(SpOidcClient.prototype, 'verifyJwt')
            .mockRejectedValueOnce(new Error())

          const { form } = await dbHandler.insertEncryptForm({
            formOptions: {
              esrvcId: 'mockEsrvcId',
              authType: FormAuthType.SP,
              hasCaptcha: false,
              status: FormStatus.Public,
            },
          })

          // Act
          const response = await request
            .post(`/forms/${form._id}/submissions/storage`)
            .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
            .query({ captchaResponse: 'null', captchaType: '' })
            .set('Cookie', ['jwtSp=mockJwt'])

          // Assert
          expect(response.status).toBe(401)
          expect(response.body).toEqual({
            message:
              'Something went wrong with your login. Please try logging in and submitting again.',
            messageKey:
              'features.publicForm.backendErrors.submission.loginFailed',
            spcpSubmissionFailure: true,
          })
        })

        it('should return 401 when submission has JWT with the wrong shape', async () => {
          // Arrange
          // Mock auth client to return wrong decoded shape
          jest
            .spyOn(SpOidcClient.prototype, 'verifyJwt')
            .mockResolvedValueOnce({
              wrongKey: 'S1234567A',
            })

          const { form } = await dbHandler.insertEncryptForm({
            formOptions: {
              esrvcId: 'mockEsrvcId',
              authType: FormAuthType.SP,
              hasCaptcha: false,
              status: FormStatus.Public,
            },
          })

          // Act
          const response = await request
            .post(`/forms/${form._id}/submissions/storage`)
            .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
            .query({ captchaResponse: 'null', captchaType: '' })
            .set('Cookie', ['jwtSp=mockJwt'])

          // Assert
          expect(response.status).toBe(401)
          expect(response.body).toEqual({
            message:
              'Something went wrong with your login. Please try logging in and submitting again.',
            messageKey:
              'features.publicForm.backendErrors.submission.loginFailed',
            spcpSubmissionFailure: true,
          })
        })
      })

      describe('CorpPass', () => {
        it('should return 200 when submission is valid', async () => {
          // Arrange
          mockCpClient.verifyJwt.mockResolvedValueOnce({
            userName: 'S1234567A',
            userInfo: 'MyCorpPassUEN',
          })
          const { form } = await dbHandler.insertEncryptForm({
            formOptions: {
              esrvcId: 'mockEsrvcId',
              authType: FormAuthType.CP,
              hasCaptcha: false,
              status: FormStatus.Public,
            },
          })

          // Act
          const response = await request
            .post(`/forms/${form._id}/submissions/storage`)
            .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
            .query({ captchaResponse: 'null', captchaType: '' })
            .set('Cookie', ['jwtCp=mockJwt'])

          // Assert
          expect(response.status).toBe(200)
          expect(response.body).toEqual({
            message: 'Form submission successful.',
            messageKey:
              'features.publicForm.backendSuccess.submittedWithPeriod',
            submissionId: expect.any(String),
            timestamp: expect.any(Number),
          })
        })

        it('should return 401 when submission does not have JWT', async () => {
          // Arrange
          const { form } = await dbHandler.insertEncryptForm({
            formOptions: {
              esrvcId: 'mockEsrvcId',
              authType: FormAuthType.CP,
              hasCaptcha: false,
              status: FormStatus.Public,
            },
          })

          // Act
          const response = await request
            .post(`/forms/${form._id}/submissions/storage`)
            .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
            .query({ captchaResponse: 'null', captchaType: '' })
          // Note cookie is not set

          // Assert
          expect(response.status).toBe(401)
          expect(response.body).toEqual({
            message:
              'Something went wrong with your login. Please try logging in and submitting again.',
            messageKey:
              'features.publicForm.backendErrors.submission.loginFailed',
            spcpSubmissionFailure: true,
          })
        })

        it('should return 401 when submission has the wrong JWT type', async () => {
          // Arrange
          const { form } = await dbHandler.insertEncryptForm({
            formOptions: {
              esrvcId: 'mockEsrvcId',
              authType: FormAuthType.CP,
              hasCaptcha: false,
              status: FormStatus.Public,
            },
          })

          // Act
          const response = await request
            .post(`/forms/${form._id}/submissions/storage`)
            .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
            .query({ captchaResponse: 'null', captchaType: '' })
            // Note cookie is for SingPass, not CorpPass
            .set('Cookie', ['jwtSp=mockJwt'])

          // Assert
          expect(response.status).toBe(401)
          expect(response.body).toEqual({
            message:
              'Something went wrong with your login. Please try logging in and submitting again.',
            messageKey:
              'features.publicForm.backendErrors.submission.loginFailed',
            spcpSubmissionFailure: true,
          })
        })

        it('should return 401 when submission has invalid JWT', async () => {
          // Arrange
          // Mock auth client to return error when decoding JWT
          mockCpClient.verifyJwt.mockRejectedValueOnce(new Error())
          const { form } = await dbHandler.insertEncryptForm({
            formOptions: {
              esrvcId: 'mockEsrvcId',
              authType: FormAuthType.CP,
              hasCaptcha: false,
              status: FormStatus.Public,
            },
          })

          // Act
          const response = await request
            .post(`/forms/${form._id}/submissions/storage`)
            .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
            .query({ captchaResponse: 'null', captchaType: '' })
            .set('Cookie', ['jwtCp=mockJwt'])

          // Assert
          expect(response.status).toBe(401)
          expect(response.body).toEqual({
            message:
              'Something went wrong with your login. Please try logging in and submitting again.',
            messageKey:
              'features.publicForm.backendErrors.submission.loginFailed',
            spcpSubmissionFailure: true,
          })
        })

        it('should return 401 when submission has JWT with the wrong shape', async () => {
          // Arrange
          // Mock auth client to return wrong decoded JWT shape
          mockCpClient.verifyJwt.mockResolvedValueOnce({
            wrongKey: 'S1234567A',
          })
          const { form } = await dbHandler.insertEncryptForm({
            formOptions: {
              esrvcId: 'mockEsrvcId',
              authType: FormAuthType.CP,
              hasCaptcha: false,
              status: FormStatus.Public,
            },
          })

          // Act
          const response = await request
            .post(`/forms/${form._id}/submissions/storage`)
            .field('body', JSON.stringify(MOCK_STORAGE_NO_RESPONSES_BODY))
            .query({ captchaResponse: 'null', captchaType: '' })
            .set('Cookie', ['jwtCp=mockJwt'])

          // Assert
          expect(response.status).toBe(401)
          expect(response.body).toEqual({
            message:
              'Something went wrong with your login. Please try logging in and submitting again.',
            messageKey:
              'features.publicForm.backendErrors.submission.loginFailed',
            spcpSubmissionFailure: true,
          })
        })
      })
    })
  })
})
