/* eslint-disable import/first */
import getMockLogger from '__tests__/unit/backend/helpers/jest-logger'
import { ObjectId } from 'bson'

import * as LoggerModule from 'src/app/config/logger'
import { IPopulatedForm } from 'src/types'

jest.mock('src/app/config/logger')
const MockLoggerModule = jest.mocked(LoggerModule)
const mockLogger = getMockLogger()
MockLoggerModule.createLoggerWithLabel.mockReturnValue(mockLogger)

import * as AdminFormService from '../admin-form.service'

describe('admin-form.service error logs', () => {
  const formId = new ObjectId()
  const failingForm = () =>
    ({
      _id: formId,
      publicKey: 'form-public-key',
      admin: { email: 'admin@example.com' },
      archive: jest.fn().mockRejectedValue(new Error('db down')),
      save: jest.fn().mockRejectedValue(new Error('db down')),
    }) as unknown as IPopulatedForm

  beforeEach(() => jest.clearAllMocks())

  it('archiveForm logs the form id, not the form', async () => {
    await AdminFormService.archiveForm(failingForm())

    expect(mockLogger.error).toHaveBeenCalledWith(
      expect.objectContaining({
        meta: expect.objectContaining({ action: 'archiveForm', formId }),
      }),
    )
    expect(JSON.stringify(mockLogger.error.mock.calls)).not.toContain(
      'form-public-key',
    )
  })

  it('updateForm logs the form id, not the form', async () => {
    await AdminFormService.updateForm(failingForm(), { title: 'new title' })

    expect(mockLogger.error).toHaveBeenCalledWith(
      expect.objectContaining({
        meta: expect.objectContaining({ action: 'updateForm', formId }),
      }),
    )
    expect(JSON.stringify(mockLogger.error.mock.calls)).not.toContain(
      'form-public-key',
    )
  })
})
