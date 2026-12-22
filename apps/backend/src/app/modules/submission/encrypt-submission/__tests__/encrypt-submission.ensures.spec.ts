import expressHandler from '__tests__/unit/backend/helpers/jest-express'
import { ObjectId } from 'bson'
import { FormStatus } from 'formsg-shared/types'
import { errAsync, okAsync } from 'neverthrow'

import { PrivateFormError } from 'src/app/modules/form/form.errors'
import * as FormService from 'src/app/modules/form/form.service'
import { VerifyCaptchaError } from 'src/app/services/captcha/captcha.errors'
import * as CaptchaService from 'src/app/services/captcha/captcha.service'
import { IPopulatedForm } from 'src/types'

import {
  ensureFormSubmittable,
  EnsureFormSubmittableHandlerRequest,
  ensurePublicForm,
} from '../encrypt-submission.ensures'

const createMockRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
})

const createMockContext = (form: Partial<IPopulatedForm>) => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  req: {} as any,
  res: createMockRes(),
  logMeta: { action: 'test' },
  form: {
    title: 'a form',
    inactiveMessage: 'This form is not available.',
    ...form,
  } as IPopulatedForm,
})

describe('Encrypt Submission Ensures', () => {
  afterEach(() => jest.clearAllMocks())

  describe('ensurePublicForm', () => {
    it('should reject a submission to a form past its scheduled expiry', async () => {
      const next = jest.fn()
      const ctx = createMockContext({
        status: FormStatus.Public,
        closeAt: new Date(Date.now() - 60 * 1000),
      } as unknown as Partial<IPopulatedForm>)

      await ensurePublicForm(ctx as never, next)

      expect(next).not.toHaveBeenCalled()
      expect(ctx.res.status).toHaveBeenCalledWith(404)
      // NOTE: pre-existing behaviour for any closed form on this path: the
      // generic "taken down" copy, not the form's inactiveMessage.
      expect(ctx.res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          messageKey: 'features.publicForm.errors.takenDown',
        }),
      )
    })

    it('should allow a submission when the expiry is still in the future', async () => {
      const next = jest.fn()
      const ctx = createMockContext({
        status: FormStatus.Public,
        closeAt: new Date(Date.now() + 60 * 60 * 1000),
      } as unknown as Partial<IPopulatedForm>)

      await ensurePublicForm(ctx as never, next)

      expect(next).toHaveBeenCalled()
      expect(ctx.res.status).not.toHaveBeenCalled()
    })

    it('should allow a submission when no expiry is set', async () => {
      const next = jest.fn()
      const ctx = createMockContext({
        status: FormStatus.Public,
        closeAt: null,
      } as unknown as Partial<IPopulatedForm>)

      await ensurePublicForm(ctx as never, next)

      expect(next).toHaveBeenCalled()
    })

    it('should reject a submission to a form closed the ordinary way', async () => {
      const next = jest.fn()
      const ctx = createMockContext({ status: FormStatus.Private })

      await ensurePublicForm(ctx as never, next)

      expect(next).not.toHaveBeenCalled()
      expect(ctx.res.status).toHaveBeenCalledWith(404)
    })
  })

  describe('ensureFormSubmittable', () => {
    const inactiveMessage = 'This form is not available.'
    const createMockReq = (form: Partial<IPopulatedForm>, query = {}) =>
      Object.assign(
        expressHandler.mockRequest({
          params: { formId: 'formId' },
          query: { captchaResponse: 'null', captchaType: '', ...query },
        }),
        {
          formsg: {
            formDef: {
              _id: new ObjectId(),
              title: 'a form',
              inactiveMessage,
              status: FormStatus.Public,
              closeAt: null,
              hasCaptcha: false,
              submissionLimit: null,
              ...form,
            } as unknown as IPopulatedForm,
          },
        },
      ) as unknown as EnsureFormSubmittableHandlerRequest

    afterEach(() => jest.restoreAllMocks())

    it('should pass the request on when the form is public, uncaptchaed and under its limit', async () => {
      const next = jest.fn()
      const res = expressHandler.mockResponse()
      const limitSpy = jest.spyOn(
        FormService,
        'checkFormSubmissionLimitAndDeactivateForm',
      )

      await ensureFormSubmittable(createMockReq({}), res, next)

      expect(next).toHaveBeenCalledWith()
      expect(res.status).not.toHaveBeenCalled()
      expect(limitSpy).toHaveBeenCalledTimes(1)
    })

    it('should respond 404 and stop when the form is private', async () => {
      const next = jest.fn()
      const res = expressHandler.mockResponse()

      await ensureFormSubmittable(
        createMockReq({ status: FormStatus.Private }),
        res,
        next,
      )

      expect(next).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(404)
    })

    it('should respond 400 and stop when the captcha is rejected', async () => {
      const next = jest.fn()
      const res = expressHandler.mockResponse()
      jest
        .spyOn(CaptchaService, 'verifyCaptchaResponse')
        .mockReturnValueOnce(errAsync(new VerifyCaptchaError()))

      await ensureFormSubmittable(
        createMockReq({ hasCaptcha: true }, { captchaResponse: 'token' }),
        res,
        next,
      )

      expect(next).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Captcha was incorrect. Please submit again.',
        }),
      )
    })

    it('should respond 404 with the inactive message when the submission limit is reached', async () => {
      const next = jest.fn()
      const res = expressHandler.mockResponse()
      const req = createMockReq({ submissionLimit: 10 })
      const limitSpy = jest
        .spyOn(FormService, 'checkFormSubmissionLimitAndDeactivateForm')
        .mockReturnValueOnce(
          errAsync(new PrivateFormError(inactiveMessage, 'a form')),
        )

      await ensureFormSubmittable(req, res, next)

      expect(limitSpy).toHaveBeenCalledWith(req.formsg.formDef)
      expect(next).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(404)
      expect(res.json).toHaveBeenCalledWith({ message: inactiveMessage })
      expect(res.json).toHaveBeenCalledTimes(1)
    })

    it('should pass the request on when the form is under its submission limit', async () => {
      const next = jest.fn()
      const res = expressHandler.mockResponse()
      const req = createMockReq({ submissionLimit: 10 })
      jest
        .spyOn(FormService, 'checkFormSubmissionLimitAndDeactivateForm')
        .mockReturnValueOnce(okAsync(req.formsg.formDef))

      await ensureFormSubmittable(req, res, next)

      expect(next).toHaveBeenCalledWith()
      expect(res.status).not.toHaveBeenCalled()
    })
  })
})
