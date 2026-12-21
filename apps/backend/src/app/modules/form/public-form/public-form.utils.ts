import {
  CorppassAttribute,
  FormAuthType,
  FormFieldDto,
  MyInfoAttribute,
} from 'formsg-shared/types'
import {
  getLoginIdentityAttr,
  getLoginIdentityAttrsForAuthType,
  isLoginIdentityFieldOwned,
  LoginIdentityAttribute,
} from 'formsg-shared/utils/login-identity'
import {
  getStepFields,
  hasLaterStepLogin,
} from 'formsg-shared/utils/step-login'
import { StatusCodes } from 'http-status-codes'
import { FlattenMaps } from 'mongoose'

import {
  IFieldSchema,
  IMultirespondentFormSchema,
  IPopulatedForm,
  MapRouteError,
} from 'src/types'

import { createLoggerWithLabel } from '../../../config/logger'
import { ErrorPrefix, i18nKey } from '../../../utils/i18n/prefix'
import { ApplicationError, DatabaseError } from '../../core/core.errors'
import { ErrorResponseData } from '../../core/core.types'
import {
  MyInfoFapiAuthRequestError,
  MyInfoFapiConfigError,
} from '../../myinfo/fapi/myinfo.fapi.errors'
import { getUniqueMyInfoAttrsForFields } from '../../myinfo/myinfo.util'
import { CreateRedirectUrlError } from '../../spcp/spcp.errors'
import * as FormErrors from '../form.errors'
import { isFormMultirespondent } from '../form.utils'

const logger = createLoggerWithLabel(module)

const DEFAULT_AUTH_ERROR_MESSAGE =
  'Sorry, something went wrong. Please try again.'

// Forms save their inactive message when created, so older forms still hold
// the previous default and need the same i18n key as the current one.
const DEFAULT_INACTIVE_MESSAGES = [
  'If you need help, contact the form admin.',
  'If you require further assistance, please contact the agency that gave you the form link.',
]

/**
 * Whether each workflow step's Myinfo fields belong to that step. Only forms
 * with a later-step login split them; others let Step 1 fill everything.
 */
const hasStepScopedMyInfo = (
  form: IPopulatedForm,
): form is IPopulatedForm & IMultirespondentFormSchema =>
  isFormMultirespondent(form) && hasLaterStepLogin(form.workflow)

/**
 * Fields Step 1's form-level login may prefill. When a later step has its own
 * login, each step's MyInfo fields belong to that step; otherwise Step 1 fills
 * everything.
 */
export const getStepOneMyInfoFields = (
  form: IPopulatedForm,
): FlattenMaps<IFieldSchema[]> => {
  const formFields = form.toJSON().form_fields
  return hasStepScopedMyInfo(form)
    ? getStepFields(formFields, form.workflow, 0)
    : formFields
}

/**
 * Puts prefilled fields back into the complete field list. Step 1's login
 * prefills only its own fields, but the respondent still sees every field,
 * section and statement.
 */
export const mergePrefilledFields = <F extends { _id: unknown }>(
  allFields: readonly F[],
  prefilledFields: readonly F[],
): F[] => {
  const prefilledById = new Map(
    prefilledFields.map((field) => [String(field._id), field]),
  )
  return allFields.map((field) => prefilledById.get(String(field._id)) ?? field)
}

/** MyInfo attributes Step 1's login requests: the fields it may prefill. */
export const getStepOneMyInfoAttrs = (
  form: IPopulatedForm,
): MyInfoAttribute[] =>
  hasStepScopedMyInfo(form)
    ? getUniqueMyInfoAttrsForFields(getStepOneMyInfoFields(form))
    : form.getUniqueMyInfoAttrs()

/**
 * Handler to map ApplicationErrors to their correct status code and error
 * messages for PublicFormController.
 * @param error The error to retrieve the status codes and error messages
 * @param coreErrorMessage Any error message to return instead of the default core error message, if any
 */
export const mapRouteError = (
  error: ApplicationError,
  coreErrorMessage?: string,
): ErrorResponseData => {
  const errorResponse = _mapRouteError(error, coreErrorMessage)
  // Only forward the error's metadata when its original message is returned.
  return errorResponse.errorMessage !== error.message
    ? errorResponse
    : {
        ...errorResponse,
        errorMessageKey: errorResponse.errorMessageKey ?? error.messageKey,
        errorMessageParams:
          errorResponse.errorMessageParams ?? error.messageParams,
      }
}

