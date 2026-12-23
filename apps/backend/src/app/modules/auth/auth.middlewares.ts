import { celebrate, Joi, Segments } from 'celebrate'
import { Request, Response } from 'express'
import { ParamsDictionary } from 'express-serve-static-core'
import { AuthedSessionData } from 'express-session'
import { OTP_REGEX } from 'formsg-shared/constants'
import { StatusCodes } from 'http-status-codes'

import { IUserSchema } from '../../../types'
import { createLoggerWithLabel } from '../../config/logger'
import { attachErrorI18nByCode, buildErrorDto } from '../../utils/i18n'
import { ErrorPrefix, i18nKey } from '../../utils/i18n/prefix'
import { createReqMeta } from '../../utils/request'
import { ControllerHandler } from '../core/core.types'
import { IntranetService } from '../intranet/intranet.service'
import { UNAUTHORIZED_USER_MESSAGE } from '../user/user.constant'
import * as UserService from '../user/user.service'

import { UnauthorizedError } from './auth.errors'
import { getUserByApiKey } from './auth.service'
import {
  getUserIdFromSession,
  isCronPaymentAuthValid,
  isCronScheduledClosureAuthValid,
  isUserInSession,
  mapRouteError,
  mapRoutePublicApiError,
  UNEXPECTED_ERROR_MESSAGE,
} from './auth.utils'

const logger = createLoggerWithLabel(module)

/**
 * Middleware that only allows authenticated users to pass through to the next
 * handler.
 * @returns next if user exists in session
 * @returns 401 if user does not exist in session
 */
export const withUserAuthentication: ControllerHandler = (req, res, next) => {
  if (isUserInSession(req.session)) {
    return next()
  }
  const errorResponse = mapRouteError(new UnauthorizedError())

  return res.status(errorResponse.statusCode).json(buildErrorDto(errorResponse))
}

/**
 * Logs all admin actions which change database state (i.e. non-GET requests)
 * @returns next
 */
export const logAdminAction: ControllerHandler<{ formId: string }> = async (
  req,
  res,
  next,
) => {
  const sessionUserId = (req.session as AuthedSessionData).user._id
  const body = req.body
  const method = req.method
  const query = req.query
  const { formId } = req.params

  let loggedBody = body

  // RATIONALE: To avoid sensitive/long request body fields.
  if (
    loggedBody &&
    typeof loggedBody === 'object' &&
    'imageDataUrls' in loggedBody
  ) {
    loggedBody = { ...loggedBody, imageDataUrls: undefined }
  }

  if (req.method.toLowerCase() !== 'get') {
    logger.info({
      message: 'Admin attempting to make changes',
      meta: {
        action: 'logAdminAction',
        method,
        ...createReqMeta(req),
        sessionUserId,
        formId,
        query,
        body: loggedBody,
      },
    })
  }

  return next()
}

const emailValidator = Joi.string()
  .required()
  .email()
  .message('Please enter a valid email')
  .lowercase()

export const validateCheckUserParams = celebrate({
  [Segments.BODY]: Joi.object().keys({ email: emailValidator }),
})

const loginEmailValidator = attachErrorI18nByCode(emailValidator, (code) =>
  code === 'string.email'
    ? { messageKey: i18nKey(ErrorPrefix.Auth, 'invalidEmail') }
    : undefined,
)

export const validateLoginSendOtpParams = celebrate({
  [Segments.BODY]: Joi.object().keys({ email: loginEmailValidator }),
})

export const validateVerifyOtpParams = celebrate({
  [Segments.BODY]: Joi.object().keys({
    email: loginEmailValidator,
    otp: attachErrorI18nByCode(
      Joi.string()
        .required()
        .uppercase()
        .regex(OTP_REGEX)
        .message('Please enter a valid OTP'),
      (code) =>
        code === 'string.pattern.base'
          ? { messageKey: i18nKey(ErrorPrefix.Auth, 'invalidOtpFormat') }
          : undefined,
    ),
  }),
})

export const withCronPaymentSecretAuthentication: ControllerHandler = (
  req,
  res,
  next,
) => {
  if (isCronPaymentAuthValid(req.headers)) {
    return next()
  }

  return res
    .status(StatusCodes.UNAUTHORIZED)
    .json({ message: 'Request is unauthorized.' })
}

export const withCronScheduledClosureSecretAuthentication: ControllerHandler = (
  req,
  res,
  next,
) => {
  if (isCronScheduledClosureAuthValid(req.headers)) {
    return next()
  }

  return res
    .status(StatusCodes.UNAUTHORIZED)
    .json({ message: 'Request is unauthorized.' })
}

type bearerTokenRegExpMatchArray =
  | null
  | (RegExpMatchArray & {
      groups: {
        token: string
      }
    })

type apiKeyRegExpMatchArray =
  | null
  | (RegExpMatchArray & {
      groups: {
        userId: string
      }
    })

const hasLiveSession = (req: Pick<Request, 'session'>): boolean =>
  typeof (req.session as { save?: unknown } | undefined)?.save === 'function'

const setApiRequestUser = (
  req: Pick<Request, 'session'>,
  _id: IUserSchema['_id'],
): boolean => {
  if (hasLiveSession(req)) {
    return false
  }
  req.session = { user: { _id } } as unknown as Request['session']
  return true
}

const rejectLiveSession = (
  req: Request<unknown, unknown, unknown, unknown>,
  res: Response,
  action: string,
) => {
  logger.error({
    message:
      'Live express-session found on a public api request, refusing to set api user',
    meta: {
      action,
      ...createReqMeta(req),
      path: req.path,
    },
  })
  return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(
    buildErrorDto({
      errorMessage: UNEXPECTED_ERROR_MESSAGE,
      errorMessageKey: i18nKey(ErrorPrefix.Auth, 'unexpected'),
    }),
  )
}

