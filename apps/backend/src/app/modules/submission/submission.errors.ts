import { FormFieldDto, FormResponseMode } from 'formsg-shared/types'

import { ApplicationError, ErrorCodes } from '../core/core.errors'

/**
 * A custom error class thrown by the submission controllers
 * when some form fields are missing from the submission
 */
export class ConflictError extends ApplicationError {
  constructor(message: string, meta?: unknown) {
    super(message, meta, ErrorCodes.SUBMISSION_CONFLICT)
  }
}

export class SubmissionSaveError extends ApplicationError {
  constructor() {
    super(
      'Your form could not be submitted. Please try again.',
      undefined,
      ErrorCodes.SUBMISSION_SAVE_FAILURE,
    )
  }
}

export class SubmissionNotFoundError extends ApplicationError {
  constructor(message = 'Submission not found for given ID') {
    super(message, undefined, ErrorCodes.SUBMISSION_NOT_FOUND)
  }
}

export class PendingSubmissionNotFoundError extends ApplicationError {
  constructor(message = 'Pending submission not found for given ID') {
    super(message, undefined, ErrorCodes.SUBMISSION_PENDING_NOT_FOUND)
  }
}

export class InvalidSubmissionTypeError extends ApplicationError {
  constructor(message = 'Unexpected submission type encountered.') {
    super(message, undefined, ErrorCodes.SUBMISSION_INVALID_TYPE)
  }
}

export class MrfWorkflowOverflowError extends ApplicationError {
  constructor(message = 'MRF workflow overflow error encountered.') {
    super(message, undefined, ErrorCodes.SUBMISSION_MRF_WORKFLOW_OVERFLOW_ERROR)
  }
}

export class MrfWorkflowStoppedError extends ApplicationError {
  constructor(message = 'This workflow has been stopped.') {
    super(message, undefined, ErrorCodes.SUBMISSION_MRF_WORKFLOW_STOPPED)
  }
}

export class MrfWorkflowActionsUnavailableError extends ApplicationError {
  constructor(
    message = 'Workflow actions are not available for this response.',
  ) {
    super(
      message,
      undefined,
      ErrorCodes.SUBMISSION_MRF_WORKFLOW_ACTIONS_UNAVAILABLE,
    )
  }
}

export class MrfAssigneeAlreadyAssignedError extends ApplicationError {
  constructor(emails: string[]) {
    super(
      `${emails.join(', ')} ${emails.length === 1 ? 'is' : 'are'} already assigned to this step.`,
      undefined,
      ErrorCodes.SUBMISSION_MRF_ASSIGNEE_ALREADY_ASSIGNED,
    )
  }
}

export class MrfSendBackInvalidStepError extends ApplicationError {
  constructor(
    message = 'A workflow can only be sent back to a step after the first and before the pending step.',
  ) {
    super(message, undefined, ErrorCodes.SUBMISSION_MRF_SEND_BACK_INVALID_STEP)
  }
}

export class MrfSendBackClearFailedError extends ApplicationError {
  constructor(
    message = 'The form fields could not be cleared. Refresh the page and try again.',
  ) {
    super(message, undefined, ErrorCodes.SUBMISSION_MRF_SEND_BACK_CLEAR_FAILED)
  }
}

export class MrfFixChangesWorkflowPathError extends ApplicationError {
  constructor(
    message = 'These changes would change who handles later steps or which questions they answer. Undo them, or ask the form admin to send this response back instead.',
  ) {
    super(
      message,
      undefined,
      ErrorCodes.SUBMISSION_MRF_FIX_CHANGES_WORKFLOW_PATH,
    )
  }
}

export class MrfWorkflowNotPendingError extends ApplicationError {
  constructor(message = 'This workflow is no longer pending.') {
    super(message, undefined, ErrorCodes.SUBMISSION_MRF_WORKFLOW_NOT_PENDING)
  }
}

/**
 * A custom error class returned when given submission has invalid encryption encoding
 */
export class InvalidEncodingError extends ApplicationError {
  constructor(message = 'Error with encoding.') {
    super(message, undefined, ErrorCodes.SUBMISSION_INVALID_ENCODING)
  }
}

