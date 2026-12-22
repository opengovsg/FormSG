import { celebrate, Joi, Segments } from 'celebrate'
import { FormFieldDto } from 'formsg-shared/types'
import { StatusCodes } from 'http-status-codes'

import { IPopulatedUser } from '../../../types'
import { ApplicationError } from '../core/core.errors'
import { ControllerHandler } from '../core/core.types'
import { mapRouteError } from '../form/admin-form/admin-form.utils'

import {
  getMadeUpAnswers,
  toAnsweredQuestions,
  toQuestions,
} from './tables.questions'
import { sendTestToTables } from './tables.sender'
import * as TablesService from './tables.service'
import { toPlain } from './tables.utils'

type Handler<Body = unknown> = ControllerHandler<
  { formId: string },
  unknown,
  Body,
  unknown,
  { tablesUser: IPopulatedUser }
>

const connectionId = Joi.string().max(100).required()

const sendError = (res: Parameters<Handler>[1], error: ApplicationError) => {
  const { errorMessage, statusCode } = mapRouteError(error)
  return res.status(statusCode).json({ message: errorMessage })
}

export const handleListForms: Handler = (req, res) =>
  TablesService.listForms(res.locals.tablesUser, req.growthbook)
    .map((forms) => res.json({ forms }))
    .mapErr((error) => sendError(res, error))

export const handleGetQuestions: Handler = (req, res) =>
  TablesService.getConnectableForm(
    res.locals.tablesUser,
    req.params.formId,
    req.growthbook,
  )
    .map((form) =>
      res.json({
        form: { id: String(form._id), title: form.title },
        questions: toQuestions(toPlain<FormFieldDto[]>(form.form_fields)),
      }),
    )
    .mapErr((error) => sendError(res, error))

const connect: Handler<{
  connectionId: string
  database: { id: string; name: string }
}> = (req, res) => {
  const { formId } = req.params
  const user = res.locals.tablesUser
  const { connectionId, database } = req.body
  return TablesService.getConnectableForm(user, formId, req.growthbook)
    .andThen(() =>
      TablesService.connectForm(formId, {
        connectionId,
        database: { id: database.id, name: database.name },
        connectedBy: user.email,
      }),
    )
    .map(() => res.status(StatusCodes.NO_CONTENT).end())
    .mapErr((error) => sendError(res, error))
}

export const handleConnect = [
  celebrate({
    [Segments.BODY]: Joi.object({
      connectionId,
      database: Joi.object({
        id: Joi.string().max(100).required(),
        name: Joi.string().max(1000).allow('').required(),
      })
        .unknown(true)
        .required(),
    }).unknown(true),
  }),
  connect,
] as ControllerHandler[]

const validateConnectionId = celebrate({
  [Segments.BODY]: Joi.object({ connectionId }).unknown(true),
})

const disconnect: Handler<{ connectionId: string }> = (req, res) => {
  const { formId } = req.params
  // Also for a form that can no longer be connected.
  return TablesService.getEditableForm(res.locals.tablesUser, formId)
    .andThen(() => TablesService.disconnectForm(formId, req.body.connectionId))
    .map(() => res.status(StatusCodes.NO_CONTENT).end())
    .mapErr((error) => sendError(res, error))
}

export const handleDisconnect = [
  validateConnectionId,
  disconnect,
] as ControllerHandler[]

const sendTest: Handler<{ connectionId: string }> = (req, res) => {
  const { formId } = req.params
  return TablesService.getConnectableForm(
    res.locals.tablesUser,
    formId,
    req.growthbook,
  )
    .andThen((form) =>
      TablesService.findConnection(formId, req.body.connectionId).map(
        (connection) => ({ form, connection }),
      ),
    )
    .map(({ form, connection }) => {
      if (!connection) {
        return res
          .status(StatusCodes.NOT_FOUND)
          .json({ message: 'This form does not have this connection' })
      }
      void sendTestToTables(
        {
          form,
          getQuestions: () => {
            const fields = toPlain<FormFieldDto[]>(form.form_fields)
            return toAnsweredQuestions(fields, getMadeUpAnswers(fields))
          },
        },
        connection,
      )
      return res.status(StatusCodes.ACCEPTED).end()
    })
    .mapErr((error) => sendError(res, error))
}

export const handleSendTest = [
  validateConnectionId,
  sendTest,
] as ControllerHandler[]
