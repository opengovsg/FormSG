import { NextFunction } from 'express'
import { SubmissionErrorDto, SubmissionResponseDto } from 'formsg-shared/types'
import { CaptchaTypes } from 'formsg-shared/types/captcha'

import { IPopulatedForm } from '../../../../types'
import {
  createLoggerWithLabel,
  CustomLoggerParams,
} from '../../../config/logger'
import * as CaptchaService from '../../../services/captcha/captcha.service'
import * as TurnstileService from '../../../services/turnstile/turnstile.service'
import { Middleware, Pipeline } from '../../../utils/pipeline-middleware'
import { createReqMeta, getRequestIp } from '../../../utils/request'
import { ControllerHandler } from '../../core/core.types'
import * as FormService from '../../form/form.service'
import { SubmissionFailedError } from '../submission.errors'
import { mapRouteError, sendRouteError } from '../submission.utils'

const logger = createLoggerWithLabel(module)

type FormSubmissionPipelineContext = {
  // FIXME: Replace with actual request and response types
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  req: any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  res: any
  logMeta: CustomLoggerParams['meta']
  form: IPopulatedForm
}

export const ensureFormWithinSubmissionLimits: Middleware<
  FormSubmissionPipelineContext
> = async ({ logMeta, res, form }, next) => {
  const formSubmissionLimitResult =
    await FormService.checkFormSubmissionLimitAndDeactivateForm(form)
  if (formSubmissionLimitResult.isErr()) {
    logger.warn({
      message:
        'Attempt to submit form which has just reached submission limits',
      meta: logMeta,
      error: formSubmissionLimitResult.error,
    })
    const routeError = mapRouteError(formSubmissionLimitResult.error)
    sendRouteError(
      res,
      {
        ...routeError,
        errorMessageKey: undefined,
        errorMessageParams: undefined,
      },
      { message: form.inactiveMessage },
    )
    return
  }
  return next()
}

export const ensureValidCaptcha: Middleware<
  FormSubmissionPipelineContext
> = async ({ form, req, logMeta, res }, next) => {
  // Check if respondent is a GSIB user
  const isIntranetUser = FormService.checkIsIntranetFormAccess(
    getRequestIp(req),
    form,
  )

  if (isIntranetUser) {
    return next()
  }

  if (form.hasCaptcha) {
    switch (req.query.captchaType) {
      case CaptchaTypes.Turnstile: {
        const turnstileResult = await TurnstileService.verifyTurnstileResponse(
          req.query.captchaResponse,
          getRequestIp(req),
        )
        if (turnstileResult.isErr()) {
          logger.error({
            message: 'Error while verifying turnstile',
            meta: logMeta,
            error: turnstileResult.error,
          })
          sendRouteError(res, mapRouteError(turnstileResult.error))
          return
        }
        break
      }
      case CaptchaTypes.Recaptcha: // fallthrough, defaults to reCAPTCHA
      default: {
        const captchaResult = await CaptchaService.verifyCaptchaResponse(
          req.query.captchaResponse,
          getRequestIp(req),
        )
        if (captchaResult.isErr()) {
          logger.error({
            message: 'Error while verifying captcha',
            meta: logMeta,
            error: captchaResult.error,
          })
          sendRouteError(res, mapRouteError(captchaResult.error))
          return
        }
        break
      }
    }
  }

  return next()
}

export const ensurePublicForm: Middleware<FormSubmissionPipelineContext> = (
  { form, logMeta, res },
  next,
) => {
  const formPublicResult = FormService.isFormPublic(form)
  if (formPublicResult.isErr()) {
    logger.warn({
      message: 'Attempt to submit non-public form',
      meta: logMeta,
      error: formPublicResult.error,
    })
    sendRouteError(res, mapRouteError(formPublicResult.error))
    return
  }
  return next()
}

type EnsureFormSubmittableHandlerType = ControllerHandler<
  { formId: string; submissionId?: string },
  SubmissionResponseDto | SubmissionErrorDto,
  unknown,
  { captchaResponse?: unknown; captchaType?: unknown }
>

export type EnsureFormSubmittableHandlerRequest =
  Parameters<EnsureFormSubmittableHandlerType>[0] & {
    formsg: { formDef: IPopulatedForm }
  }

export const ensureFormSubmittable = async (
  req: EnsureFormSubmittableHandlerRequest,
  res: Parameters<EnsureFormSubmittableHandlerType>[1],
  next: NextFunction,
) => {
  const form = req.formsg.formDef
  const logMeta = {
    action: 'ensureFormSubmittable',
    ...createReqMeta(req),
    formId: String(form._id),
  }

  const hasEnsuredAll = await new Pipeline(
    ensurePublicForm,
    ensureValidCaptcha,
    ensureFormWithinSubmissionLimits,
  ).execute({ form, logMeta, req, res })

  if (!hasEnsuredAll) {
    if (!res.headersSent) {
      return sendRouteError(res, mapRouteError(new SubmissionFailedError()))
    }
    return
  }

  return next()
}
