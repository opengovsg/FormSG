import {
  GO_ALREADY_EXIST_ERROR_MESSAGE,
  GO_VALIDATION_ERROR_MESSAGE,
  MAX_SAVED_VIEWS,
} from 'formsg-shared/constants'

import { ErrorPrefix, i18nKey } from '../../../utils/i18n/prefix'
import { ApplicationError, ErrorCodes } from '../../core/core.errors'
import { InvalidPaymentAmountError } from '../../payments/payments.errors'

export class InvalidFileTypeError extends ApplicationError {
  constructor(message?: string) {
    super(
      message ?? 'Unsupported file type',
      undefined,
      ErrorCodes.ADMIN_FORM_INVALID_FILE_TYPE,
    )
    if (message === undefined) {
      this.messageKey = i18nKey(
        ErrorPrefix.AdminForm,
        'assets.unsupportedFileType',
      )
    }
  }
}

export class EditFieldError extends ApplicationError {
  constructor(message: string) {
    super(message, undefined, ErrorCodes.ADMIN_FORM_EDIT_FIELD)
  }
}

export class FieldNotFoundError extends ApplicationError {
  constructor(message?: string) {
    super(
      message ?? 'This field is no longer in your form. Refresh the page.',
      undefined,
      ErrorCodes.ADMIN_FORM_FIELD_NOT_FOUND,
    )
    if (message === undefined) {
      this.messageKey = i18nKey(ErrorPrefix.AdminForm, 'fields.notFound')
    }
  }
}

export class AdminFormInvalidPaymentAmountError extends InvalidPaymentAmountError {
  readonly messageKey = i18nKey(ErrorPrefix.AdminForm, 'payments.invalidAmount')
}

export class PaymentProductAmountLimitExceededError extends InvalidPaymentAmountError {
  readonly messageKey = i18nKey(
    ErrorPrefix.AdminForm,
    'payments.productAmountLimitExceeded',
  )

  constructor(
    message = 'The price multiplied by the maximum quantity is over the payment limit.',
  ) {
    super(message)
  }
}

export class InvalidCollaboratorError extends ApplicationError {
  constructor(message: string) {
    super(message, undefined, ErrorCodes.ADMIN_FORM_INVALID_COLLABORATOR)
  }
}

export class PaymentChannelNotFoundError extends ApplicationError {
  constructor(message?: string) {
    super(
      message ?? 'Connect your Stripe account in Settings to save this field.',
      undefined,
      ErrorCodes.ADMIN_FORM_PAYMENT_CHANNEL_NOT_FOUND,
    )
    if (message === undefined) {
      this.messageKey = i18nKey(
        ErrorPrefix.AdminForm,
        'payments.channelNotFound',
      )
    }
  }
}

// Family of GoGov Errors from GoGov Integration
export class GoGovError extends ApplicationError {
  constructor(
    message = 'Error occurred when claiming GoGov link',
    errorCode?: ErrorCodes,
  ) {
    super(message, undefined, errorCode || ErrorCodes.ADMIN_FORM_GOGOV)
  }
}

export class GoGovValidationError extends GoGovError {
  constructor(message = GO_VALIDATION_ERROR_MESSAGE) {
    super(message, ErrorCodes.ADMIN_FORM_GOGOV_VALIDATION)
  }
}

export class GoGovAlreadyExistError extends GoGovError {
  constructor(message = GO_ALREADY_EXIST_ERROR_MESSAGE) {
    super(message, ErrorCodes.ADMIN_FORM_GOGOV_ALREADY_EXIST)
  }
}

export class GoGovRequestLimitError extends GoGovError {
  constructor(message = 'GoGov request limit exceeded') {
    super(message, ErrorCodes.ADMIN_FORM_GOGOV_REQUEST_LIMIT)
  }
}

export class GoGovBadGatewayError extends GoGovError {
  constructor(message = 'GoGov request failed') {
    super(message, ErrorCodes.ADMIN_FORM_GOGOV_BAD_GATEWAY)
  }
}

export class GoGovServerError extends GoGovError {
  // Default error message will be shown if not AxiosError
  constructor(message = 'Unexpected error occured when claiming GoGov link') {
    super(message, ErrorCodes.ADMIN_FORM_GOGOV_SERVER)
  }
}

export class ModelResponseInvalidSyntaxError extends ApplicationError {
  constructor(message = 'Model response has invalid syntax') {
    super(message, ErrorCodes.ADMIN_FORM_MODEL_RESPONSE_INVALID_SYNTAX)
  }
}

export class ModelResponseInvalidSchemaFormatError extends ApplicationError {
  constructor(message = 'Model response schema has invalid format') {
    super(message, ErrorCodes.ADMIN_FORM_MODEL_RESPONSE_INVALID_SCHEMA_FORMAT)
  }
}

export class ModelResponseFailureError extends ApplicationError {
  constructor(message = 'Model failed to generate response') {
    super(message, ErrorCodes.ADMIN_FORM_MODEL_RESPONSE_FAILURE)
  }
}

export class ModelGetClientFailureError extends ApplicationError {
  constructor(message = 'Failed to get model client') {
    super(message, ErrorCodes.ADMIN_FORM_MODEL_GET_CLIENT_FAILURE)
  }
}

export class DeleteFirstWorkflowStepError extends ApplicationError {
  constructor(
    message = 'Deleting the first step means deleting the workflow; use DELETE /workflow',
  ) {
    super(message, undefined, ErrorCodes.ADMIN_FORM_DELETE_FIRST_WORKFLOW_STEP)
  }
}

export class FormChangedWhileEditingError extends ApplicationError {
  constructor() {
    super(
      'This form changed while you were editing. Refresh and try again.',
      undefined,
      ErrorCodes.ADMIN_FORM_CHANGED_WHILE_EDITING,
    )
  }
}

export class SavedViewLimitError extends ApplicationError {
  constructor(
    message = `A form can have up to ${MAX_SAVED_VIEWS} saved views.`,
  ) {
    super(message, undefined, ErrorCodes.ADMIN_FORM_SAVED_VIEW_LIMIT)
  }
}

export class SavedViewNotFoundError extends ApplicationError {
  constructor(message = 'This saved view no longer exists. Refresh the page.') {
    super(message, undefined, ErrorCodes.ADMIN_FORM_SAVED_VIEW_NOT_FOUND)
  }
}
