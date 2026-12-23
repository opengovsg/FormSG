import { ErrorPrefix, i18nKey } from '../../utils/i18n/prefix'
import { ApplicationError, ErrorCodes } from '../core/core.errors'

import { ApiKey } from './auth.types'

export class InvalidDomainError extends ApplicationError {
  constructor(message?: string) {
    super(
      message ??
        'This is not a whitelisted public service email domain. Please log in with your official government or government-linked email address.',
      undefined,
      ErrorCodes.AUTH_INVALID_DOMAIN,
    )
    if (message === undefined) {
      this.messageKey = i18nKey(ErrorPrefix.Auth, 'invalidDomain')
    }
  }
}

export class InvalidOtpError extends ApplicationError {
  constructor(message?: string, messageKey?: string) {
    super(
      message ?? 'OTP has expired. Please request for a new OTP.',
      undefined,
      ErrorCodes.AUTH_INVALID_OTP,
    )
    this.messageKey =
      message === undefined
        ? i18nKey(ErrorPrefix.Auth, 'otpExpired')
        : messageKey
  }
}

export class InvalidTokenError extends ApplicationError {
  constructor(message = 'Invalid API Key') {
    super(message, undefined, ErrorCodes.AUTH_INVALID_TOKEN)
  }
}

export class MissingTokenError extends ApplicationError {
  constructor(message = "User's API Key not found") {
    super(message, undefined, ErrorCodes.AUTH_MISSING_TOKEN)
  }
}

export class ApiKeyLimitError extends ApplicationError {
  constructor(
    public readonly apiKey: ApiKey,
    message = 'This API key cannot be used for this request',
  ) {
    super(message, undefined, ErrorCodes.AUTH_API_KEY_LIMIT)
  }
}

export class UnauthorizedError extends ApplicationError {
  constructor(message = 'User is unauthorized.') {
    super(message, undefined, ErrorCodes.AUTH_UNAUTHORIZED)
    if (message === 'User is unauthorized.') {
      this.messageKey = i18nKey(ErrorPrefix.Auth, 'unauthorized')
    }
  }
}
