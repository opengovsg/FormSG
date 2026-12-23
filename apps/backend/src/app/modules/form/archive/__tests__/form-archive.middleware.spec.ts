import expressHandler from '__tests__/unit/backend/helpers/jest-express'
import { ObjectId } from 'bson'
import { StatusCodes } from 'http-status-codes'
import mongoose from 'mongoose'

import getFormModel from 'src/app/models/form.server.model'

import {
  ARCHIVE_PENDING_MESSAGE,
  ensureFormNotArchivePending,
} from '../form-archive.middleware'

const FormModel = getFormModel(mongoose)

const FORM_ID = new ObjectId().toHexString()

const mockFindById = (form: unknown) => {
  const exec = jest.fn().mockResolvedValue(form)
  const chain = {
    select: jest.fn().mockReturnThis(),
    populate: jest.fn().mockReturnThis(),
    lean: jest.fn().mockReturnThis(),
    exec,
  }
  jest.spyOn(FormModel, 'findById').mockReturnValue(chain as never)
  return chain
}

const mockGrowthbook = (isOn: boolean) => ({
  getAttributes: jest.fn().mockReturnValue({}),
  setAttributes: jest.fn().mockResolvedValue(undefined),
  isOn: jest.fn().mockReturnValue(isOn),
})

describe('ensureFormNotArchivePending', () => {
  const middleware = ensureFormNotArchivePending(
    'features.adminForm.backendErrors' as never,
  )

  afterEach(() => jest.restoreAllMocks())

  it('passes through when the form has no archive metadata', async () => {
    mockFindById({ admin: { email: 'admin@test.gov.sg' } })
    const growthbook = mockGrowthbook(true)
    const req = expressHandler.mockRequest({
      params: { formId: FORM_ID },
      others: { growthbook },
    })
    const res = expressHandler.mockResponse()
    const next = jest.fn()

    await middleware(req, res, next)

    expect(next).toHaveBeenCalled()
    expect(growthbook.isOn).not.toHaveBeenCalled()
  })

  it('passes through when the form cannot be found', async () => {
    mockFindById(null)
    const req = expressHandler.mockRequest({
      params: { formId: FORM_ID },
      others: { growthbook: mockGrowthbook(true) },
    })
    const res = expressHandler.mockResponse()
    const next = jest.fn()

    await middleware(req, res, next)

    expect(next).toHaveBeenCalled()
  })

  it('passes through when the form is pending but the flag is off for its admin', async () => {
    mockFindById({
      archiveMetadata: { status: 'PENDING', lastModifiedAt: new Date() },
      admin: { email: 'admin@test.gov.sg' },
    })
    const growthbook = mockGrowthbook(false)
    const req = expressHandler.mockRequest({
      params: { formId: FORM_ID },
      others: { growthbook },
    })
    const res = expressHandler.mockResponse()
    const next = jest.fn()

    await middleware(req, res, next)

    expect(growthbook.setAttributes).toHaveBeenCalledWith(
      expect.objectContaining({
        adminEmail: 'admin@test.gov.sg',
        formId: FORM_ID,
      }),
    )
    expect(next).toHaveBeenCalled()
    expect(res.status).not.toHaveBeenCalled()
  })

  it('responds 423 when the form is pending and the flag is on for its admin', async () => {
    mockFindById({
      archiveMetadata: { status: 'PENDING', lastModifiedAt: new Date() },
      admin: { email: 'admin@test.gov.sg' },
    })
    const req = expressHandler.mockRequest({
      params: { formId: FORM_ID },
      others: { growthbook: mockGrowthbook(true) },
    })
    const res = expressHandler.mockResponse()
    const next = jest.fn()

    await middleware(req, res, next)

    expect(next).not.toHaveBeenCalled()
    expect(res.status).toHaveBeenCalledWith(StatusCodes.LOCKED)
    expect(res.json).toHaveBeenCalledWith({
      message: ARCHIVE_PENDING_MESSAGE,
      messageKey: 'features.adminForm.backendErrors.archivePending',
    })
  })

  it('passes through when the form is already archived rather than pending', async () => {
    mockFindById({
      archiveMetadata: { status: 'ARCHIVED', lastModifiedAt: new Date() },
      admin: { email: 'admin@test.gov.sg' },
    })
    const req = expressHandler.mockRequest({
      params: { formId: FORM_ID },
      others: { growthbook: mockGrowthbook(true) },
    })
    const res = expressHandler.mockResponse()
    const next = jest.fn()

    await middleware(req, res, next)

    expect(next).toHaveBeenCalled()
  })

  it('passes through when no growthbook client is on the request', async () => {
    mockFindById({
      archiveMetadata: { status: 'PENDING', lastModifiedAt: new Date() },
      admin: { email: 'admin@test.gov.sg' },
    })
    const req = expressHandler.mockRequest({ params: { formId: FORM_ID } })
    const res = expressHandler.mockResponse()
    const next = jest.fn()

    await middleware(req, res, next)

    expect(next).toHaveBeenCalled()
  })

  it('passes through when the database read fails', async () => {
    const chain = mockFindById(null)
    chain.exec.mockRejectedValue(new Error('boom'))
    const req = expressHandler.mockRequest({
      params: { formId: FORM_ID },
      others: { growthbook: mockGrowthbook(true) },
    })
    const res = expressHandler.mockResponse()
    const next = jest.fn()

    await middleware(req, res, next)

    expect(next).toHaveBeenCalled()
  })
})
