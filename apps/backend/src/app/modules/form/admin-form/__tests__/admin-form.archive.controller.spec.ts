import expressHandler from '__tests__/unit/backend/helpers/jest-express'
import { ObjectId } from 'bson'
import { StatusCodes } from 'http-status-codes'
import { errAsync, okAsync } from 'neverthrow'

import * as AuthService from 'src/app/modules/auth/auth.service'
import { DatabaseError } from 'src/app/modules/core/core.errors'
import { MissingUserError } from 'src/app/modules/user/user.errors'
import * as UserService from 'src/app/modules/user/user.service'
import { IFormSchema, IPopulatedForm, IPopulatedUser } from 'src/types'

import { ForbiddenFormError, FormNotFoundError } from '../../form.errors'
import * as AdminFormController from '../admin-form.controller'
import * as AdminFormService from '../admin-form.service'
import { PermissionLevel } from '../admin-form.types'

jest.mock('src/app/modules/auth/auth.service')
const MockAuthService = jest.mocked(AuthService)
jest.mock('src/app/modules/user/user.service')
const MockUserService = jest.mocked(UserService)
jest.mock('../admin-form.service')
const MockAdminFormService = jest.mocked(AdminFormService)

describe('handleRestoreArchivePendingForm', () => {
  const MOCK_USER_ID = new ObjectId().toHexString()
  const MOCK_FORM_ID = new ObjectId().toHexString()
  const MOCK_USER = {
    _id: MOCK_USER_ID,
    email: 'admin@example.com',
  } as IPopulatedUser
  const MOCK_FORM = {
    admin: MOCK_USER,
    _id: MOCK_FORM_ID,
    title: 'inactive form',
  } as IPopulatedForm

  const MOCK_REQ = expressHandler.mockRequest({
    params: { formId: MOCK_FORM_ID },
    session: { user: { _id: MOCK_USER_ID } },
  })

  beforeEach(() => jest.clearAllMocks())

  it('returns 200 after clearing the archive state', async () => {
    const mockRes = expressHandler.mockResponse()
    MockUserService.getPopulatedUserById.mockReturnValueOnce(okAsync(MOCK_USER))
    MockAuthService.getFormAfterPermissionChecks.mockReturnValueOnce(
      okAsync(MOCK_FORM),
    )
    MockAdminFormService.restoreArchivePendingForm.mockReturnValueOnce(
      okAsync(MOCK_FORM as unknown as IFormSchema),
    )

    await AdminFormController.handleRestoreArchivePendingForm(
      MOCK_REQ,
      mockRes,
      jest.fn(),
    )

    expect(MockAuthService.getFormAfterPermissionChecks).toHaveBeenCalledWith({
      user: MOCK_USER,
      formId: MOCK_FORM_ID,
      level: PermissionLevel.Write,
    })
    expect(MockAdminFormService.restoreArchivePendingForm).toHaveBeenCalledWith(
      MOCK_FORM,
    )
    expect(mockRes.status).not.toHaveBeenCalled()
    expect(mockRes.json).toHaveBeenCalledWith({
      message: 'Form has been reactivated',
      messageKey: 'features.adminForm.backendSuccess.archiveRestored',
    })
  })

  it('returns 403 when the user lacks write permission', async () => {
    const mockRes = expressHandler.mockResponse()
    MockUserService.getPopulatedUserById.mockReturnValueOnce(okAsync(MOCK_USER))
    MockAuthService.getFormAfterPermissionChecks.mockReturnValueOnce(
      errAsync(new ForbiddenFormError('no write access')),
    )

    await AdminFormController.handleRestoreArchivePendingForm(
      MOCK_REQ,
      mockRes,
      jest.fn(),
    )

    expect(
      MockAdminFormService.restoreArchivePendingForm,
    ).not.toHaveBeenCalled()
    expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.FORBIDDEN)
    expect(mockRes.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'no write access' }),
    )
  })

  it('returns 404 when the form does not exist', async () => {
    const mockRes = expressHandler.mockResponse()
    MockUserService.getPopulatedUserById.mockReturnValueOnce(okAsync(MOCK_USER))
    MockAuthService.getFormAfterPermissionChecks.mockReturnValueOnce(
      errAsync(new FormNotFoundError()),
    )

    await AdminFormController.handleRestoreArchivePendingForm(
      MOCK_REQ,
      mockRes,
      jest.fn(),
    )

    expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.NOT_FOUND)
  })

  it('returns 422 when the session user cannot be found', async () => {
    const mockRes = expressHandler.mockResponse()
    MockUserService.getPopulatedUserById.mockReturnValueOnce(
      errAsync(new MissingUserError()),
    )

    await AdminFormController.handleRestoreArchivePendingForm(
      MOCK_REQ,
      mockRes,
      jest.fn(),
    )

    expect(MockAuthService.getFormAfterPermissionChecks).not.toHaveBeenCalled()
    expect(mockRes.status).toHaveBeenCalledWith(
      StatusCodes.UNPROCESSABLE_ENTITY,
    )
  })

  it('returns 500 when the restore fails in the database', async () => {
    const mockRes = expressHandler.mockResponse()
    MockUserService.getPopulatedUserById.mockReturnValueOnce(okAsync(MOCK_USER))
    MockAuthService.getFormAfterPermissionChecks.mockReturnValueOnce(
      okAsync(MOCK_FORM),
    )
    MockAdminFormService.restoreArchivePendingForm.mockReturnValueOnce(
      errAsync(new DatabaseError('boom')),
    )

    await AdminFormController.handleRestoreArchivePendingForm(
      MOCK_REQ,
      mockRes,
      jest.fn(),
    )

    expect(mockRes.status).toHaveBeenCalledWith(
      StatusCodes.INTERNAL_SERVER_ERROR,
    )
  })
})
