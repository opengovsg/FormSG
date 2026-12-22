import expressHandler from '__tests__/unit/backend/helpers/jest-express'
import { SUPPORT_FORM_LINK } from 'formsg-shared/constants/links'
import { errAsync, okAsync } from 'neverthrow'

import MailService from 'src/app/services/mail/mail.service'
import { HashingError } from 'src/app/utils/hash'
import { AgencyDocument, IPopulatedUser } from 'src/types'

import { MailSendError } from '../../../services/mail/mail.errors'
import { DatabaseError } from '../../core/core.errors'
import * as UserService from '../../user/user.service'
import * as AuthController from '../auth.controller'
import { InvalidDomainError, InvalidOtpError } from '../auth.errors'
import * as AuthService from '../auth.service'

const VALID_EMAIL = 'test@example.com'

// Mock services invoked by AuthController
jest.mock('../auth.service')
jest.mock('../../user/user.service')
jest.mock('src/app/services/mail/mail.service')
const MockAuthService = jest.mocked(AuthService)
const MockMailService = jest.mocked(MailService)
const MockUserService = jest.mocked(UserService)

describe('auth.controller', () => {
  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('handleCheckUser', () => {
    const MOCK_REQ = expressHandler.mockRequest({
      body: { email: 'test@example.com' },
    })

    it('should return 200 when domain is valid', async () => {
      // Arrange
      const mockRes = expressHandler.mockResponse()
      MockAuthService.validateEmailDomain.mockReturnValueOnce(
        okAsync(<AgencyDocument>{}),
      )

      // Act
      await AuthController._handleCheckUser(MOCK_REQ, mockRes, jest.fn())

      // Assert
      expect(mockRes.sendStatus).toHaveBeenCalledWith(200)
    })

    it('should return 401 when retrieving agency returns an InvalidDomainError', async () => {
      // Arrange
      const expectedError = new InvalidDomainError()
      const mockRes = expressHandler.mockResponse()
      MockAuthService.validateEmailDomain.mockReturnValueOnce(
        errAsync(expectedError),
      )

      // Act
      await AuthController._handleCheckUser(MOCK_REQ, mockRes, jest.fn())

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(401)
      expect(mockRes.json).toHaveBeenCalledWith(expectedError.message)
    })
  })

  describe('handleLoginSendOtp', () => {
    const MOCK_OTP = 'A1B2C3D4'
    const MOCK_OTP_PREFIX = 'ABC'
    const MOCK_REQ = expressHandler.mockRequest({
      body: { email: VALID_EMAIL },
    })

    it('should return 200 when login OTP is generated and sent to recipient successfully', async () => {
      // Arrange
      const mockRes = expressHandler.mockResponse()
      // Mock AuthService and MailService to return without errors
      MockAuthService.validateEmailDomain.mockReturnValueOnce(
        okAsync(<AgencyDocument>{}),
      )
      MockAuthService.createLoginOtp.mockReturnValueOnce(
        okAsync({ otp: MOCK_OTP, otpPrefix: MOCK_OTP_PREFIX }),
      )
      MockMailService.sendLoginOtp.mockReturnValueOnce(okAsync(true))

      // Act
      await AuthController._handleLoginSendOtp(MOCK_REQ, mockRes, jest.fn())

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(200)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: `OTP sent to ${VALID_EMAIL}`,
        otpPrefix: MOCK_OTP_PREFIX,
      })
      // Services should have been invoked.
      expect(MockAuthService.createLoginOtp).toHaveBeenCalledTimes(1)
      expect(MockMailService.sendLoginOtp).toHaveBeenCalledTimes(1)
    })

    it('should return 401 when retrieving agency returns InvalidDomainError', async () => {
      // Arrange
      const expectedError = new InvalidDomainError()
      const mockRes = expressHandler.mockResponse()
      MockAuthService.validateEmailDomain.mockReturnValueOnce(
        errAsync(expectedError),
      )

      // Act
      await AuthController._handleLoginSendOtp(MOCK_REQ, mockRes, jest.fn())

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(401)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: expectedError.message,
        messageKey: 'features.login.backendErrors.invalidDomain',
      })
    })

    it('should return 500 when there is an error generating login OTP', async () => {
      // Arrange
      const mockRes = expressHandler.mockResponse()
      MockAuthService.validateEmailDomain.mockReturnValueOnce(
        okAsync(<AgencyDocument>{}),
      )
      // Mock createLoginOtp failure
      MockAuthService.createLoginOtp.mockReturnValueOnce(
        errAsync(new DatabaseError('otp creation error')),
      )

      // Act
      await AuthController._handleLoginSendOtp(MOCK_REQ, mockRes, jest.fn())

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(500)
      expect(mockRes.json).toHaveBeenCalledWith({
        message:
          'Failed to create login OTP. Please try again later and if the problem persists, contact us.',
        messageKey: 'features.login.backendErrors.otpCreateFailed',
      })
      // Sending login OTP should not have been called.
      expect(MockAuthService.createLoginOtp).toHaveBeenCalledTimes(1)
      expect(MockMailService.sendLoginOtp).not.toHaveBeenCalled()
    })

    it('should return 500 when there is an error sending login OTP', async () => {
      // Arrange
      const mockRes = expressHandler.mockResponse()
      MockAuthService.validateEmailDomain.mockReturnValueOnce(
        okAsync(<AgencyDocument>{}),
      )
      // Mock createLoginOtp success but sendLoginOtp failure.
      MockAuthService.createLoginOtp.mockReturnValueOnce(
        okAsync({ otp: MOCK_OTP, otpPrefix: MOCK_OTP_PREFIX }),
      )
      MockMailService.sendLoginOtp.mockReturnValueOnce(
        errAsync(new MailSendError('send error')),
      )

      // Act
      await AuthController._handleLoginSendOtp(MOCK_REQ, mockRes, jest.fn())

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(500)
      expect(mockRes.json).toHaveBeenCalledWith({
        message:
          'Failed to send login OTP. Please try again later and if the problem persists, contact us.',
        messageKey: 'features.login.backendErrors.otpSendFailed',
      })
      // Services should have been invoked.
      expect(MockAuthService.createLoginOtp).toHaveBeenCalledTimes(1)
      expect(MockMailService.sendLoginOtp).toHaveBeenCalledTimes(1)
    })
  })

  describe('handleLoginVerifyOtp', () => {
    const MOCK_OTP = 'A1B2C3D4'
    const MOCK_REQ = expressHandler.mockRequest({
      body: { email: VALID_EMAIL, otp: MOCK_OTP },
      session: { regenerate: (cb: (err?: unknown) => void) => cb() },
    })
    const MOCK_AGENCY = { id: 'mock agency id' } as AgencyDocument

    it('should return 200 with the user when verification succeeds', async () => {
      // Arrange
      // Mock bare minimum mongo documents.
      const mockUser = {
        toObject: () => ({ id: 'imagine this is a user document from the db' }),
      } as IPopulatedUser
      const mockRes = expressHandler.mockResponse()

      // Mock all service success.
      MockAuthService.validateEmailDomain.mockReturnValueOnce(
        okAsync(MOCK_AGENCY),
      )
      MockAuthService.verifyLoginOtp.mockReturnValueOnce(okAsync(true))
      MockUserService.retrieveUser.mockReturnValueOnce(okAsync(mockUser))

      // Act
      await AuthController._handleLoginVerifyOtp(MOCK_REQ, mockRes, jest.fn())

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(200)
      expect(mockRes.json).toHaveBeenCalledWith(mockUser)
    })

    it('should regenerate the session before setting the user on success', async () => {
      // Arrange
      const mockUser = {
        toObject: () => ({ _id: 'mock-user-id' }),
      } as unknown as IPopulatedUser
      const mockRes = expressHandler.mockResponse()
      const mockReq = expressHandler.mockRequest({
        body: { email: VALID_EMAIL, otp: MOCK_OTP },
        session: { regenerate: (cb: (err?: unknown) => void) => cb() },
      })

      // Capture whether the user was already set when regenerate ran.
      let userWhenRegenerated: unknown = 'regenerate-not-called'
      jest
        .spyOn(mockReq.session, 'regenerate')
        .mockImplementation((cb: (err?: unknown) => void) => {
          userWhenRegenerated = mockReq.session.user
          cb()
          return mockReq.session
        })

      MockAuthService.validateEmailDomain.mockReturnValueOnce(
        okAsync(MOCK_AGENCY),
      )
      MockAuthService.verifyLoginOtp.mockReturnValueOnce(okAsync(true))
      MockUserService.retrieveUser.mockReturnValueOnce(okAsync(mockUser))

      // Act
      await AuthController._handleLoginVerifyOtp(mockReq, mockRes, jest.fn())

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(200)
      expect(mockReq.session.regenerate).toHaveBeenCalledTimes(1)
      // User is unset at regenerate time, and set afterwards.
      expect(userWhenRegenerated).toBeUndefined()
      expect(mockReq.session.user).toEqual({ _id: 'mock-user-id' })
    })

    it('should return 500 when session regeneration fails', async () => {
      // Arrange
      const mockUser = {
        toObject: () => ({ id: 'user document from the db' }),
      } as IPopulatedUser
      const mockRes = expressHandler.mockResponse()
      const mockReq = expressHandler.mockRequest({
        body: { email: VALID_EMAIL, otp: MOCK_OTP },
        session: {
          regenerate: (cb: (err?: unknown) => void) =>
            cb(new Error('regenerate failed')),
        },
      })

      MockAuthService.validateEmailDomain.mockReturnValueOnce(
        okAsync(MOCK_AGENCY),
      )
      MockAuthService.verifyLoginOtp.mockReturnValueOnce(okAsync(true))
      MockUserService.retrieveUser.mockReturnValueOnce(okAsync(mockUser))

      // Act
      await AuthController._handleLoginVerifyOtp(mockReq, mockRes, jest.fn())

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(500)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Something went wrong. Please try again.',
        messageKey: 'features.login.backendErrors.unexpected',
      })
    })

    it('should return 401 when retrieving agency returns InvalidDomainError', async () => {
      // Arrange
      const expectedError = new InvalidDomainError()
      const mockRes = expressHandler.mockResponse()
      MockAuthService.validateEmailDomain.mockReturnValueOnce(
        errAsync(expectedError),
      )

      // Act
      await AuthController._handleLoginVerifyOtp(MOCK_REQ, mockRes, jest.fn())

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(401)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: expectedError.message,
        messageKey: 'features.login.backendErrors.invalidDomain',
      })
    })

    it('should return 422 when verifying login OTP returns an InvalidOtpError', async () => {
      // Arrange
      const mockRes = expressHandler.mockResponse()
      const expectedInvalidOtpError = new InvalidOtpError()
      MockAuthService.validateEmailDomain.mockReturnValueOnce(
        okAsync(MOCK_AGENCY),
      )
      // Mock error from verifyLoginOtp.
      MockAuthService.verifyLoginOtp.mockReturnValueOnce(
        errAsync(expectedInvalidOtpError),
      )

      // Act
      await AuthController._handleLoginVerifyOtp(MOCK_REQ, mockRes, jest.fn())

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(422)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: expectedInvalidOtpError.message,
        messageKey: 'features.login.backendErrors.otpExpired',
      })
      // Check that the correct services have been called or not called.
      expect(MockAuthService.verifyLoginOtp).toHaveBeenCalledTimes(1)
      expect(MockUserService.retrieveUser).not.toHaveBeenCalled()
    })

    it('should return 500 when verifying login OTP returns a non-InvalidOtpError', async () => {
      // Arrange
      const mockRes = expressHandler.mockResponse()
      MockAuthService.validateEmailDomain.mockReturnValueOnce(
        okAsync(MOCK_AGENCY),
      )
      // Mock generic error from verifyLoginOtp.
      MockAuthService.verifyLoginOtp.mockReturnValueOnce(
        errAsync(new HashingError()),
      )

      // Act
      await AuthController._handleLoginVerifyOtp(MOCK_REQ, mockRes, jest.fn())

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(500)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: expect.stringContaining('Failed to process OTP.'),
        messageKey: 'features.login.backendErrors.otpProcessFailed',
        messageParams: { supportFormUrl: SUPPORT_FORM_LINK },
      })
      // Check that the correct services have been called or not called.
      expect(MockAuthService.verifyLoginOtp).toHaveBeenCalledTimes(1)
      expect(MockUserService.retrieveUser).not.toHaveBeenCalled()
    })

    it('should return 500 when an error is returned while upserting user', async () => {
      // Arrange
      const mockRes = expressHandler.mockResponse()
      MockAuthService.validateEmailDomain.mockReturnValueOnce(
        okAsync(MOCK_AGENCY),
      )
      MockAuthService.verifyLoginOtp.mockReturnValueOnce(okAsync(true))
      MockUserService.retrieveUser.mockReturnValueOnce(
        errAsync(new DatabaseError()),
      )

      // Act
      await AuthController._handleLoginVerifyOtp(MOCK_REQ, mockRes, jest.fn())

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(500)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: expect.stringContaining('Failed to process OTP.'),
        messageKey: 'features.login.backendErrors.otpProcessFailed',
        messageParams: { supportFormUrl: SUPPORT_FORM_LINK },
      })
      // Check that the correct services have been called or not called.
      expect(MockAuthService.verifyLoginOtp).toHaveBeenCalledTimes(1)
      expect(MockUserService.retrieveUser).toHaveBeenCalledTimes(1)
    })
  })

  describe('handleSignout', () => {
    it('should return 200 when session is successfully destroyed', async () => {
      // Arrange
      const mockDestroy = jest.fn().mockImplementation((fn) => fn(false))
      const mockClearCookie = jest.fn()
      const mockReq = expressHandler.mockRequest({
        session: {
          destroy: mockDestroy,
        },
      })
      const mockRes = expressHandler.mockResponse({
        clearCookie: mockClearCookie,
      })

      // Act
      await AuthController.handleSignout(mockReq, mockRes, jest.fn())

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(200)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Sign out successful',
      })
      expect(mockClearCookie).toHaveBeenCalledTimes(1)
      expect(mockDestroy).toHaveBeenCalledTimes(1)
    })

    it('should return 400 when session does not exist in request', async () => {
      // Arrange
      const mockReqWithoutSession = expressHandler.mockRequest()
      const mockRes = expressHandler.mockResponse()

      // Act
      await AuthController.handleSignout(
        mockReqWithoutSession,
        mockRes,
        jest.fn(),
      )

      // Assert
      expect(mockRes.sendStatus).toHaveBeenCalledWith(400)
    })

    it('should return 500 when error is returned when destroying session', async () => {
      // Arrange
      const mockDestroyWithErr = jest
        .fn()
        .mockImplementation((fn) => fn(new Error('some error')))
      const mockClearCookie = jest.fn()
      const mockReq = expressHandler.mockRequest({
        session: {
          destroy: mockDestroyWithErr,
        },
      })
      const mockRes = expressHandler.mockResponse({
        clearCookie: mockClearCookie,
      })

      // Act
      await AuthController.handleSignout(mockReq, mockRes, jest.fn())

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(500)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'You could not be logged out. Please try again.',
        messageKey: 'features.login.backendErrors.signOutFailed',
      })
      expect(mockDestroyWithErr).toHaveBeenCalledTimes(1)
      expect(mockClearCookie).not.toHaveBeenCalled()
    })
  })
})