/**
 * A custom error class returned when given submission has response that cannot be processed
 */
export class ProcessingError extends ApplicationError {
  constructor(message = 'Error processing response.') {
    super(message, undefined, ErrorCodes.SUBMISSION_PROCESSING)
  }
}

/**
 * A custom error class returned when given submission has field level response validation failure
 */
export class ValidateFieldError extends ApplicationError {
  constructor(message = 'Error when validating field response', status = 400) {
    super(message, status, ErrorCodes.SUBMISSION_VALIDATE_FIELD)
  }
}

/**
 * A custom error class returned when given submission has field level response validation failure
 */
export class ValidateFieldErrorV4 extends ApplicationError {
  constructor(
    message = 'Error when validating V4 field response',
    status = 400,
  ) {
    super(message, status, ErrorCodes.SUBMISSION_VALIDATE_FIELD_V4)
  }

  fieldMeta?: { fieldId: string; fieldType: FormFieldDto['fieldType'] }

  withField(field: Pick<FormFieldDto, '_id' | 'fieldType'>): this {
    this.fieldMeta = { fieldId: String(field._id), fieldType: field.fieldType }
    return this
  }
}

/**
 * Error while sending confirmation email to recipients.
 */
export class SendEmailConfirmationError extends ApplicationError {
  constructor(message = 'Error while sending confirmation emails') {
    super(message, undefined, ErrorCodes.SUBMISSION_SEND_EMAIL_CONFIRMATION)
  }
}

/**
 * Attempt to submit form to wrong endpoint
 */
export class ResponseModeError extends ApplicationError {
  constructor(
    attemptedResponseMode: FormResponseMode | FormResponseMode[],
    formResponseMode: FormResponseMode,
  ) {
    super(
      `Attempted to submit ${formResponseMode} form to ${attemptedResponseMode} endpoint`,
      undefined,
      ErrorCodes.SUBMISSION_WRONG_RESPONSE_MODE,
    )
  }
}

export class UnsupportedSettingsError extends ApplicationError {
  constructor(reason: string, messageKey?: string) {
    super(`Unsupported form setting found: ${reason}`)
    this.messageKey = messageKey
  }
}

/**
 * Attachment greater than size limit
 */
export class AttachmentTooLargeError extends ApplicationError {
  constructor(message = 'Attachment size limit exceeded') {
    super(message, undefined, ErrorCodes.SUBMISSION_ATTACHMENT_TOO_LARGE)
  }
}

export class AttachmentIdCollisionError extends ApplicationError {}

export class InvalidMultiAttachmentError extends ApplicationError {
  constructor(message = 'Invalid multi-file attachment') {
    super(message, undefined, ErrorCodes.SUBMISSION_INVALID_MULTI_ATTACHMENT)
  }
}

/**
 * Generic error for errors thrown while receiving multipart form data
 */
export class InvalidFileExtensionError extends ApplicationError {
  constructor(message = 'Invalid file extension found in attachment') {
    super(message, undefined, ErrorCodes.SUBMISSION_INVALID_FILE_EXTENSION)
  }
}

export class SubmissionFailedError extends ApplicationError {
  constructor(message = 'Your form could not be submitted. Please try again.') {
    super(message, undefined, ErrorCodes.SUBMISSION_FAILED)
  }
}

export class InvalidFieldIdError extends ApplicationError {
  constructor(
    message = 'Invalid field id. Field id should be a valid MongoDB ObjectId.',
  ) {
    super(message, undefined, ErrorCodes.SUBMISSION_INVALID_FIELD_ID)
  }
}

export class AttachmentSizeLimitExceededError extends ApplicationError {
  constructor(message = `Your files exceed the total size limit.`) {
    super(
      message,
      undefined,
      ErrorCodes.SUBMISSION_ATTACHMENT_SIZE_LIMIT_EXCEEDED,
    )
  }
}

export class FeatureDisabledError extends ApplicationError {
  constructor(message = 'This feature is disabled.') {
    super(message, undefined, ErrorCodes.SUBMISSION_FEATURE_DISABLED)
  }
}

