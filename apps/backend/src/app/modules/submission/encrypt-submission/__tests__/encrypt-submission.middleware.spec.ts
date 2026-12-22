import expressHandler from '__tests__/unit/backend/helpers/jest-express'
import { ObjectId } from 'bson'
import { isCelebrateError } from 'celebrate'
import { randomUUID } from 'crypto'
import { BasicField } from 'formsg-shared/types'
import { okAsync } from 'neverthrow'

import * as SubmissionService from 'src/app/modules/submission/submission.service'
import { ParsedClearAttachmentResponse } from 'src/types/api'

import {
  scanAndRetrieveAttachments,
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

  describe('scanAndRetrieveAttachments', () => {
    const attachmentField = () => ({
      _id: new ObjectId(),
      fieldType: BasicField.Attachment,
    })
    const quarantinedResponse = (
      fieldId: string,
    ): ParsedClearAttachmentResponse => ({
      _id: fieldId,
      question: 'Upload',
      fieldType: BasicField.Attachment,
      answer: randomUUID(),
      filename: 'file.pdf',
      content: Buffer.alloc(0),
    })
    const textResponse = () => ({
      _id: new ObjectId().toHexString(),
      question: 'Name',
      fieldType: BasicField.ShortText,
      answer: 'a name',
    })
    const run = async (
      formFields: { _id: ObjectId; fieldType: BasicField }[],
      responses: unknown[],
    ) => {
      const req = {
        ...expressHandler.mockRequest({
          params: { formId: 'formId' },
          body: { responses },
        }),
        formsg: { formDef: { _id: new ObjectId(), form_fields: formFields } },
      }
      const res = expressHandler.mockResponse()
      const next = jest.fn()
      await scanAndRetrieveAttachments(req as never, res, next)
      return { req, res, next }
    }

    afterEach(() => jest.restoreAllMocks())

    it('rejects thousands of attachment responses for unknown fields without scanning', async () => {
      const scan = jest.spyOn(
        SubmissionService,
        'triggerGuardDutyScanThenDownloadCleanFileChain',
      )
      const responses = Array.from({ length: 3000 }, () =>
        quarantinedResponse(new ObjectId().toHexString()),
      )

      const { res, next } = await run([attachmentField()], responses)

      expect(scan).not.toHaveBeenCalled()
      expect(next).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(400)
    })

    it('rejects a response whose field is not an attachment field without scanning', async () => {
      const scan = jest.spyOn(
        SubmissionService,
        'triggerGuardDutyScanThenDownloadCleanFileChain',
      )
      const textField = { _id: new ObjectId(), fieldType: BasicField.ShortText }

      const { res, next } = await run(
        [textField],
        [quarantinedResponse(textField._id.toHexString())],
      )

      expect(scan).not.toHaveBeenCalled()
      expect(next).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(400)
    })

    it('rejects duplicate attachment responses for one field without scanning', async () => {
      const scan = jest.spyOn(
        SubmissionService,
        'triggerGuardDutyScanThenDownloadCleanFileChain',
      )
      const field = attachmentField()
      const fieldId = field._id.toHexString()

      const { res, next } = await run(
        [field],
        [quarantinedResponse(fieldId), quarantinedResponse(fieldId)],
      )

      expect(scan).not.toHaveBeenCalled()
      expect(next).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(400)
    })

    it('scans each attachment field once and keeps other responses as they are', async () => {
      const scan = jest
        .spyOn(
          SubmissionService,
          'triggerGuardDutyScanThenDownloadCleanFileChain',
        )
        .mockImplementation((response) =>
          okAsync({
            ...response,
            answer: response.filename,
            content: Buffer.from(`clean ${response._id}`),
          }),
        )
      const fields = [attachmentField(), attachmentField()]
      const text = textResponse()
      const responses = [
        quarantinedResponse(fields[0]._id.toHexString()),
        text,
        quarantinedResponse(fields[1]._id.toHexString()),
      ]

      const { req, res, next } = await run(fields, responses)

      expect(scan).toHaveBeenCalledTimes(2)
      expect(res.status).not.toHaveBeenCalled()
      expect(next).toHaveBeenCalledWith()
      expect(req.body.responses).toEqual([
        expect.objectContaining({
          _id: fields[0]._id.toHexString(),
          answer: 'file.pdf',
          content: Buffer.from(`clean ${fields[0]._id.toHexString()}`),
        }),
        text,
        expect.objectContaining({
          _id: fields[1]._id.toHexString(),
          answer: 'file.pdf',
          content: Buffer.from(`clean ${fields[1]._id.toHexString()}`),
        }),
      ])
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
