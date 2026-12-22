import { StatusCodes } from 'http-status-codes'

import { IPopulatedUser } from '../../../types'
import { tablesConfig } from '../../config/features/tables.config'
import { getUserIdFromSession } from '../auth/auth.utils'
import { ControllerHandler } from '../core/core.types'
import { mapRouteError } from '../form/admin-form/admin-form.utils'
import * as UserService from '../user/user.service'

import { isTablesOn } from './tables.flag'

/** Leaves the request to the other routes when nothing can be connected. */
export const skipWithoutTables: ControllerHandler = (req, _res, next) =>
  tablesConfig.responsesUrl && req.growthbook ? next() : next('router')

/**
 * Lets a platform act for the person whose email it sends. Unlike
 * `isPlatformApiUser`, it never acts for the owner of the key instead.
 * Must come after `authenticateApiKey`.
 */
export const actAsEmailUser: ControllerHandler<
  unknown,
  unknown,
  { userEmail?: string }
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

  if (!keyOwner.value.apiToken?.isPlatform) {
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
  res.locals.tablesUser = user.value satisfies IPopulatedUser
  return next()
}