export class InvalidFileKeyError extends ApplicationError {
  constructor(message = 'Invalid file key. File keys should be valid UUIDs.') {
    super(message, undefined, ErrorCodes.SUBMISSION_INVALID_FILE_KEY)
  }
}

export class GuardDutyInvalidFileKeyError extends ApplicationError {
  constructor(
    message = 'GUARDDUTY Invalid file key. File keys should be valid UUIDs.',
  ) {
    super(message, undefined, ErrorCodes.SUBMISSION_GD_INVALID_FILE_KEY)
  }
}

/**
 * The attachment's quarantine bucket key is a valid UUID but the object is no
 * longer in the quarantine bucket. In practice this is almost always a
 * network-level replay of a submission request whose attachments were already
 * scanned and moved to the clean bucket, so the message nudges the respondent
 * to check for an existing acknowledgement instead of resubmitting.
 */
export class GuardDutyFileAlreadyScannedError extends ApplicationError {
  constructor(
    message = 'Your submission may have already been received. Please check for an acknowledgement or confirmation email before submitting again.',
  ) {
    super(message, undefined, ErrorCodes.SUBMISSION_GD_FILE_ALREADY_SCANNED)
  }
}

export class VirusScanFailedError extends ApplicationError {
  constructor(
    message = 'Your files could not be checked for viruses. Please try again.',
  ) {
    super(message, undefined, ErrorCodes.SUBMISSION_VIRUS_SCAN_FAILED)
  }
}

export class GuardDutyVirusScanFailedError extends ApplicationError {
  constructor(
    message = 'Your files could not be checked for viruses. Please try again.',
  ) {
    super(message, undefined, ErrorCodes.SUBMISSION_GD_VIRUS_SCAN_FAILED)
  }
}

export class JsonParseFailedError extends ApplicationError {
  constructor(message = 'JSON parsing failed. Please try again.') {
    super(message, undefined, ErrorCodes.SUBMISSION_JSON_PARSE_FAILED)
  }
}

export class DownloadCleanFileFailedError extends ApplicationError {
  constructor(
    message = 'Your files could not be processed. Please try again.',
  ) {
    super(message, undefined, ErrorCodes.SUBMISSION_DOWNLOAD_CLEAN_FILE_FAILED)
  }
}

export class GuardDutyDownloadCleanFileFailedError extends ApplicationError {
  constructor(
    message = 'Your files could not be processed. Please try again.',
  ) {
    super(
      message,
      undefined,
      ErrorCodes.SUBMISSION_GD_DOWNLOAD_CLEAN_FILE_FAILED,
    )
  }
}

export class ParseVirusScannerLambdaPayloadError extends ApplicationError {
  constructor(
    message = 'Your files could not be checked for viruses. Please try again.',
  ) {
    super(
      message,
      undefined,
      ErrorCodes.SUBMISSION_PARSE_VIRUS_SCANNER_LAMBDA_PAYLOAD,
    )
  }
}

export class GuardDutyParseVirusScannerLambdaPayloadError extends ApplicationError {
  constructor(
    message = 'Your files could not be checked for viruses. Please try again.',
  ) {
    super(
      message,
      undefined,
      ErrorCodes.SUBMISSION_GD_PARSE_VIRUS_SCANNER_LAMBDA_PAYLOAD,
    )
  }
}

export class GuardDutyMaliciousFileDetectedError extends ApplicationError {
  constructor(filename?: string) {
    super(
      'One of your files did not pass our virus scan. Please try again.',
      filename ? { filename } : undefined,
      ErrorCodes.SUBMISSION_GD_MALICIOUS_FILE_DETECTED,
    )
  }
}

export class InvalidWorkflowTypeError extends ApplicationError {
  constructor(
    message = 'Invalid workflow type encountered. Please contact the form admin and try again later.',
  ) {
    super(message, undefined, ErrorCodes.SUBMISSION_INVALID_WORKFLOW_TYPE)
  }
}

/**
 * Error thrown when attachment upload fails
 */
export class AttachmentUploadError extends ApplicationError {
  constructor(message = 'Error while uploading encrypted attachments to S3') {
    super(message, undefined, ErrorCodes.SUBMISSION_ATTACHMENT_UPLOAD)
  }
}

