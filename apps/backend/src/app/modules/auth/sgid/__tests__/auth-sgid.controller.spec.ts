import expressHandler from '__tests__/unit/backend/helpers/jest-express'
import { okAsync } from 'neverthrow'

import { AgencyDocument, IPopulatedUser } from 'src/types'

import * as UserService from '../../../user/user.service'
import * as AuthService from '../../auth.service'
import * as AuthSgidController from '../auth-sgid.controller'

jest.mock('../auth-sgid.service')
jest.mock('../../auth.service')
jest.mock('../../../user/user.service')
const MockAuthService = jest.mocked(AuthService)
const MockUserService = jest.mocked(UserService)

const WORK_EMAIL = 'officer@agency.gov.sg'
const PROFILES = [
  {
    work_email: WORK_EMAIL,
    agency_name: 'Agency',
    department_name: 'Department',
    employment_title: 'Officer',
  },
]
const FIVE_MINUTES = 1000 * 60 * 5

const mockRegenerate = (cb: (err?: unknown) => void) => cb()

describe('auth-sgid.controller', () => {
  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('getProfiles', () => {
    it('should return 200 with profiles when the selection has not expired', async () => {
      const mockReq = expressHandler.mockRequest({
        session: {
          sgid: { profiles: PROFILES, expiry: Date.now() + FIVE_MINUTES },
        },
      })
      const mockRes = expressHandler.mockResponse()

      await AuthSgidController.getProfiles(mockReq, mockRes, jest.fn())

      expect(mockRes.status).toHaveBeenCalledWith(200)
      expect(mockRes.json).toHaveBeenCalledWith({ profiles: PROFILES })
    })

    it('should redirect with 401 and clear the sgid session when the selection has expired', async () => {
      const mockReq = expressHandler.mockRequest({
        session: {
          sgid: { profiles: PROFILES, expiry: Date.now() - 1 },
        },
      })
      const mockRes = expressHandler.mockResponse()

      await AuthSgidController.getProfiles(mockReq, mockRes, jest.fn())

      expect(mockRes.redirect).toHaveBeenCalledWith(401, expect.any(String))
      expect(mockRes.json).not.toHaveBeenCalled()
      expect(mockReq.session.sgid).toBeUndefined()
    })
  })

  describe('setProfile', () => {
    const mockUser = {
      _id: 'mock-user-id',
      toObject: () => ({ _id: 'mock-user-id' }),
    } as unknown as IPopulatedUser

    it('should log the user in when the selection has not expired', async () => {
      const mockReq = expressHandler.mockRequest({
        body: { workEmail: WORK_EMAIL },
        session: {
          sgid: { profiles: PROFILES, expiry: Date.now() + FIVE_MINUTES },
          regenerate: mockRegenerate,
        },
      })
      const mockRes = expressHandler.mockResponse()
      MockAuthService.validateEmailDomain.mockReturnValueOnce(
        okAsync({ _id: 'mock-agency-id' } as unknown as AgencyDocument),
      )
      MockUserService.retrieveUser.mockReturnValueOnce(okAsync(mockUser))

      await AuthSgidController.setProfile(mockReq, mockRes, jest.fn())

      expect(mockRes.status).toHaveBeenCalledWith(200)
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Ok' })
      expect(mockReq.session.user).toEqual({ _id: 'mock-user-id' })
    })

    it('should return 401, clear the sgid session and not log in when the selection has expired', async () => {
      const mockReq = expressHandler.mockRequest({
        body: { workEmail: WORK_EMAIL },
        session: {
          sgid: { profiles: PROFILES, expiry: Date.now() - 1 },
          regenerate: jest.fn(mockRegenerate),
        },
      })
      const mockRes = expressHandler.mockResponse()

      await AuthSgidController.setProfile(mockReq, mockRes, jest.fn())

      expect(mockRes.status).toHaveBeenCalledWith(401)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Error logging in via sgID: session has expired',
      })
      expect(mockReq.session.sgid).toBeUndefined()
      expect(mockReq.session.user).toBeUndefined()
      expect(mockReq.session.regenerate).not.toHaveBeenCalled()
      expect(MockAuthService.validateEmailDomain).not.toHaveBeenCalled()
      expect(MockUserService.retrieveUser).not.toHaveBeenCalled()
    })

    it('should return 401 and not log in when the sgid session has no expiry', async () => {
      const mockReq = expressHandler.mockRequest({
        body: { workEmail: WORK_EMAIL },
        session: {
          sgid: { profiles: PROFILES },
          regenerate: jest.fn(mockRegenerate),
        },
      })
      const mockRes = expressHandler.mockResponse()

      await AuthSgidController.setProfile(mockReq, mockRes, jest.fn())

      expect(mockRes.status).toHaveBeenCalledWith(401)
      expect(mockReq.session.sgid).toBeUndefined()
      expect(mockReq.session.user).toBeUndefined()
      expect(mockReq.session.regenerate).not.toHaveBeenCalled()
      expect(MockUserService.retrieveUser).not.toHaveBeenCalled()
    })

    it('should return 400 when the sgid session has no profiles', async () => {
      const mockReq = expressHandler.mockRequest({
        body: { workEmail: WORK_EMAIL },
        session: {},
      })
      const mockRes = expressHandler.mockResponse()

      await AuthSgidController.setProfile(mockReq, mockRes, jest.fn())

      expect(mockRes.status).toHaveBeenCalledWith(400)
      expect(mockReq.session.user).toBeUndefined()
    })
  })
})
