import { RequestHandler } from 'express'
import { ErrorDto } from 'formsg-shared/types'
import { StatusCodes } from 'http-status-codes'

export type ErrorResponseData = ErrorDto & { statusCode: StatusCodes }

export type ControllerHandler<
  P = unknown,
  ResBody = unknown,
  ReqBody = unknown,
  ReqQuery = unknown,
  Locals extends Record<string, unknown> = Record<string, unknown>,
> = RequestHandler<P, ResBody, ReqBody, ReqQuery, Locals>
