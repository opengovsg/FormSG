import { setupApp } from '__tests__/integration/helpers/express-setup'
import { buildCelebrateError } from '__tests__/unit/backend/helpers/celebrate'
import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { SUPPORT_FORM_LINK } from 'formsg-shared/constants/links'
import { pick } from 'lodash'
import { errAsync, okAsync } from 'neverthrow'
import supertest, { Session } from 'supertest-session'
import validator from 'validator'

import { ADMIN_LOGIN_SESSION_COOKIE_NAME } from 'src/app/loaders/express/session'
import MailService from 'src/app/services/mail/mail.service'
import { HashingError } from 'src/app/utils/hash'
import * as OtpUtils from 'src/app/utils/otp'
import { AgencyDocument } from 'src/types'

import * as AuthService from '../../../../../modules/auth/auth.service'
import { DatabaseError } from '../../../../../modules/core/core.errors'
import * as UserService from '../../../../../modules/user/user.service'
import { MailSendError } from '../../../../../services/mail/mail.errors'
import { AuthRouter } from '../auth.routes'

const app = setupApp('/auth', AuthRouter)

describe('auth.routes', () => {
  let request: Session

  beforeAll(async () => await dbHandler.connect())
  beforeEach(() => {
    request = supertest(app)
  })
  afterEach(async () => {
    await dbHandler.clearDatabase()
    jest.restoreAllMocks()
  })
  afterAll(async () => await dbHandler.closeDatabase())

  describe('POST /auth/email/validate', () => {
    it('should return 400 when body.email is not provided as a param', async () => {
      // Act
      const response = await request.post('/auth/email/validate')

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({ body: { key: 'email' } }),
      )
    })

    it('should return 400 when body.email is invalid', async () => {
      // Arrange
      const invalidEmail = 'not an email'

      // Act
      const response = await request
        .post('/auth/email/validate')
        .send({ email: invalidEmail })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({
          body: { key: 'email', message: 'Please enter a valid email' },
        }),
      )
    })

    it('should return 401 when domain of body.email does not exist in Agency collection', async () => {
      // Arrange
      const validEmailWithInvalidDomain = 'test@example.com'

      // Act
      const response = await request
        .post('/auth/email/validate')
        .send({ email: validEmailWithInvalidDomain })

      // Assert
      expect(response.status).toEqual(401)
      expect(response.body).toEqual(
        'This is not a whitelisted public service email domain. Please log in with your official government or government-linked email address.',
      )
    })

    it('should return 200 when domain of body.email exists in Agency collection', async () => {
      // Arrange
      // Insert agency
      const validDomain = 'example.com'
      const validEmail = `test@${validDomain}`
      await dbHandler.insertAgency({ mailDomain: validDomain })

      // Act
      const response = await request
        .post('/auth/email/validate')
        .send({ email: validEmail })

      // Assert
      expect(response.status).toEqual(200)
      expect(response.text).toEqual('OK')
    })

    it('should return 200 when domain of body.email has a case-insensitive match in Agency collection', async () => {
      // Arrange
      // Insert agency
      const validDomain = 'example.com'
      const validEmail = `test@${validDomain}`
      await dbHandler.insertAgency({ mailDomain: validDomain })

      // Act
      const response = await request
        .post('/auth/email/validate')
        .send({ email: validEmail.toUpperCase() })

      // Assert
      expect(response.status).toEqual(200)
      expect(response.text).toEqual('OK')
    })

    it('should return 500 when validating domain returns a database error', async () => {
      // Arrange
      // Insert agency
      const validDomain = 'example.com'
      const validEmail = `test@${validDomain}`
      const mockErrorString = 'Unable to validate email domain.'
      await dbHandler.insertAgency({ mailDomain: validDomain })

      const getAgencySpy = jest
        .spyOn(AuthService, 'validateEmailDomain')
        .mockReturnValueOnce(errAsync(new DatabaseError(mockErrorString)))

      // Act
      const response = await request
        .post('/auth/email/validate')
        .send({ email: validEmail })

      // Assert
      expect(getAgencySpy).toHaveBeenCalled()
      expect(response.status).toEqual(500)
      expect(response.body).toEqual(mockErrorString)
    })
  })

  describe('POST /auth/otp/generate', () => {
    const VALID_DOMAIN = 'example.com'
    const VALID_EMAIL = `test@${VALID_DOMAIN}`
    const INVALID_DOMAIN = 'example.org'
    const MOCK_OTP_PREFIX = 'ABC'

    beforeEach(async () => dbHandler.insertAgency({ mailDomain: VALID_DOMAIN }))

    it('should return 400 when body.email is not provided as a param', async () => {
      // Act
      const response = await request.post('/auth/otp/generate')

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({ body: { key: 'email' } }),
      )
    })

    it('should return 400 when body.email is invalid', async () => {
      // Arrange
      const invalidEmail = 'not an email'

      // Act
      const response = await request
        .post('/auth/otp/generate')
        .send({ email: invalidEmail })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual({
        ...buildCelebrateError(
          {
            body: { key: 'email', message: 'Please enter a valid email' },
          },
          { message: 'Please enter a valid email' },
        ),
        messageKey: 'features.login.backendErrors.invalidEmail',
      })
    })

    it('should return 401 when domain of body.email does not exist in Agency collection', async () => {
      // Arrange
      const validEmailWithInvalidDomain = `test@${INVALID_DOMAIN}`
      expect(validator.isEmail(validEmailWithInvalidDomain)).toEqual(true)

      // Act
      const response = await request
        .post('/auth/otp/generate')
        .send({ email: validEmailWithInvalidDomain })

      // Assert
      expect(response.status).toEqual(401)
      expect(response.body).toEqual({
        message:
          'This is not a whitelisted public service email domain. Please log in with your official government or government-linked email address.',
        messageKey: 'features.login.backendErrors.invalidDomain',
      })
    })

    it('should return 500 when error occurs whilst creating OTP', async () => {
      // Arrange
      const createLoginOtpSpy = jest
        .spyOn(AuthService, 'createLoginOtp')
        .mockReturnValueOnce(errAsync(new HashingError()))

      // Act
      const response = await request
        .post('/auth/otp/generate')
        .send({ email: VALID_EMAIL })

      // Assert
      expect(createLoginOtpSpy).toHaveBeenCalled()
      expect(response.status).toEqual(500)
      expect(response.body).toEqual({
        message:
          'Failed to create login OTP. Please try again later and if the problem persists, contact us.',
        messageKey: 'features.login.backendErrors.otpCreateFailed',
      })
    })

    it('should return 500 when error occurs whilst sending login OTP', async () => {
      // Arrange
      const sendLoginOtpSpy = jest
        .spyOn(MailService, 'sendLoginOtp')
        .mockReturnValueOnce(errAsync(new MailSendError('some error')))

      // Act
      const response = await request
        .post('/auth/otp/generate')
        .send({ email: VALID_EMAIL })

      // Assert
      expect(sendLoginOtpSpy).toHaveBeenCalled()
      expect(response.status).toEqual(500)
      expect(response.body).toEqual({
        message:
          'Failed to send login OTP. Please try again later and if the problem persists, contact us.',
        messageKey: 'features.login.backendErrors.otpSendFailed',
      })
    })

    it('should return 500 when validating domain returns a database error', async () => {
      // Arrange
      const getAgencySpy = jest
        .spyOn(AuthService, 'validateEmailDomain')
        .mockReturnValueOnce(errAsync(new DatabaseError()))

      // Act
      const response = await request
        .post('/auth/otp/generate')
        .send({ email: VALID_EMAIL })

      // Assert
      expect(getAgencySpy).toHaveBeenCalled()
      expect(response.status).toEqual(500)
      expect(response.body).toEqual({
        message:
          'Failed to create login OTP. Please try again later and if the problem persists, contact us.',
        messageKey: 'features.login.backendErrors.otpCreateFailed',
      })
    })

    it('should return 200 when otp is sent successfully', async () => {
      // Arrange
      const sendLoginOtpSpy = jest
        .spyOn(MailService, 'sendLoginOtp')
        .mockReturnValueOnce(okAsync(true))
      jest.spyOn(OtpUtils, 'generateOtpPrefix').mockReturnValue(MOCK_OTP_PREFIX)

      // Act
      const response = await request
        .post('/auth/otp/generate')
        .send({ email: VALID_EMAIL })

      // Assert
      expect(sendLoginOtpSpy).toHaveBeenCalled()
      expect(response.status).toEqual(200)
      expect(response.body).toEqual({
        message: `OTP sent to ${VALID_EMAIL}`,
        otpPrefix: MOCK_OTP_PREFIX,
      })
    })

    it('should return 200 when otp is sent successfully and email is non-lowercase', async () => {
      // Arrange
      const sendLoginOtpSpy = jest
        .spyOn(MailService, 'sendLoginOtp')
        .mockReturnValueOnce(okAsync(true))
      jest.spyOn(OtpUtils, 'generateOtpPrefix').mockReturnValue(MOCK_OTP_PREFIX)

      // Act
      const response = await request
        .post('/auth/otp/generate')
        .send({ email: VALID_EMAIL.toUpperCase() })

      // Assert
      expect(sendLoginOtpSpy).toHaveBeenCalled()
      expect(response.status).toEqual(200)
      expect(response.body).toEqual({
        message: `OTP sent to ${VALID_EMAIL}`,
        otpPrefix: MOCK_OTP_PREFIX,
      })
    })
  })

  describe('POST /auth/otp/verify', () => {
    const MOCK_VALID_OTP = 'A1B2C3D4'
    const VALID_DOMAIN = 'example.com'
    const VALID_EMAIL = `test@${VALID_DOMAIN}`
    const INVALID_DOMAIN = 'example.org'

    let defaultAgency: AgencyDocument

    beforeEach(async () => {
      defaultAgency = await dbHandler.insertAgency({
        mailDomain: VALID_DOMAIN,
      })
      jest.spyOn(OtpUtils, 'generateOtp').mockReturnValue(MOCK_VALID_OTP)
    })

    it('should return 400 when body.email is not provided as a param', async () => {
      // Act
      const response = await request.post('/auth/otp/verify').send({
        otp: MOCK_VALID_OTP,
      })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({ body: { key: 'email' } }),
      )
    })

    it('should return 400 when body.otp is not provided as a param', async () => {
      // Act
      const response = await request.post('/auth/otp/verify').send({
        email: VALID_EMAIL,
      })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({ body: { key: 'otp' } }),
      )
    })

    it('should return 400 when body.email is invalid', async () => {
      // Arrange
      const invalidEmail = 'not an email'

      // Act
      const response = await request
        .post('/auth/otp/verify')
        .send({ email: invalidEmail, otp: MOCK_VALID_OTP })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual({
        ...buildCelebrateError(
          {
            body: { key: 'email', message: 'Please enter a valid email' },
          },
          { message: 'Please enter a valid email' },
        ),
        messageKey: 'features.login.backendErrors.invalidEmail',
      })
    })

    it('should return 400 when body.otp is not 8 characters long', async () => {
      // Act
      const response = await request.post('/auth/otp/verify').send({
        email: VALID_EMAIL,
        otp: 'A1B2C3D',
      })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual({
        ...buildCelebrateError(
          {
            body: { key: 'otp', message: 'Please enter a valid OTP' },
          },
          { message: 'Please enter a valid OTP' },
        ),
        messageKey: 'features.login.backendErrors.invalidOtpFormat',
      })
    })

    it('should return 400 when body.otp is 8 characters but does not consist purely of alphanumeric characters', async () => {
      // Act
      const response = await request.post('/auth/otp/verify').send({
        email: VALID_EMAIL,
        otp: '123ab!@#',
      })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual({
        ...buildCelebrateError(
          {
            body: { key: 'otp', message: 'Please enter a valid OTP' },
          },
          { message: 'Please enter a valid OTP' },
        ),
        messageKey: 'features.login.backendErrors.invalidOtpFormat',
      })
    })

    it('should return 401 when domain of body.email does not exist in Agency collection', async () => {
      // Arrange
      const validEmailWithInvalidDomain = `test@${INVALID_DOMAIN}`
      expect(validator.isEmail(validEmailWithInvalidDomain)).toEqual(true)

      // Act
      const response = await request
        .post('/auth/otp/verify')
        .send({ email: validEmailWithInvalidDomain, otp: MOCK_VALID_OTP })

      // Assert
      expect(response.status).toEqual(401)
      expect(response.body).toEqual({
        message:
          'This is not a whitelisted public service email domain. Please log in with your official government or government-linked email address.',
        messageKey: 'features.login.backendErrors.invalidDomain',
      })
    })

    it('should return 500 when validating domain returns a database error', async () => {
      // Arrange
      const getAgencySpy = jest
        .spyOn(AuthService, 'validateEmailDomain')
        .mockReturnValueOnce(errAsync(new DatabaseError()))

      // Act
      const response = await request
        .post('/auth/otp/verify')
        .send({ email: VALID_EMAIL, otp: MOCK_VALID_OTP })

      // Assert
      expect(getAgencySpy).toHaveBeenCalled()
      expect(response.status).toEqual(500)
      expect(response.body).toEqual({
        message: 'Something went wrong. Please try again.',
        messageKey: 'features.login.backendErrors.unexpected',
      })
    })

    it('should return 422 when hash does not exist for body.otp', async () => {
      // Act
      const response = await request
        .post('/auth/otp/verify')
        .send({ email: VALID_EMAIL, otp: MOCK_VALID_OTP })

      // Assert
      expect(response.status).toEqual(422)
      expect(response.body).toEqual({
        message: 'OTP has expired. Please request for a new OTP.',
        messageKey: 'features.login.backendErrors.otpExpired',
      })
    })

    it('should return 422 when body.otp is invalid', async () => {
      // Arrange
      const invalidOtp = 'ZZZZZZZZ'
      // Request for OTP so the hash exists.
      await requestForOtp(VALID_EMAIL)

      // Act
      const response = await request
        .post('/auth/otp/verify')
        .send({ email: VALID_EMAIL, otp: invalidOtp })

      // Assert
      expect(response.status).toEqual(422)
      expect(response.body).toEqual({
        message: 'OTP is invalid. Please try again.',
        messageKey: 'features.login.backendErrors.otpInvalid',
      })
    })

    it('should return 422 when invalid body.otp has been attempted too many times', async () => {
      // Arrange
      const invalidOtp = 'ZZZZZZZZ'
      // Request for OTP so the hash exists.
      await requestForOtp(VALID_EMAIL)

      // Act
      // Attempt invalid OTP for MAX_OTP_ATTEMPTS.
      // This has to be performed sequentially due to ECONNRESET issue on supertest
      // https://github.com/ladjs/supertest/issues/709
      const results = []
      for (let i = 0; i < AuthService.MAX_OTP_ATTEMPTS; i++) {
        const response = await request
          .post('/auth/otp/verify')
          .send({ email: VALID_EMAIL, otp: invalidOtp })
        results.push(pick(response, ['status', 'body']))
      }

      // Should be all invalid OTP responses.
      expect(results).toEqual(
        Array(AuthService.MAX_OTP_ATTEMPTS).fill({
          status: 422,
          body: {
            message: 'OTP is invalid. Please try again.',
            messageKey: 'features.login.backendErrors.otpInvalid',
          },
        }),
      )

      // Act again, this time with a valid OTP.
      const response = await request
        .post('/auth/otp/verify')
        .send({ email: VALID_EMAIL, otp: MOCK_VALID_OTP })

      // Assert
      // Should still reject with max OTP attempts error.
      expect(response.status).toEqual(422)
      expect(response.body).toEqual({
        message:
          'You have hit the max number of attempts. Please request for a new OTP.',
        messageKey: 'features.login.backendErrors.otpAttemptsExceeded',
      })
    })

    it('should return 200 with user object when body.otp is a valid OTP', async () => {
      // Arrange
      // Request for OTP so the hash exists.
      await requestForOtp(VALID_EMAIL)

      // Act
      const response = await request
        .post('/auth/otp/verify')
        .send({ email: VALID_EMAIL, otp: MOCK_VALID_OTP })

      // Assert
      expect(response.status).toEqual(200)
      // Body should be an user object.
      expect(response.body).toMatchObject({
        // Required since that's how the data is sent out from the application.
        agency: JSON.parse(JSON.stringify(defaultAgency.toObject())),
        _id: expect.any(String),
        created: expect.any(String),
        email: VALID_EMAIL,
      })
      // Should have session cookie returned.
      const sessionCookie = request.cookies.find(
        (cookie) => cookie.name === ADMIN_LOGIN_SESSION_COOKIE_NAME,
      )
      expect(sessionCookie).toBeDefined()
    })

    it('should return 200 with user object when body.otp is a valid OTP and body.email is non-lowercase', async () => {
      // Arrange
      // Request for OTP so the hash exists.
      await requestForOtp(VALID_EMAIL)

      // Act
      const response = await request
        .post('/auth/otp/verify')
        .send({ email: VALID_EMAIL.toUpperCase(), otp: MOCK_VALID_OTP })

      // Assert
      expect(response.status).toEqual(200)
      // Body should be an user object.
      expect(response.body).toMatchObject({
        // Required since that's how the data is sent out from the application.
        agency: JSON.parse(JSON.stringify(defaultAgency.toObject())),
        _id: expect.any(String),
        created: expect.any(String),
        email: VALID_EMAIL,
      })
      // Should have session cookie returned.
      const sessionCookie = request.cookies.find(
        (cookie) => cookie.name === ADMIN_LOGIN_SESSION_COOKIE_NAME,
      )
      expect(sessionCookie).toBeDefined()
    })

    it('should return 500 when upserting user document fails', async () => {
      // Arrange
      // Request for OTP so the hash exists.
      await requestForOtp(VALID_EMAIL)

      // Mock error returned when creating user
      const upsertSpy = jest
        .spyOn(UserService, 'retrieveUser')
        .mockReturnValueOnce(errAsync(new DatabaseError('some error')))

      // Act
      const response = await request
        .post('/auth/otp/verify')
        .send({ email: VALID_EMAIL, otp: MOCK_VALID_OTP })

      // Assert
      // Should have reached this spy.
      expect(upsertSpy).toHaveBeenCalled()
      expect(response.status).toEqual(500)
      expect(response.body).toEqual({
        message: expect.stringContaining('Failed to process OTP.'),
        messageKey: 'features.login.backendErrors.otpProcessFailed',
        messageParams: { supportFormUrl: SUPPORT_FORM_LINK },
      })
    })
  })

  describe('GET /auth/logout', () => {
    const MOCK_VALID_OTP = 'A1B2C3D4'
    const VALID_DOMAIN = 'example.com'
    const VALID_EMAIL = `test@${VALID_DOMAIN}`

    beforeEach(async () => {
      await dbHandler.insertAgency({
        mailDomain: VALID_DOMAIN,
      })
      jest.spyOn(OtpUtils, 'generateOtp').mockReturnValue(MOCK_VALID_OTP)
    })

    it('should return 200 and clear cookies when signout is successful', async () => {
      // Act
      // Sign in user
      await signInUser(VALID_EMAIL, MOCK_VALID_OTP)

      // Arrange
      const response = await request.get('/auth/logout')

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual({ message: 'Sign out successful' })
      // Login cookie should now be empty.
      expect(response.header['set-cookie'][0]).toEqual(
        expect.stringContaining(`${ADMIN_LOGIN_SESSION_COOKIE_NAME}=;`),
      )
    })

    it('should return 200 even when user has not signed in before', async () => {
      // Note that no log in calls have been made with request yet.
      // Act
      const response = await request.get('/auth/logout')

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual({ message: 'Sign out successful' })
    })
  })

  // Helper functions
  const requestForOtp = async (email: string) => {
    const MOCK_OTP_PREFIX = 'ABC'
    // Set that so no real mail is sent.
    jest.spyOn(MailService, 'sendLoginOtp').mockReturnValue(okAsync(true))
    jest.spyOn(OtpUtils, 'generateOtpPrefix').mockReturnValue(MOCK_OTP_PREFIX)

    const response = await request.post('/auth/otp/generate').send({ email })
    expect(response.body).toEqual({
      message: `OTP sent to ${email}`,
      otpPrefix: MOCK_OTP_PREFIX,
    })
  }

  const signInUser = async (email: string, otp: string) => {
    await requestForOtp(email)
    const response = await request.post('/auth/otp/verify').send({ email, otp })

    // Assert
    // Should have session cookie returned.
    const sessionCookie = request.cookies.find(
      (cookie) => cookie.name === ADMIN_LOGIN_SESSION_COOKIE_NAME,
    )
    expect(sessionCookie).toBeDefined()
    return response.body
  }
})
