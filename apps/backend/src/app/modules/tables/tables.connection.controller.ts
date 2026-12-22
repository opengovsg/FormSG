import { celebrate, Joi, Segments } from 'celebrate'
import { AuthedSessionData } from 'express-session'
import { TablesConnectionDto } from 'formsg-shared/types'
import { okAsync, ResultAsync } from 'neverthrow'

import { IPopulatedForm, IPopulatedUser } from '../../../types'
import { tablesConfig } from '../../config/features/tables.config'
import { PossibleDatabaseError } from '../core/core.errors'
import { ControllerHandler } from '../core/core.types'
import { mapRouteError } from '../form/admin-form/admin-form.utils'
import * as FormService from '../form/form.service'
import { getPopulatedUserById } from '../user/user.service'

import { isTablesOn } from './tables.flag'
import { checkConnection, tellTablesDisconnected } from './tables.sender'
import * as TablesService from './tables.service'

type Handler<Body = unknown> = ControllerHandler<
  { formId: string },
  unknown,
  Body
>

const getUser = (req: Parameters<Handler>[0]) =>
  getPopulatedUserById((req.session as AuthedSessionData).user._id)

/**
 * Leaves the request to the other routes when Tables is off for this form, so
 * that the answer is that of a route that does not exist.
 */
export const skipWithoutTablesForm: Handler = async (req, _res, next) => {
  const form = await FormService.retrieveFullFormById(req.params.formId)
  return form.isOk() &&
    TablesService.isTablesOnForForm(form.value, req.growthbook)
    ? next()
    : next('router')
}

/** What the browser may know. The ID of the database is not part of it. */
const toDto = (
  { connection, disconnection }: TablesService.ConnectionState,
  form: IPopulatedForm,
  canUserConnect: boolean,
): TablesConnectionDto => {
  const takesPayments = TablesService.takesPayments(form)
  const connectUrl = new URL('/connect', tablesConfig.responsesUrl)
  connectUrl.searchParams.set('form', String(form._id))
  const common = {
    takesPayments,
    ...(canUserConnect && !takesPayments && { connectUrl: connectUrl.href }),
  }
  if (connection) {
    return {
      ...common,
      status: 'connected',
      connectionId: connection.connectionId,
      databaseName: connection.database.name,
      connectedBy: connection.connectedBy,
      connectedAt: connection.connectedAt.toISOString() as never,
    }
  }
  if (disconnection) {
    return {
      ...common,
      status: 'disconnected',
      databaseName: disconnection.databaseName,
      disconnectedAt: disconnection.disconnectedAt.toISOString() as never,
      isTablesTold: disconnection.isTablesTold,
    }
  }
  return { ...common, status: 'none' }
}

/** Brings what FormSG and Tables know of the connection in line. */
const syncWithTables = (
  form: IPopulatedForm,
): ResultAsync<TablesService.ConnectionState, PossibleDatabaseError> => {
  const formId = String(form._id)
  return TablesService.getConnectionState(formId).andThen((state) => {
    const { connection, disconnection } = state
    if (disconnection && !disconnection.isTablesTold) {
      return ResultAsync.fromSafePromise(
        tellTablesDisconnected(form, disconnection),
      ).andThen(() => TablesService.getConnectionState(formId))
    }
    if (!connection) return okAsync(state)
    const { connectionId, database } = connection
    return ResultAsync.fromSafePromise(
      checkConnection(form, connection),
    ).andThen((found) => {
      if (!found) return okAsync(state)
      if (found !== 'disconnected' && found.databaseName === database.name) {
        return okAsync(state)
      }
      return (
        found === 'disconnected'
          ? TablesService.disconnectForm(formId, connectionId)
          : TablesService.renameDatabase(
              formId,
              connectionId,
              found.databaseName,
            )
      ).andThen(() => TablesService.getConnectionState(formId))
    })
  })
}

const respondWithState = (
  req: Parameters<Handler>[0],
  res: Parameters<Handler>[1],
  prepare: (
    user: IPopulatedUser,
  ) => ResultAsync<unknown, PossibleDatabaseError> = () => okAsync(undefined),
) =>
  getUser(req)
    .andThen((user) =>
      TablesService.getEditableForm(user, req.params.formId).andThen((form) => {
        // The person is looked up in Tables by their own flag.
        const canUserConnect = isTablesOn(req.growthbook, user)
        return prepare(user)
          .andThen(() => syncWithTables(form))
          .map((state) => res.json(toDto(state, form, canUserConnect)))
      }),
    )
    .mapErr((error) => {
      const { errorMessage, statusCode } = mapRouteError(error)
      return res.status(statusCode).json({ message: errorMessage })
    })

/**
 * Handler for GET /admin/forms/:formId/tables
 *
 * @returns 200 with the connection
 * @returns 403 when the user cannot edit the form
 * @returns 410 when the form is archived
 */
export const handleGetConnection: Handler = (req, res) =>
  respondWithState(req, res)

const endConnection: Handler<{ connectionId: string }> = (req, res) =>
  respondWithState(req, res, (user) =>
    TablesService.disconnectForm(
      req.params.formId,
      req.body.connectionId,
      user.email,
    ),
  )

/**
 * Handler for POST /admin/forms/:formId/tables/disconnect. Sending stops even
 * if Tables cannot be told now.
 *
 * @returns 200 with what the connection is now
 * @returns 403 when the user cannot edit the form
 * @returns 410 when the form is archived
 */
export const handleEndConnection = [
  celebrate({
    [Segments.BODY]: Joi.object({
      connectionId: Joi.string().max(100).required(),
    }),
  }),
  endConnection,
] as ControllerHandler[]
