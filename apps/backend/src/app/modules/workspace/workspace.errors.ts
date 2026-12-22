import { ApplicationError, ErrorCodes } from '../core/core.errors'

export class WorkspaceNotFoundError extends ApplicationError {
  constructor(message = 'This folder could not be found. Refresh the page.') {
    super(message, undefined, ErrorCodes.WORKSPACE_NOT_FOUND)
  }
}

export class ForbiddenWorkspaceError extends ApplicationError {
  constructor(
    message = "You don't have permissions to delete or update this workspace",
  ) {
    super(message, undefined, ErrorCodes.WORKSPACE_FORBIDDEN)
  }
}