const _mapRouteError = (
  error: ApplicationError,
  coreErrorMessage?: string,
): ErrorResponseData => {
  switch (error.constructor) {
    case FormErrors.FormNotFoundError:
      return {
        statusCode: StatusCodes.NOT_FOUND,
        errorMessage: error.message,
        errorMessageKey:
          error.messageKey ??
          (error.message === 'Form not found'
            ? i18nKey(ErrorPrefix.PublicForm, 'notFound')
            : undefined),
      }
    case FormErrors.FormDeletedError:
      return {
        statusCode: StatusCodes.GONE,
        errorMessage: error.message,
        errorMessageKey:
          error.messageKey ??
          (error.message === 'This form is no longer active'
            ? i18nKey(ErrorPrefix.PublicForm, 'deleted')
            : undefined),
      }
    case FormErrors.PrivateFormError:
      return {
        statusCode: StatusCodes.NOT_FOUND,
        errorMessage: error.message,
        errorMessageKey:
          error.messageKey ??
          (DEFAULT_INACTIVE_MESSAGES.includes(error.message)
            ? i18nKey(ErrorPrefix.PublicForm, 'private')
            : undefined),
      }
    case DatabaseError: {
      const errorMessage = coreErrorMessage ?? error.message
      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        errorMessage,
        errorMessageKey:
          (errorMessage === error.message ? error.messageKey : undefined) ??
          (errorMessage ===
          'Your request could not be completed. Please try again.'
            ? i18nKey(ErrorPrefix.PublicForm, 'unknown')
            : undefined),
      }
    }
    default:
      logger.error({
        message: 'Unknown route error observed in PublicFormController',
        meta: {
          action: 'mapRouteError',
        },
        error,
      })

      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        errorMessage: 'Your request could not be completed. Please try again.',
        errorMessageKey: i18nKey(ErrorPrefix.PublicForm, 'unknown'),
      }
  }
}

/**
 * Handler to map ApplicationErrors from redirecting to SPCP login page to HTTP errors
 * @param error The error to retrieve the status codes and error messages
 * @param coreErrorMessage Any error message to return instead of the default core error message, if any
 */
export const mapFormAuthError: MapRouteError = (
  error,
  coreErrorMessage = DEFAULT_AUTH_ERROR_MESSAGE,
) => {
  switch (error.constructor) {
    case FormErrors.FormNotFoundError:
      return {
        statusCode: StatusCodes.NOT_FOUND,
        errorMessage:
          'Could not find the form requested. Please refresh and try again.',
        errorMessageKey: i18nKey(ErrorPrefix.PublicForm, 'auth.notFound'),
      }
    case FormErrors.FormAuthNoEsrvcIdError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage:
          'This form does not have a valid eServiceId. Please refresh and try again.',
        errorMessageKey: i18nKey(ErrorPrefix.PublicForm, 'auth.noEsrvcId'),
      }
    case FormErrors.AuthTypeMismatchError:
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage:
          'Your login could not be started. Refresh the page and try again.',
        errorMessageKey: i18nKey(
          ErrorPrefix.PublicForm,
          'auth.authTypeMismatch',
        ),
      }
    case DatabaseError:
    case CreateRedirectUrlError:
    case MyInfoFapiAuthRequestError:
    case MyInfoFapiConfigError:
      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        errorMessage: coreErrorMessage,
        errorMessageKey:
          coreErrorMessage === DEFAULT_AUTH_ERROR_MESSAGE
            ? i18nKey(ErrorPrefix.PublicForm, 'auth.unknown')
            : undefined,
      }
    default:
      logger.error({
        message: 'Unknown route error observed',
        meta: {
          action: 'mapFormAuthError',
        },
        error,
      })
      return {
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
        errorMessage: DEFAULT_AUTH_ERROR_MESSAGE,
        errorMessageKey: i18nKey(ErrorPrefix.PublicForm, 'auth.unknown'),
      }
  }
}

export type LoginIdentityValues = Partial<
  Record<LoginIdentityAttribute, string>
>

/**
 * The identities a Step 1 login provides, from the same session values the
 * Collect NRIC/FIN/UENs setting records.
 */
export const getLoginIdentityValues = (
  authType: FormAuthType,
  session: { userName?: string; userInfo?: string } | undefined,
): LoginIdentityValues => {
  if (!session?.userName) return {}
  // Corppass sessions carry the UEN as userName and the UID as userInfo.
  return Object.fromEntries(
    getLoginIdentityAttrsForAuthType(authType).map((attr) => [
      attr,
      attr === CorppassAttribute.Uid ? session.userInfo : session.userName,
    ]),
  )
}

/**
 * Fills owned login identity fields from the login and makes them read-only.
 * The server checks what the respondent sends back against the login.
 */
export const prefillLoginIdentityFields = <F extends FormFieldDto>(
  formFields: readonly F[],
  values: LoginIdentityValues,
  workflow?: readonly { edit: readonly unknown[] }[],
): F[] =>
  formFields.map((field) => {
    const attr = getLoginIdentityAttr(field)
    const fieldValue =
      attr && isLoginIdentityFieldOwned(field, workflow)
        ? values[attr]
        : undefined
    return fieldValue ? { ...field, fieldValue, disabled: true } : field
  })
