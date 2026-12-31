import expressHandler from '__tests__/unit/backend/helpers/jest-express'
import { ObjectId } from 'bson'
import { okAsync } from 'neverthrow'

import * as UserService from 'src/app/modules/user/user.service'
import { IPopulatedApiUser, IUserSchema } from 'src/types'

import {
  authenticateApiKey,
  isPlatformApiUser,
  withUserAuthentication,
} from '../auth.middlewares'
import * as AuthService from '../auth.service'

describe('auth.middlewares', () => {
  afterEach(() => jest.restoreAllMocks())

  describe('withUserAuthentication', () => {
    it('should pass on to the next handler if authenticated', async () => {
      // Arrange
      const mockReqAuthed = expressHandler.mockRequest({
        session: {
          user: {
            _id: 'exists',
          },
        },
      })

      const mockRes = expressHandler.mockResponse()
      const nextSpy = jest.fn()

      // Act
      await withUserAuthentication(mockReqAuthed, mockRes, nextSpy)

      // Assert
      expect(nextSpy).toHaveBeenCalled()
    })

    it('should return 401 if not authenticated', async () => {
      // Arrange
      const mockReqNotAuthed = expressHandler.mockRequest()
      const mockRes = expressHandler.mockResponse()
      const nextSpy = jest.fn()

      // Act
      await withUserAuthentication(mockReqNotAuthed, mockRes, nextSpy)

      // Assert
      expect(nextSpy).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(401)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'User is unauthorized.',
        messageKey: 'features.login.backendErrors.unauthorized',
      })
    })
  })

  describe('authenticateApiKey', () => {
    const MOCK_USER_ID = new ObjectId()
    const MOCK_API_KEY = `test_v1_${MOCK_USER_ID.toHexString()}_abc123`
    const MOCK_USER = { _id: MOCK_USER_ID } as unknown as IUserSchema

    it('should return 500 without writing to a live express session', async () => {
      // Arrange
      jest
        .spyOn(AuthService, 'getUserByApiKey')
        .mockReturnValueOnce(okAsync(MOCK_USER))
      const expressSession = {
        save: jest.fn(),
        regenerate: jest.fn(),
        touch: jest.fn(),
      }
      const mockReq = expressHandler.mockRequest({
        session: expressSession,
        others: { headers: { authorization: `Bearer ${MOCK_API_KEY}` } },
      })
      const mockRes = expressHandler.mockResponse()
      const nextSpy = jest.fn()

      // Act
      await expect(
        authenticateApiKey(mockReq, mockRes, nextSpy),
      ).resolves.not.toThrow()

      // Assert
      expect(nextSpy).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(500)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Something went wrong. Please try again.',
        messageKey: 'features.login.backendErrors.unexpected',
      })
      expect(mockReq.session).toBe(expressSession)
      expect(expressSession).not.toHaveProperty('user')
      expect(expressSession.save).not.toHaveBeenCalled()
      expect(expressSession.regenerate).not.toHaveBeenCalled()
      expect(expressSession.touch).not.toHaveBeenCalled()
    })

    it('should set the api user on a request-scoped session when the session is a plain object', async () => {
      // Arrange
      jest
        .spyOn(AuthService, 'getUserByApiKey')
        .mockReturnValueOnce(okAsync(MOCK_USER))
      const plainSession = {}
      const mockReq = expressHandler.mockRequest({
        session: plainSession,
        others: { headers: { authorization: `Bearer ${MOCK_API_KEY}` } },
      })
      const mockRes = expressHandler.mockResponse()
      const nextSpy = jest.fn()

      // Act
      await authenticateApiKey(mockReq, mockRes, nextSpy)

      // Assert
      expect(nextSpy).toHaveBeenCalled()
      expect(mockReq.session).toEqual({ user: { _id: MOCK_USER_ID } })
      expect(mockReq.session).not.toBe(plainSession)
      expect(plainSession).toEqual({})
    })

    it('should set the api user when no session middleware ran on the request', async () => {
      // Arrange
      jest
        .spyOn(AuthService, 'getUserByApiKey')
        .mockReturnValueOnce(okAsync(MOCK_USER))
      const mockReq = expressHandler.mockRequest({
        others: {
          session: undefined,
          headers: { authorization: `Bearer ${MOCK_API_KEY}` },
        },
      })
      const mockRes = expressHandler.mockResponse()
      const nextSpy = jest.fn()

      // Act
      await authenticateApiKey(mockReq, mockRes, nextSpy)

      // Assert
      expect(nextSpy).toHaveBeenCalled()
      expect(mockReq.session).toEqual({ user: { _id: MOCK_USER_ID } })
    })

    it('should return 401 without touching the session when the authorisation header is missing', async () => {
      // Arrange
      const getUserSpy = jest.spyOn(AuthService, 'getUserByApiKey')
      const expressSession = { save: jest.fn() }
      const mockReq = expressHandler.mockRequest({
        session: expressSession,
        others: { headers: {} },
      })
      const mockRes = expressHandler.mockResponse()
      const nextSpy = jest.fn()

      // Act
      await authenticateApiKey(mockReq, mockRes, nextSpy)

      // Assert
      expect(nextSpy).not.toHaveBeenCalled()
      expect(getUserSpy).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(401)
      expect(mockReq.session).toBe(expressSession)
      expect(expressSession.save).not.toHaveBeenCalled()
    })
  })

  describe('isPlatformApiUser', () => {
    const MOCK_API_USER_ID = new ObjectId()
    const MOCK_EMAIL_USER_ID = new ObjectId()
    const MOCK_EMAIL = 'agency-user@test.gov.sg'

    it('should swap the request-scoped user for the email user when the api user is a platform', async () => {
      // Arrange
      jest.spyOn(UserService, 'getPopulatedApiUserById').mockReturnValueOnce(
        okAsync({
          _id: MOCK_API_USER_ID,
          apiToken: { isPlatform: true },
        } as unknown as IPopulatedApiUser),
      )
      jest
        .spyOn(UserService, 'findUserByEmail')
        .mockReturnValueOnce(
          okAsync({ _id: MOCK_EMAIL_USER_ID } as unknown as IUserSchema),
        )
      const apiSession = { user: { _id: MOCK_API_USER_ID } }
      const mockReq = expressHandler.mockRequest({
        session: apiSession,
        body: { userEmail: MOCK_EMAIL },
      })
      const mockRes = expressHandler.mockResponse()
      const nextSpy = jest.fn()

      // Act
      await isPlatformApiUser(mockReq, mockRes, nextSpy)

      // Assert
      expect(nextSpy).toHaveBeenCalled()
      expect(mockReq.session).toEqual({ user: { _id: MOCK_EMAIL_USER_ID } })
      expect(mockReq.session).not.toHaveProperty('save')
      expect(apiSession).toEqual({ user: { _id: MOCK_API_USER_ID } })
    })

    it('should leave the request-scoped user alone when the api user is not a platform', async () => {
      // Arrange
      jest.spyOn(UserService, 'getPopulatedApiUserById').mockReturnValueOnce(
        okAsync({
          _id: MOCK_API_USER_ID,
          apiToken: { isPlatform: false },
        } as unknown as IPopulatedApiUser),
      )
      const findByEmailSpy = jest.spyOn(UserService, 'findUserByEmail')
      const apiSession = { user: { _id: MOCK_API_USER_ID } }
      const mockReq = expressHandler.mockRequest({
        session: apiSession,
        body: { userEmail: MOCK_EMAIL },
      })
      const mockRes = expressHandler.mockResponse()
      const nextSpy = jest.fn()

      // Act
      await isPlatformApiUser(mockReq, mockRes, nextSpy)

      // Assert
      expect(nextSpy).toHaveBeenCalled()
      expect(findByEmailSpy).not.toHaveBeenCalled()
      expect(mockReq.session).toBe(apiSession)
      expect(mockReq.session.user?._id).toEqual(MOCK_API_USER_ID)
    })

    it('should return 500 without writing the email user to a live express session', async () => {
      // Arrange
      jest.spyOn(UserService, 'getPopulatedApiUserById').mockReturnValueOnce(
        okAsync({
          _id: MOCK_API_USER_ID,
          apiToken: { isPlatform: true },
        } as unknown as IPopulatedApiUser),
      )
      jest
        .spyOn(UserService, 'findUserByEmail')
        .mockReturnValueOnce(
          okAsync({ _id: MOCK_EMAIL_USER_ID } as unknown as IUserSchema),
        )
      const expressSession = {
        user: { _id: MOCK_API_USER_ID },
        save: jest.fn(),
      }
      const mockReq = expressHandler.mockRequest({
        session: expressSession,
        body: { userEmail: MOCK_EMAIL },
      })
      const mockRes = expressHandler.mockResponse()
      const nextSpy = jest.fn()

      // Act
      await expect(
        isPlatformApiUser(mockReq, mockRes, nextSpy),
      ).resolves.not.toThrow()

      // Assert
      expect(nextSpy).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(500)
      expect(mockReq.session).toBe(expressSession)
      expect(expressSession.user).toEqual({ _id: MOCK_API_USER_ID })
      expect(expressSession.save).not.toHaveBeenCalled()
    })

    it('should return 401 when no api user is on the request', async () => {
      // Arrange
      const getUserSpy = jest.spyOn(UserService, 'getPopulatedApiUserById')
      const mockReq = expressHandler.mockRequest({
        others: { session: undefined },
        body: { userEmail: MOCK_EMAIL },
      })
      const mockRes = expressHandler.mockResponse()
      const nextSpy = jest.fn()

      // Act
      await isPlatformApiUser(mockReq, mockRes, nextSpy)

      // Assert
      expect(nextSpy).not.toHaveBeenCalled()
      expect(getUserSpy).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(401)
    })
  })
})
