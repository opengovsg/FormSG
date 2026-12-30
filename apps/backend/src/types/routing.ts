import { ApplicationError } from '../app/modules/core/core.errors'
import { ErrorResponseData } from '../app/modules/core/core.types'

export interface MapRouteError {
  (error: ApplicationError, coreErrorMessage?: string): ErrorResponseData
}

/**
 * Used when mapping route errors that might present themselves as
 * lists.
 */
export interface MapRouteErrors {
  (
    error: ApplicationError | ApplicationError[],
    coreErrorMessage?: string,
  ): ErrorResponseData
}
