import { ErrorRequestHandler } from 'express'
import { StatusCodes } from 'http-status-codes'

import { IPopulatedUser } from '../../../types'
import { tablesConfig } from '../../config/features/tables.config'
import { createLoggerWithLabel } from '../../config/logger'
import { getRequestIp, getTrace } from '../../utils/request'
import { ApiKey } from '../auth/auth.types'
import { getUserIdFromSession } from '../auth/auth.utils'
import { ControllerHandler } from '../core/core.types'
import { mapRouteError } from '../form/admin-form/admin-form.utils'
import * as UserService from '../user/user.service'

import { isTablesOn } from './tables.flag'

const logger = createLoggerWithLabel(module)

/** Leaves the request to the other routes when nothing can be connected. */
export const skipWithoutTables: ControllerHandler = (req, _res, next) =>
  tablesConfig.responsesUrl && req.growthbook ? next() : next('router')

/** Logs who a key acted for, on which form and how it ended. */
export const logUse: ControllerHandler<
  { formId?: string },
  unknown,
  { userEmail?: string },
  unknown,
  { apiKey?: ApiKey }
> = (req, res, next) => {
  const meta = {
    action: 'logUse',
    request: req.path,
    formId: req.params.formId,
    userEmail: req.body.userEmail,
    ip: getRequestIp(req),
    trace: getTrace(req),
  }
  res.once('close', () =>
    logger.info({
      message: 'API key used for Tables',
      meta: {
        ...meta,
        apiKey: res.locals.apiKey,
        // Nothing when the caller left before the answer.
        status: res.writableFinished ? res.statusCode : undefined,
      },
    }),
  )
  return next()
}

/** The answer to a request that failed does not need its key. */
export const removeApiKey: ErrorRequestHandler = (error, req, _res, next) => {
  delete req.headers.authorization
  return next(error)
}

/**
 * Lets a platform act for the person whose email it sends. Unlike
 * `isPlatformApiUser`, it never acts for the owner of the key instead.
 * Must come after `authenticateTablesApiKey`.
 */
export const actAsEmailUser: ControllerHandler<
  unknown,
  unknown,
  { userEmail?: string },
  unknown,
  { apiKey: ApiKey; tablesUser?: IPopulatedUser }
> = async (req, res, next) => {
  const email = req.body.userEmail?.toLowerCase()
  const keyOwner = await UserService.getPopulatedApiUserById(
    getUserIdFromSession(req.session) ?? '',
  )
  if (keyOwner.isErr()) {
    const { errorMessage, statusCode } = mapRouteError(keyOwner.error)
    return res.status(statusCode).json({ message: errorMessage })
  }
  const user = email
    ? await UserService.findUserByEmail(email).andThen(({ _id }) =>
        UserService.getPopulatedUserById(_id),
      )
    : undefined

  const flagUser = user?.isOk() ? user.value : keyOwner.value
  if (!isTablesOn(req.growthbook, flagUser)) return next('router')

  if (!res.locals.apiKey.isPlatform) {
    return res
      .status(StatusCodes.FORBIDDEN)
      .json({ message: 'This API key is not a platform key' })
  }
  if (!user) {
    return res
      .status(StatusCodes.BAD_REQUEST)
      .json({ message: 'userEmail is required' })
  }
  if (user.isErr()) {
    const { errorMessage, statusCode } = mapRouteError(user.error)
    return res.status(statusCode).json({ message: errorMessage })
  }
  res.locals.tablesUser = user.value
  return next()
}
