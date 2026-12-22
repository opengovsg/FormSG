import expressHandler from '__tests__/unit/backend/helpers/jest-express'
import { isCelebrateError } from 'celebrate'
import { BasicField } from 'formsg-shared/types'

import {
  validatePaymentSubmission,
  validateStorageSubmissionParams,
} from '../encrypt-submission.middleware'

jest.mock('src/app/modules/datadog/datadog.utils')

describe('encrypt-submission.middleware', () => {
  describe('validateStorageSubmissionParams', () => {
    const validate = async (responses: unknown[]) => {
      const mockReq = expressHandler.mockRequest({
        body: { responses, version: 2 },
        others: { method: 'POST' },
      })
      const mockNext = jest.fn()
      validateStorageSubmissionParams(
        mockReq,
        expressHandler.mockResponse(),
        mockNext,
      )
      await new Promise((resolve) => setImmediate(resolve))
      return mockNext.mock.calls[0]
    }
    const response = (_id: string) => ({
      _id,
      fieldType: BasicField.Attachment,
      answer: 'file.zip',
    })

    it('accepts responses with distinct ids', async () => {
      expect(await validate([response('a'), response('b')])).toEqual([null])
    })

    it('rejects responses that repeat an id', async () => {
      const [error] = await validate([response('a'), response('a')])
      expect(isCelebrateError(error)).toBe(true)
    })
  })

  describe('validatePaymentSubmission', () => {
    it('should return message key when payment settings have been updated', async () => {
      const mockReq = expressHandler.mockRequest({
        body: {
          paymentProducts: [{ data: { id: 'mock-product-id', quantity: 1 } }],
        },
      })
      mockReq.formsg = {
        formDef: {
          _id: 'mockFormId',
          toObject: () => ({
            _id: 'mockFormId',
            payments_field: {},
          }),
        },
      } as never

      const mockRes = expressHandler.mockResponse()
      const mockNext = jest.fn()

      await validatePaymentSubmission(mockReq as never, mockRes, mockNext)

      expect(mockNext).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(400)
      expect(mockRes.json).toHaveBeenCalledWith({
        message:
          'The payment settings in this form have been updated. Please refresh and try again.',
        messageKey:
          'features.publicForm.backendErrors.submission.payment.settingsUpdated',
      })
    })
  })
})