export class InvalidApprovalFieldTypeError extends ApplicationError {
  constructor(
    message = 'Invalid field type for approval step selected. Please select a Yes/No field',
  ) {
    super(message, undefined, ErrorCodes.ADMIN_FORM_INVALID_APPROVAL_FIELD_TYPE)
  }
}

export class ExpectedResponseNotFoundError extends ApplicationError {
  constructor(
    message = 'This submission step requires a Yes/No field for approval. Contact the form admin who gave you this form link.',
  ) {
    super(message, undefined, ErrorCodes.SUBMISSION_EXPECTED_RESPONSE_NOT_FOUND)
  }
}

export class MrfReminderInvalidWorkflowStepError extends ApplicationError {
  constructor(
    message = 'Unable to send reminder as workflow step is invalid.',
  ) {
    super(
      message,
      undefined,
      ErrorCodes.SUBMISSION_MRF_REMINDER_INVALID_PENDING_STEP,
    )
  }
}

export class MrfReminderLimitReachedError extends ApplicationError {
  constructor(limit: number) {
    super(
      `This step has already been sent the maximum of ${limit} reminders.`,
      undefined,
      ErrorCodes.SUBMISSION_MRF_REMINDER_LIMIT_REACHED,
    )
  }
}

export class MrfReminderRecipientEmailsEmptyError extends ApplicationError {
  constructor(
    message = 'Unable to send reminder as no recipient emails found.',
  ) {
    super(
      message,
      undefined,
      ErrorCodes.SUBMISSION_MRF_REMINDER_RECIPIENT_EMAILS_EMPTY,
    )
  }
}

export class MissingSubmitterIdError extends ApplicationError {
  constructor(message = 'Failed to retrieve submitter ID. Please try again.') {
    super(message, undefined, ErrorCodes.SUBMISSION_MISSING_SUBMITTER_ID)
  }
}

export class SubmissionEncryptionVerificationError extends ApplicationError {
  constructor(
    message = 'Post-encryption decryption verification failed. Submission not saved.',
  ) {
    super(
      message,
      undefined,
      ErrorCodes.SUBMISSION_ENCRYPTION_VERIFICATION_FAILED,
    )
  }
}

export class SubmissionEncryptionMismatchError extends ApplicationError {
  constructor(
    message = 'Round-trip encryption-decryption mismatch. Submission not saved.',
  ) {
    super(message, undefined, ErrorCodes.SUBMISSION_ENCRYPTION_MISMATCH)
  }
}

export class MrfStepLinkSupersededError extends ApplicationError {
  constructor(
    message = 'This link is no longer in use. If you were asked to make changes, use the link in the latest email you received for this form.',
  ) {
    super(message, undefined, ErrorCodes.SUBMISSION_MRF_STEP_LINK_SUPERSEDED)
  }
}

/**
 * Thrown when the step the request was checked against is no longer the
 * pending step: the submission advanced, completed or was rejected meanwhile.
 */
export class MrfSubmissionStaleError extends ApplicationError {
  constructor(
    message = 'This response has already been updated. Reload to continue.',
  ) {
    super(message, undefined, ErrorCodes.SUBMISSION_MRF_STALE)
  }
}

/**
 * Thrown when an MRF submission currently has a step token to gate write permissions.
 * token but the submitted step is missing this token or the provided token does not
 * match the pending step's stored hash.
 */
export class StepTokenVerificationError extends ApplicationError {
  constructor(
    message = 'You cannot submit this form because the link is invalid. Please check the link and try again.',
  ) {
    super(message, undefined, ErrorCodes.SUBMISSION_MRF_STEP_TOKEN_INVALID)
  }
}

/**
 * Returned while the mrf-step-login-kill-switch flag blocks forms and
 * submissions that use a later-step login.
 */
export class MrfStepLoginSuspendedError extends ApplicationError {
  constructor(
    message = 'This form is temporarily unavailable. Please try again later, or contact the form admin.',
  ) {
    super(message, undefined, ErrorCodes.SUBMISSION_MRF_STEP_LOGIN_SUSPENDED)
  }
}
