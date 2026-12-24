import { StatusCodes } from 'http-status-codes'

import { MapRouteError } from '../../../types'
import { createLoggerWithLabel } from '../../config/logger'
import { ErrorPrefix, i18nKey } from '../../utils/i18n/prefix'
import { ApplicationError, DatabaseError } from '../core/core.errors'
import * as FormErrors from '../form/form.errors'

const logger = createLoggerWithLabel(module)

export const mapRouteError: MapRouteError = (
  error: ApplicationError,
  coreErrorMessage = 'Sorry, something went wrong. Please refresh and try again.',
) => {
  switch (error.constructor) {
    case FormErrors.FormNotFoundError:
      return {
        statusCode: StatusCodes.NOT_FOUND,
        message:
          'This form no longer exists, please contact the agency that gave you the form link if you wish to report an issue.',
        messageKey: i18nKey(ErrorPrefix.PublicForm, 'issue.notFound'),
      }
    case FormErrors.FormDeletedError:
      return {
        statusCode: StatusCodes.GONE,
        message:
          'This form has been deleted, so issues reporting are no longer accepted.',
        messageKey: i18nKey(ErrorPrefix.PublicForm, 'issue.deleted'),
      }
    case FormErrors.PrivateFormError:
      return {
        statusCode: StatusCodes.NOT_FOUND,
        message:
          'This form has been made private, so issues reporting are no longer accepted.',
      }
    case DatabaseError:
      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        message: coreErrorMessage ?? error.message,
      }
    default:
      logger.error({
        message: 'mapRouteError called with unknown error type',
        meta: {
          action: 'mapRouteError',
        },
        error,
      })
      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        message: coreErrorMessage,
      }
  }
}
