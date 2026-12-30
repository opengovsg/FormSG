import { StatusCodes } from 'http-status-codes'

import { MapRouteError } from '../../../types'
import { createLoggerWithLabel } from '../../config/logger'
import { ErrorPrefix, i18nKey } from '../../utils/i18n/prefix'
import { ApplicationError, DatabaseError } from '../core/core.errors'
import * as FormErrors from '../form/form.errors'

import {
  DuplicateFeedbackSubmissionError,
  InvalidSubmissionIdError,
} from './feedback.errors'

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
          'This form no longer exists, please contact the agency that gave you the form link if you wish to provide feedback.',
        messageKey: i18nKey(ErrorPrefix.PublicForm, 'feedback.notFound'),
      }
    case FormErrors.FormDeletedError:
      return {
        statusCode: StatusCodes.GONE,
        message:
          'This form has been deleted, so feedback submissions are no longer accepted',
        messageKey: i18nKey(ErrorPrefix.PublicForm, 'feedback.deleted'),
      }
    case FormErrors.PrivateFormError:
      return {
        statusCode: StatusCodes.NOT_FOUND,
        message:
          'This form has been made private, so feedback submissions are no longer accepted',
      }
    case InvalidSubmissionIdError:
      return {
        statusCode: StatusCodes.NOT_FOUND,
        message: error.message,
      }
    case DuplicateFeedbackSubmissionError:
      return {
        statusCode: StatusCodes.UNPROCESSABLE_ENTITY,
        message: error.message,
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
