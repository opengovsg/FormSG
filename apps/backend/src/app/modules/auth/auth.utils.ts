import { Request } from 'express'
import { AuthedSessionData, SessionData } from 'express-session'
import { IncomingHttpHeaders } from 'http'
import { StatusCodes } from 'http-status-codes'
import { ResultAsync } from 'neverthrow'

import { MapRouteError } from '../../../types/routing'
import { cronPaymentConfig } from '../../config/features/payment-cron.config'
import { cronScheduledClosureConfig } from '../../config/features/scheduled-closure-cron.config'
import { createLoggerWithLabel } from '../../config/logger'
import * as MailErrors from '../../services/mail/mail.errors'
import { HashingError } from '../../utils/hash'
import { ApplicationError } from '../core/core.errors'
import * as CoreErrors from '../core/core.errors'
import * as UserErrors from '../user/user.errors'

import * as AuthSsoErrors from './sso/auth-sso.errors'
import * as AuthErrors from './auth.errors'

const logger = createLoggerWithLabel(module)

/**
 * Handler to map ApplicationErrors to their correct status code and error
 * messages.
 * @param error The error to retrieve the status codes and error messages
 * @param coreErrorMessage Any error message to return instead of the default core error message, if any
 */
export const mapRouteError: MapRouteError = (error, coreErrorMessage) => {
  switch (error.constructor) {
    case AuthErrors.UnauthorizedError:
    case AuthErrors.InvalidDomainError:
      return {
        statusCode: StatusCodes.UNAUTHORIZED,
        errorMessage: error.message,
      }
    case AuthSsoErrors.SsoNotWhitelistedError:
      return {
        statusCode: StatusCodes.FORBIDDEN,
        errorMessage: error.message,
      }
    case UserErrors.MissingUserError:
    case AuthErrors.InvalidOtpError:
      return {
        statusCode: StatusCodes.UNPROCESSABLE_ENTITY,
        errorMessage: error.message,
      }
    case MailErrors.MailSendError:
    case HashingError:
    case CoreErrors.DatabaseError:
      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        errorMessage: coreErrorMessage ?? error.message,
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
        errorMessage: 'Your request could not be completed. Please try again.',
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
        errorMessage: error.message,
      }
    case AuthErrors.MissingTokenError:
      return {
        statusCode: StatusCodes.UNAUTHORIZED,
        errorMessage: error.message,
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
        errorMessage: 'Your request could not be completed. Please try again.',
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
