/// <reference types="jest" />

import {
  CaptchaConnectionError,
  MissingCaptchaError,
  VerifyCaptchaError,
} from '../../../services/captcha/captcha.errors'
import {
  MissingTurnstileError,
  TurnstileConnectionError,
  VerifyTurnstileError,
} from '../../../services/turnstile/turnstile.errors'
import { buildErrorDto } from '../../../utils/i18n'
import {
  ApplicationError,
  DatabaseError,
  DatabasePayloadSizeError,
} from '../../core/core.errors'
import {
  ForbiddenFormError,
  FormDeletedError,
  FormNotFoundError,
} from '../../form/form.errors'
import {
  MyInfoHashDidNotMatchError,
  MyInfoHashingError,
  MyInfoMissingHashError,
} from '../../myinfo/myinfo.errors'
import { MissingJwtError } from '../../spcp/spcp.errors'
import { MissingUserError } from '../../user/user.errors'
import { mapRouteError as mapEmailError } from '../email-submission/email-submission.util'
import {
  InitialiseMultipartReceiverError,
  MultipartError,
} from '../receiver/receiver.errors'
import { mapRouteError as mapReceiverError } from '../receiver/receiver.utils'
import {
  AttachmentTooLargeError,
  ConflictError,
  InvalidFileExtensionError,
  ProcessingError,
} from '../submission.errors'
import { mapRouteError as mapSubmissionError } from '../submission.utils'

