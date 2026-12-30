import { StatusCodes } from 'http-status-codes'

import { createLoggerWithLabel } from '../../config/logger'
import { ErrorPrefix, i18nKey } from '../../utils/i18n/prefix'
import {
  ApplicationError,
  DatabaseConflictError,
  DatabaseError,
  DatabasePayloadSizeError,
  DatabaseValidationError,
} from '../core/core.errors'
import { ErrorResponseData } from '../core/core.types'

import {
  ForbiddenWorkspaceError,
  WorkspaceNotFoundError,
} from './workspace.errors'

const logger = createLoggerWithLabel(module)
const UNEXPECTED_ERROR_MESSAGE = 'Something went wrong. Please try again.'

export const mapRouteError = (
  error: ApplicationError,
  coreErrorMessage?: string,
): ErrorResponseData => {
  const message = coreErrorMessage ?? error.message

  switch (error.constructor) {
    case DatabaseError:
      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        message,
        messageKey:
          message === UNEXPECTED_ERROR_MESSAGE
            ? i18nKey(ErrorPrefix.Workspace, 'unexpected')
            : undefined,
      }
    case DatabaseValidationError:
      return {
        statusCode: StatusCodes.UNPROCESSABLE_ENTITY,
        message,
      }
    case DatabaseConflictError:
      return {
        statusCode: StatusCodes.CONFLICT,
        message,
      }
    case DatabasePayloadSizeError:
      return {
        statusCode: StatusCodes.REQUEST_TOO_LONG,
        message,
      }
    case WorkspaceNotFoundError:
      return {
        statusCode: StatusCodes.NOT_FOUND,
        message,
      }
    case ForbiddenWorkspaceError:
      return {
        statusCode: StatusCodes.FORBIDDEN,
        message,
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
        messageKey: i18nKey(ErrorPrefix.Workspace, 'unexpected'),
      }
  }
}
