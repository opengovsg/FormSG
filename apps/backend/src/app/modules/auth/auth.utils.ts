import { Request } from 'express'
import { AuthedSessionData, SessionData } from 'express-session'
import { ErrorDto } from 'formsg-shared/types'
import { IncomingHttpHeaders } from 'http'
import { StatusCodes } from 'http-status-codes'
import { ResultAsync } from 'neverthrow'

import { MapRouteError } from '../../../types/routing'
import { cronPaymentConfig } from '../../config/features/payment-cron.config'
import { cronScheduledClosureConfig } from '../../config/features/scheduled-closure-cron.config'
import { createLoggerWithLabel } from '../../config/logger'
import * as MailErrors from '../../services/mail/mail.errors'
import { HashingError } from '../../utils/hash'
import { ErrorPrefix, i18nKey } from '../../utils/i18n/prefix'
import { ApplicationError } from '../core/core.errors'
import * as CoreErrors from '../core/core.errors'
import * as UserErrors from '../user/user.errors'

import * as AuthSsoErrors from './sso/auth-sso.errors'
import * as AuthErrors from './auth.errors'

const logger = createLoggerWithLabel(module)
export const UNEXPECTED_ERROR_MESSAGE =
  'Something went wrong. Please try again.'

/**
 * Handler to map ApplicationErrors to their correct status code and error
 * messages.
 * @param error The error to retrieve the status codes and error messages
 * @param coreErrorMessage Any error message to return instead of the default core error message, if any
 */
export const mapRouteError = (
  error: ApplicationError,
  coreErrorMessage?: string,
  coreErrorI18n?: Pick<ErrorDto, 'messageKey' | 'messageParams'>,
): ReturnType<MapRouteError> => {
  switch (error.constructor) {
    case AuthErrors.UnauthorizedError:
    case AuthErrors.InvalidDomainError:
      return {
        statusCode: StatusCodes.UNAUTHORIZED,
        message: error.message,
        messageKey: error.messageKey,
      }
    case AuthSsoErrors.SsoNotWhitelistedError:
      return {
        statusCode: StatusCodes.FORBIDDEN,
        message: error.message,
      }
    case UserErrors.MissingUserError:
    case AuthErrors.InvalidOtpError:
      return {
        statusCode: StatusCodes.UNPROCESSABLE_ENTITY,
        message: error.message,
        messageKey: error.messageKey,
        messageParams: error.messageParams,
      }
    case MailErrors.MailSendError:
    case HashingError:
    case CoreErrors.DatabaseError: {
      const message = coreErrorMessage ?? error.message
      const messageI18n = coreErrorMessage === undefined ? error : coreErrorI18n
      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        message,
        messageKey:
          messageI18n?.messageKey ??
          (message === UNEXPECTED_ERROR_MESSAGE
            ? i18nKey(ErrorPrefix.Auth, 'unexpected')
            : undefined),
        messageParams: messageI18n?.messageParams,
      }
    }
    default:
      logger.error({
        message: 'Unknown route error observed',
        meta: {
          action: 'mapRouteError',
        },
        error,
      })

      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        message: UNEXPECTED_ERROR_MESSAGE,
        messageKey: i18nKey(ErrorPrefix.Auth, 'unexpected'),
      }
  }
}

/**
 * Handler to map ApplicationErrors to their correct status code and error
 * messages.
 * @param error The error to retrieve the status codes and error messages
 * @param coreErrorMessage Any error message to return instead of the default core error message, if any
 */
export const mapRoutePublicApiError: MapRouteError = (error) => {
  switch (error.constructor) {
    case AuthErrors.InvalidTokenError:
      return {
        statusCode: StatusCodes.UNAUTHORIZED,
        message: error.message,
      }
    case AuthErrors.MissingTokenError:
      return {
        statusCode: StatusCodes.UNAUTHORIZED,
        message: error.message,
      }
    default:
      logger.error({
        message: 'Unknown route error observed',
        meta: {
          action: 'mapRouteError',
        },
        error,
      })
      return {
        statusCode: StatusCodes.UNAUTHORIZED,
        message: 'Something went wrong. Please try again.',
      }
  }
}

export const isUserInSession = (
  session?: SessionData,
): session is AuthedSessionData => {
  return !!session?.user?._id
}

export const getUserIdFromSession = (
  session?: SessionData,
): string | undefined => {
  return session?.user?._id as string | undefined
}

export const isCronPaymentAuthValid = (header: IncomingHttpHeaders) => {
  return header['x-formsg-cron-payment-secret'] === cronPaymentConfig.apiSecret
}

export const isCronScheduledClosureAuthValid = (
  header: IncomingHttpHeaders,
) => {
  const { apiSecret } = cronScheduledClosureConfig
  // Fail closed: an unconfigured secret is the empty string, which an empty
  // header value would otherwise match.
  if (!apiSecret) return false
  return header['x-formsg-cron-scheduled-closure-secret'] === apiSecret
}

export const isEmailInDomainWhitelist = (
  email: string,
  domainWhitelist: string[],
): boolean => {
  const emailDomain = email.split('@')[1]
  return domainWhitelist.includes(emailDomain)
}

export const regenerateSession = (
  req: Pick<Request, 'session'>,
): ResultAsync<void, ApplicationError> =>
  ResultAsync.fromPromise(
    new Promise<void>((resolve, reject) =>
      req.session.regenerate((error) =>
        error ? reject(error) : resolve(undefined),
      ),
    ),
    (error) => {
      logger.error({
        message: 'Failed to regenerate session on login',
        meta: { action: 'regenerateSession' },
        error,
      })
      return new ApplicationError('Failed to regenerate session')
    },
  )