describe('submission error translation metadata', () => {
  it.each([
    {
      error: new VerifyCaptchaError(),
      statusCode: 400,
      message: 'Captcha was incorrect. Please submit again.',
      messageKey:
        'features.publicForm.backendErrors.submission.captcha.incorrect',
    },
    {
      error: new MissingCaptchaError(),
      statusCode: 400,
      message: 'Captcha was missing. Please refresh and submit again.',
      messageKey:
        'features.publicForm.backendErrors.submission.captcha.missing',
    },
    {
      error: new CaptchaConnectionError(),
      statusCode: 400,
      message:
        'Could not verify captcha. Please submit again in a few minutes.',
      messageKey:
        'features.publicForm.backendErrors.submission.captcha.connection',
    },
    {
      error: new TurnstileConnectionError(),
      statusCode: 500,
      message:
        'Error connecting to Turnstile server . Please submit again in a few minutes.',
      messageKey:
        'features.publicForm.backendErrors.submission.turnstile.connection',
    },
    {
      error: new VerifyTurnstileError(),
      statusCode: 400,
      message:
        'Incorrect Turnstile parameters. Please refresh and submit again.',
      messageKey:
        'features.publicForm.backendErrors.submission.turnstile.incorrectParameters',
    },
    {
      error: new MissingTurnstileError(),
      statusCode: 400,
      message: 'Missing Turnstile challenge. Please refresh and submit again.',
      messageKey:
        'features.publicForm.backendErrors.submission.turnstile.missingChallenge',
    },
    {
      error: new MyInfoMissingHashError(),
      statusCode: 410,
      message: 'MyInfo verification expired, please refresh and try again.',
      messageKey: 'features.publicForm.backendErrors.submission.myInfo.expired',
    },
    {
      error: new MyInfoHashDidNotMatchError(),
      statusCode: 401,
      message: 'MyInfo verification failed.',
      messageKey: 'features.publicForm.backendErrors.submission.myInfo.failed',
    },
    {
      error: new MyInfoHashingError(),
      statusCode: 503,
      message: 'MyInfo verification unavailable, please try again later.',
      messageKey:
        'features.publicForm.backendErrors.submission.myInfo.unavailable',
    },
    {
      error: new FormNotFoundError(),
      statusCode: 404,
      message: "Oops! We can't find the form you're looking for.",
      messageKey: 'features.publicForm.backendErrors.submission.formNotFound',
    },
    {
      error: new AttachmentTooLargeError(),
      statusCode: 400,
      message: 'Please keep the size of your attachments under 7MB.',
      messageKey:
        'features.publicForm.backendErrors.submission.files.emailSizeExceeded',
    },
    {
      error: new InvalidFileExtensionError(),
      statusCode: 400,
      message: 'Some files were invalid. Try uploading another file.',
      messageKey: 'features.publicForm.backendErrors.submission.files.invalid',
    },
    {
      error: new MissingJwtError(),
      statusCode: 401,
      message:
        'Something went wrong with your login. Please try logging in and submitting again.',
      messageKey: 'features.publicForm.backendErrors.submission.loginFailed',
    },
    {
      error: new DatabasePayloadSizeError('Submission too large'),
      statusCode: 413,
      message:
        'Submission too large to be saved. Please reduce the size of your submission and try again.',
      messageKey:
        'features.publicForm.backendErrors.submission.validation.submissionTooLarge',
    },
    {
      error: new ConflictError('Original error'),
      statusCode: 409,
      message: 'The form has been updated. Please refresh and submit again.',
      messageKey:
        'features.publicForm.backendErrors.submission.validation.formUpdated',
    },
    {
      error: new ProcessingError(),
      statusCode: 400,
      message:
        'There is something wrong with your form submission. Please check your responses and try again. If the problem persists, please refresh the page.',
      messageKey:
        'features.publicForm.backendErrors.submission.validation.invalidSubmission',
    },
    {
      error: new FormDeletedError(),
      statusCode: 410,
      message:
        'This form has been taken down. For assistance, please contact the person who asked you to fill in this form.',
      messageKey: 'features.publicForm.backendErrors.submission.formTakenDown',
    },
    {
      error: new ForbiddenFormError('Access denied'),
      statusCode: 403,
      message: 'You do not have permission to perform this action.',
      messageKey: 'features.publicForm.backendErrors.submission.forbidden',
    },
    {
      error: new MissingUserError(),
      statusCode: 422,
      message: 'You must be logged in to perform this action.',
      messageKey: 'features.publicForm.backendErrors.submission.loginRequired',
    },
    {
      error: new DatabaseError(),
      statusCode: 500,
      message:
        'Could not send submission. For assistance, please contact the person who asked you to fill in this form.',
      messageKey: 'features.publicForm.backendErrors.submission.sendFailed',
    },
    {
      error: new ApplicationError('Original error'),
      statusCode: 500,
      message: 'Something went wrong. Please refresh and try again.',
      messageKey:
        'features.publicForm.backendErrors.submission.refreshAndRetry',
    },
  ])(
    'maps $error.constructor.name without losing status or fallback',
    ({ error, statusCode, message, messageKey }) => {
      const mapped = mapEmailError(error)
      expect(mapped.statusCode).toBe(statusCode)
      expect(buildErrorDto(mapped)).toEqual({ message, messageKey })
    },
  )

  it('preserves metadata when mapping an error array', () => {
    const mapped = mapSubmissionError([new VerifyCaptchaError()])
    expect(mapped.statusCode).toBe(400)
    expect(buildErrorDto(mapped)).toEqual({
      message: 'Captcha was incorrect. Please submit again.',
      messageKey:
        'features.publicForm.backendErrors.submission.captcha.incorrect',
    })
  })

  it.each([
    [
      new InitialiseMultipartReceiverError(),
      400,
      'Your form could not be submitted. Please try again.',
      'multipart.missingHeaders',
    ],
    [
      new MultipartError(),
      422,
      'Your form could not be submitted. Please try again.',
      'multipart.parseFailed',
    ],
    [
      new ApplicationError(),
      500,
      'Something went wrong. Please refresh and try again.',
      'refreshAndRetry',
    ],
  ] as const)(
    'serializes receiver error metadata',
    (error, statusCode, message, suffix) => {
      const mapped = mapReceiverError(error)
      expect(mapped.statusCode).toBe(statusCode)
      expect(buildErrorDto(mapped)).toEqual({
        message,
        messageKey: `features.publicForm.backendErrors.submission.${suffix}`,
      })
    },
  )
})