/**
 * Middleware that only allows users with a valid bearer token to pass through to the next handler
 */
export const authenticateApiKey: ControllerHandler = (req, res, next) => {
  const authorizationHeader = req.headers.authorization
  if (!authorizationHeader) {
    return res
      .status(StatusCodes.UNAUTHORIZED)
      .json({ message: 'Authorisation header is missing' })
  }
  const bearerMatch = authorizationHeader.match(
    /^Bearer (?<token>\S+)$/,
  ) as bearerTokenRegExpMatchArray
  if (!bearerMatch) {
    return res
      .status(StatusCodes.BAD_REQUEST)
      .json({ message: 'Invalid authorisation header format' })
  }

  // Note: testing the exact token format is not needed
  // The minimum knowledge needed about the format is to extract the userId
  // Other than that, invalid tokens will simply fail hash comparison
  const apiKeyMatch = bearerMatch.groups.token.match(
    /^(\w+)_(v\d+)_(?<userId>[0-9a-f]{24})_([a-z0-9/.+]+=*)$/i,
  ) as apiKeyRegExpMatchArray
  if (!apiKeyMatch) {
    return res
      .status(StatusCodes.BAD_REQUEST)
      .json({ message: 'Invalid API key format' })
  }
  logger.info({
    message: 'User attempting to authenticate using API key',
    meta: {
      action: 'authenticateApiKey',
      userId: apiKeyMatch.groups.userId,
    },
  })
  return getUserByApiKey(apiKeyMatch.groups.userId, bearerMatch.groups.token)
    .map((user) => {
      if (!user) {
        return res
          .status(StatusCodes.UNAUTHORIZED)
          .json({ message: 'Invalid API key' })
      }
      if (!setApiRequestUser(req, user._id)) {
        return rejectLiveSession(req, res, 'authenticateApiKey')
      }
      // TODO: update apiToken lastUsedAt in DB for the user
      return next()
    })
    .mapErr((error) => {
      const { errorMessage, statusCode } = mapRoutePublicApiError(error)
      return res.status(statusCode).json({ message: errorMessage })
    })
}

/**
 * Middleware that checks if user is a platform user
 */
export const isPlatformApiUser: ControllerHandler<
  unknown,
  unknown,
  { userEmail: string }
> = (req, res, next) => {
  const { userEmail } = req.body
  const sessionUserId = getUserIdFromSession(req.session)
  if (!sessionUserId) {
    return res.status(StatusCodes.UNAUTHORIZED).json(UNAUTHORIZED_USER_MESSAGE)
  }
  return UserService.getPopulatedApiUserById(sessionUserId)
    .map((retrievedUser) => {
      if (!retrievedUser) {
        return res
          .status(StatusCodes.UNAUTHORIZED)
          .json(UNAUTHORIZED_USER_MESSAGE)
      }
      if (!retrievedUser.apiToken?.isPlatform || !userEmail) {
        // Exit this middleware if
        // 1. User is not a platform
        // 2. User is a platform but has no userEmail provided
        return next()
      } else {
        return UserService.findUserByEmail(userEmail)
          .map((emailUser) => {
            if (!emailUser) {
              return res
                .status(StatusCodes.UNPROCESSABLE_ENTITY)
                .json('User not found')
            }
            logger.info({
              message: 'API user is a platform',
              meta: {
                action: 'isPlatformApiUser',
                ...createReqMeta(req),
                reqBody: req.body,
                apiUser: sessionUserId,
                userEmail,
              },
            })
            if (!setApiRequestUser(req, emailUser._id)) {
              return rejectLiveSession(req, res, 'isPlatformApiUser')
            }
            return next()
          })
          .mapErr((error) => {
            logger.error({
              message: 'Error occurred whilst retrieving user from userEmail',
              meta: {
                action: 'isPlatformApiUser',
                apiUser: sessionUserId,
                userEmail,
              },
              error,
            })

            const { errorMessage, statusCode } = mapRouteError(error)
            return res.status(statusCode).json({ message: errorMessage })
          })
      }
    })
    .mapErr((error) => {
      logger.error({
        message: 'Error occurred whilst retrieving user',
        meta: {
          action: 'isPlatformApiUser',
          userId: sessionUserId,
        },
        error,
      })

      const { errorMessage, statusCode } = mapRouteError(error)
      return res.status(statusCode).json({ message: errorMessage })
    })
}

const validatePlatformUserEmailParams = celebrate({
  [Segments.BODY]: Joi.object({
    userEmail: Joi.string().email().optional(),
  }).unknown(true),
})

export const authenticateApiKeyAndPlatform = [
  validatePlatformUserEmailParams,
  authenticateApiKey,
  isPlatformApiUser,
] as ControllerHandler[]

export const authCallbackForwardingMiddleware: ControllerHandler<
  ParamsDictionary,
  unknown,
  unknown,
  { forwarded?: string }
> = (req, res, next) => {
  // Check if the request needs to be forwarded from the Remote Browser Isolation proxy to the user's browser.
  const forward =
    IntranetService.isRbiIp(req.ip) && req.query?.forwarded !== 'true'
  if (forward) {
    logger.info({
      message: 'Forwarded auth callback request',
      meta: {
        action: 'authCallbackForwardingMiddleware',
        path: req.path,
      },
    })
    const searchParams = new URLSearchParams({})
    searchParams.append('forwarded', 'true')
    searchParams.append('route', req.originalUrl)
    return res.redirect(`/login/forward?${searchParams.toString()}`)
  }
  return next()
}
