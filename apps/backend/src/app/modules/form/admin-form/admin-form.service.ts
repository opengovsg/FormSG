import type { PresignedPost } from '@aws-sdk/s3-presigned-post'
import {
  CONDITIONAL_ROUTING_DUPLICATE_OPTIONS_ERROR_MESSAGE,
  CONDITIONAL_ROUTING_EMAILS_OPTIONS_MISSING_ERROR_MESSAGE,
  CONDITIONAL_ROUTING_INVALID_CSV_FORMAT_ERROR_MESSAGE,
  FORM_WHITELIST_CONTAINS_EMPTY_ROWS_ERROR_MESSAGE,
  FORM_WHITELIST_SETTING_CONTAINS_DUPLICATES_ERROR_MESSAGE,
  FORM_WHITELIST_SETTING_CONTAINS_INVALID_FORMAT_SUBMITTERID_ERROR_MESSAGE,
  MAX_SAVED_VIEWS,
  MAX_UPLOAD_FILE_SIZE,
  VALID_UPLOAD_FILE_TYPES,
  WHITELISTED_SUBMITTER_ID_DECRYPTION_FIELDS,
} from 'formsg-shared/constants'
import { MYINFO_ATTRIBUTE_MAP } from 'formsg-shared/constants/field/myinfo'
import {
  AdminDashboardFormMetaDto,
  BasicField,
  DeleteWorkflowAuthDto,
  DropdownFieldBase,
  DuplicateFormOverwriteDto,
  EndPageUpdateDto,
  FieldCreateDto,
  FieldUpdateDto,
  FormAuthType,
  FormFieldDto,
  FormLogoState,
  FormMetadata,
  FormPermission,
  FormResponseMode,
  FormSavedView,
  FormSavedViewInput,
  FormSettings,
  FormStatus,
  FormWebhook,
  FormWorkflowDto,
  FormWorkflowStep,
  FormWorkflowStepWriteDto,
  LogicDto,
  MultirespondentFormSettings,
  PaymentChannel,
  SettingsUpdateDto,
  StartPageUpdateDto,
  StorageFormSettings,
  WorkflowType,
} from 'formsg-shared/types'
import {
  EncryptedStringsMessageContent,
  EncryptedStringsMessageContentWithMyPrivateKey,
} from 'formsg-shared/utils/crypto'
import {
  canConvertSubmitterIdCollection,
  createLoginIdentityField,
  getLoginIdentityAttr,
  getLoginIdentityAttrsForAuthType,
  getLoginIdentityConfigErrors,
  isLoginIdentityField,
  isMyInfoDataField,
  LOGIN_IDENTITY_LABELS,
  LoginIdentityCandidate,
} from 'formsg-shared/utils/login-identity'
import {
  isMFinSeriesValid,
  isNricValid,
} from 'formsg-shared/utils/nric-validation'
import {
  CORPPASS_STEPS_NEED_ESRVC_ID,
  getLoginFieldPublishErrors,
  getResultingLoginErrors,
  hasLaterCorppassStepWithoutEsrvcId,
  hasLaterStepLogin,
  usesStepLoginRules,
} from 'formsg-shared/utils/step-login'
import { isUenValid } from 'formsg-shared/utils/uen-validation'
import {
  getIncompleteStepNumbers,
  mustWorkflowBeComplete,
} from 'formsg-shared/utils/workflow-step-completion'
import { assignIn, last, omit, pick } from 'lodash'
import mongoose, { ClientSession } from 'mongoose'
import { err, errAsync, ok, okAsync, Result, ResultAsync } from 'neverthrow'
import type { Except, Merge } from 'type-fest'
import validator from 'validator'

import { EditFieldActions } from '../../../../shared/constants'
import {
  FormFieldSchema,
  FormLogicSchema,
  IForm,
  IFormDocument,
  IFormSchema,
  IMultirespondentForm,
  IMultirespondentFormModel,
  IMultirespondentFormSchema,
  IPopulatedEmailForm,
  IPopulatedForm,
  IPopulatedMultirespondentForm,
  IPopulatedUser,
} from '../../../../types'
import { EditFormFieldParams, FormUpdateParams } from '../../../../types/api'
import { aws as AwsConfig } from '../../../config/config'
import { uenConfig } from '../../../config/features/uen.config'
import { createLoggerWithLabel } from '../../../config/logger'
import getAgencyModel from '../../../models/agency.server.model'
import getFormModel from '../../../models/form.server.model'
import getFormWhitelistSubmitterIdsModel from '../../../models/form_whitelist.server.model'
import { getCheckedAuthenticationConfigFilter } from '../../../models/form-authentication-config'
import { getWorkspaceModel } from '../../../models/workspace.server.model'
import {
  createPresignedPostDataPromise,
  CreatePresignedPostError,
} from '../../../utils/aws-s3'
import { dotifyObject } from '../../../utils/dotify-object'
import {
  getMongoErrorMessage,
  transformMongoError,
} from '../../../utils/handle-mongo-error'
import {
  DatabaseConflictError,
  DatabaseError,
  DatabasePayloadSizeError,
  DatabaseValidationError,
  MalformedParametersError,
  PossibleDatabaseError,
} from '../../core/core.errors'
import { MissingUserError } from '../../user/user.errors'
import * as UserService from '../../user/user.service'
import { getWebhookType, toConsumerType } from '../../webhook/webhook.service'
import { removeFormsFromAllWorkspaces } from '../../workspace/workspace.service'
import {
  ForbiddenFormError,
  FormInvalidResponseModeError,
  FormNotFoundError,
  FormOpenToResponsesError,
  FormWhitelistSettingNotFoundError,
  LogicNotFoundError,
  TransferOwnershipError,
} from '../form.errors'
import { getFormModelByResponseMode } from '../form.service'
import {
  getFormFieldById,
  getFormFieldIndexById,
  getLogicById,
  getSavedWorkflow,
  isFormEmailMode,
  isFormEncryptMode,
  isFormMultirespondent,
} from '../form.utils'

import {
  getRetainedWorkflowAuth,
  prepareAuthFieldDeletion,
} from './admin-form.auth-field-deletion'
import { PRESIGNED_POST_EXPIRY_SECS } from './admin-form.constants'
import {
  EditFieldError,
  FieldNotFoundError,
  FormChangedWhileEditingError,
  InvalidCollaboratorError,
  InvalidFileTypeError,
  SavedViewLimitError,
  SavedViewNotFoundError,
} from './admin-form.errors'
import {
  checkFormLoginWrite,
  checkWorkflowStepLoginWrite,
  FormLoginUpdate,
  STEP_LOGIN_NOT_AVAILABLE,
  StepLoginWriteError,
  toSavedWorkflowStep,
} from './admin-form.step-login'
import {
  getUpdatedFormFields,
  insertTableShortTextColumnDefaultValidationOptions,
  processDuplicateOverrideProps,
} from './admin-form.utils'

const logger = createLoggerWithLabel(module)
const FormModel = getFormModel(mongoose)
const AgencyModel = getAgencyModel(mongoose)
const WorkspaceModel = getWorkspaceModel(mongoose)
const FormWhitelistedSubmitterIdsModel =
  getFormWhitelistSubmitterIdsModel(mongoose)

type PresignedPostUrlParams = {
  fileId: string
  fileMd5Hash: string
  fileType: string
}

/**
 * Retrieves a list of forms that the user of the given userId can access in
 * their dashboard.
 * @param userId the id of the user to retrieve accessible forms for.
 * @returns ok(DashboardFormViewList)
 * @returns err(MissingUserError) if user with userId does not exist in the database
 * @returns err(DatabaseError) if error occurs whilst querying the database
 */
export const getDashboardForms = (
  userId: string,
): ResultAsync<
  AdminDashboardFormMetaDto[],
  MissingUserError | DatabaseError
> => {
  // Step 1: Verify user exists.
  return (
    UserService.findUserById(userId)
      // Step 2: Retrieve lists users are authorized to see.
      .andThen((admin) => {
        return ResultAsync.fromPromise(
          FormModel.getMetaByUserIdOrEmail(userId, admin.email),
          (error) => {
            logger.error({
              message: 'Database error when retrieving admin dashboard forms',
              meta: {
                action: 'getDashboardForms',
                userId,
              },
              error,
            })

            return new DatabaseError()
          },
        )
      })
  )
}

/**
 * Private function to generate a presigned POST URL to upload into the given
 * bucket.
 *
 * @param bucketName the name of the bucket to upload into
 * @param param.fileId key of the file
 * @param param.fileMd5Hash the MD5 hash of the file
 * @param param.fileType the file type of the file
 */
const createPresignedPostUrl = (
  bucketName: string,
  { fileId, fileMd5Hash, fileType }: PresignedPostUrlParams,
): ResultAsync<
  PresignedPost,
  InvalidFileTypeError | CreatePresignedPostError
> => {
  if (!VALID_UPLOAD_FILE_TYPES.includes(fileType)) {
    return errAsync(
      new InvalidFileTypeError(`"${fileType}" is not a supported file type`),
    )
  }

  const presignedPostUrlPromise = createPresignedPostDataPromise({
    bucketName,
    expiresSeconds: PRESIGNED_POST_EXPIRY_SECS,
    size: MAX_UPLOAD_FILE_SIZE,
    key: fileId,
    acl: 'public-read',
    fileMd5Hash,
    fileType,
  })

  return presignedPostUrlPromise.mapErr((error) => {
    logger.error({
      message: 'Error encountered when creating presigned POST URL',
      meta: {
        action: 'createPresignedPostUrl',
        fileId,
        fileMd5Hash,
        fileType,
      },
      error,
    })

    return new CreatePresignedPostError('Error occurred whilst uploading file')
  })
}

/**
 * Creates a S3 presigned POST URL for the client to upload images directly to.
 *
 * @param param.fileId key of the file
 * @param param.fileMd5Hash the MD5 hash of the file
 * @param param.fileType the file type of the file
 *
 * @returns ok(presigned post url) when creation is successful
 * @returns err(InvalidFileTypeError) when given file type is not supported
 * @returns err(CreatePresignedPostError) when errors occurs on S3 side whilst creating presigned post url.
 */
export const createPresignedPostUrlForImages = (
  uploadParams: PresignedPostUrlParams,
): ResultAsync<
  PresignedPost,
  InvalidFileTypeError | CreatePresignedPostError
> => {
  return createPresignedPostUrl(AwsConfig.imageS3Bucket, uploadParams)
}

/**
 * Creates a S3 presigned POST URL for the client to upload logos directly to.
 *
 * @param param.fileId key of the file
 * @param param.fileMd5Hash the MD5 hash of the file
 * @param param.fileType the file type of the file
 *
 * @returns ok(presigned post url) when creation is successful
 * @returns err(InvalidFileTypeError) when given file type is not supported
 * @returns err(CreatePresignedPostError) when errors occurs on S3 side whilst creating presigned post url.
 */
export const createPresignedPostUrlForLogos = (
  uploadParams: PresignedPostUrlParams,
): ResultAsync<
  PresignedPost,
  InvalidFileTypeError | CreatePresignedPostError
> => {
  return createPresignedPostUrl(AwsConfig.logoS3Bucket, uploadParams)
}

/**
 * Extracts IDs of MyInfo fields
 * @param formFields
 * @returns List of IDs of MyInfo fields
 */
export const extractMyInfoFieldIds = (
  formFields: FormFieldSchema[] | undefined,
): string[] => {
  return formFields
    ? formFields
        .filter((field) => field.myInfo?.attr)
        .map((field) => field._id.toString())
    : []
}

/**
 * Archives given form.
 * @param form the form to archive
 * @returns ok(IFormSchema) if successful
 * @returns err(DatabaseError) if any database errors occur
 */
export const archiveForm = (
  form: IPopulatedForm,
): ResultAsync<
  IFormSchema,
  | DatabaseError
  | DatabaseValidationError
  | DatabaseConflictError
  | DatabasePayloadSizeError
> => {
  return ResultAsync.fromPromise(form.archive(), (error) => {
    logger.error({
      message: 'Database error encountered when archiving form',
      meta: {
        action: 'archiveForm',
        form,
      },
      error,
    })

    return transformMongoError(error)
    // On success, return form
  }).map((form) => form)
}

/**
 * Clears the pending-archive state of a form.
 * @param form the form to restore
 * @returns ok(IFormSchema) if successful
 * @returns err(DatabaseError) if any database errors occur
 */
export const restoreArchivePendingForm = (
  form: IPopulatedForm,
): ResultAsync<
  IFormSchema,
  | DatabaseError
  | DatabaseValidationError
  | DatabaseConflictError
  | DatabasePayloadSizeError
> => {
  return ResultAsync.fromPromise(form.clearArchive(), (error) => {
    logger.error({
      message: 'Database error encountered when restoring archived form',
      meta: {
        action: 'restoreArchivePendingForm',
        formId: form._id,
      },
      error,
    })

    return transformMongoError(error)
  })
}

/**
 * Transfer form ownership from current owner to the new email.
 * @param currentForm the form to transfer ownership for
 * @param newOwnerEmail the email of the new owner to transfer to
 *
 * @return ok(updated form) if transfer is successful
 * @return err(MissingUserError) if the current form admin cannot be found
 * @return err(TransferOwnershipError) if new owner cannot be found in the database or new owner email is same as current owner
 * @return err(DatabaseError) if any database errors like missing admin of current owner occurs
 */
export const transferFormOwnership = (
  currentForm: IPopulatedForm,
  newOwnerEmail: string,
): ResultAsync<IPopulatedForm, TransferOwnershipError | DatabaseError> => {
  const logMeta = {
    action: 'transferFormOwnership',
    newOwnerEmail,
  }

  return (
    // Step 1: Retrieve current owner of form to transfer.
    UserService.findUserById(String(currentForm.admin._id))
      .andThen((currentOwner) => {
        // No need to transfer form ownership if new and current owners are
        // the same.
        if (
          newOwnerEmail.trim().toLowerCase() ===
          currentOwner.email.trim().toLowerCase()
        ) {
          return errAsync(
            new TransferOwnershipError(
              'You are already the owner of this form',
            ),
          )
        }
        return okAsync(currentOwner)
      })
      .andThen((currentOwner) =>
        // Step 2: Retrieve user document for new owner.
        UserService.findUserByEmail(newOwnerEmail)
          .mapErr((error) => {
            logger.error({
              message:
                'Error occurred whilst finding new owner email to transfer ownership to',
              meta: logMeta,
              error,
            })

            // Override MissingUserError with more specific message if new owner
            // cannot be found.
            if (error instanceof MissingUserError) {
              return new TransferOwnershipError(
                `${newOwnerEmail} must have logged in once before being added as Owner`,
              )
            }
            return error
          })
          // Step 3: Perform form ownership transfer.
          .andThen((newOwner) =>
            ResultAsync.fromPromise(
              currentForm.transferOwner<IPopulatedForm>(currentOwner, newOwner),
              (error) => {
                logger.error({
                  message: 'Error occurred whilst transferring form ownership',
                  meta: logMeta,
                  error,
                })

                return new DatabaseError(getMongoErrorMessage(error))
              },
            ),
          ),
      )
      // Step 4: Populate updated form.
      .andThen((updatedForm) =>
        ResultAsync.fromPromise(
          updatedForm.populate({ path: 'admin', populate: { path: 'agency' } }),
          (error) => {
            logger.error({
              message: 'Error occurred whilst populating form with admin',
              meta: logMeta,
              error,
            })

            return new DatabaseError(getMongoErrorMessage(error))
          },
        ),
      )
  )
}

/**
 * Transfer all forms belonging to the current owner to a new email.
 * @param currentOwnerEmail the email of the current owner
 * @param newOwnerEmail the email of the new owner to transfer to
 *
 * @return ok(true) if transfer is successful, or if new owner cannot be found in the database
 * @return err(TransferOwnershipError) if new owner email is same as current owner
 * @return err(DatabaseError) if any database errors like missing admin of current owner occurs
 */
export const transferAllFormsOwnership = (
  currentOwner: IPopulatedUser,
  newOwnerEmail: string,
): ResultAsync<boolean, TransferOwnershipError | DatabaseError> => {
  const logMeta = {
    action: 'transferAllFormsOwnership',
    currentOwner,
    newOwnerEmail,
  }

  if (newOwnerEmail.toLowerCase() === currentOwner.email.toLowerCase()) {
    return errAsync(
      new TransferOwnershipError('You are already the owner of this form'),
    )
  }

  return (
    // Step 1: Retrieve user document for new owner.
    UserService.findUserByEmail(newOwnerEmail)
      .mapErr((error) => {
        if (error instanceof MissingUserError) {
          logger.info({
            message: 'New owner email to transfer ownership to has no account',
            meta: logMeta,
          })
        } else {
          logger.error({
            message:
              'Error occurred whilst finding new owner email to transfer ownership to',
            meta: logMeta,
            error,
          })
        }
        return error
      })
      // Step 2: Perform form ownership transfer.
      .andThen((newOwner) =>
        ResultAsync.fromPromise(
          FormModel.removeNewOwnerFromPermissionListForAllCurrentOwnerForms(
            currentOwner,
            newOwner,
          ).then(() => newOwner),
          (error) => {
            logger.error({
              message:
                'Error occurred whilst removing new owner from permission list for current owner forms',
              meta: logMeta,
              error,
            })

            return new DatabaseError(getMongoErrorMessage(error))
          },
        ),
      )
      .andThen((newOwner) =>
        ResultAsync.fromPromise(
          FormModel.transferAllFormsToNewOwner(currentOwner, newOwner).then(
            () => newOwner,
          ),
          (error) => {
            logger.error({
              message: 'Error occurred whilst transferring form ownership',
              meta: logMeta,
              error,
            })

            return new DatabaseError(getMongoErrorMessage(error))
          },
        ),
      )
      // Step 3: On success, return true
      .map(() => true)
      .orElse((error) =>
        error instanceof MissingUserError ? okAsync(true) : errAsync(error),
      )
  )
}

const getHybridStepFieldError = (
  step: FormWorkflowStep | FormWorkflowStepWriteDto,
  formFields: FormFieldSchema[] = [],
): MalformedParametersError | undefined => {
  if (step.workflow_type !== WorkflowType.Hybrid) return
  const isFieldOfType = (fieldType: BasicField) => (id: string) =>
    formFields.some(
      (field) =>
        field.fieldType === fieldType && String(field._id) === String(id),
    )
  if (!step.email_fields.every(isFieldOfType(BasicField.Email))) {
    return new MalformedParametersError(
      'Respondent field must be a valid email field',
    )
  }
  if (!step.dropdown_fields.every(isFieldOfType(BasicField.Dropdown))) {
    return new MalformedParametersError(
      'Routing field must be a valid dropdown field',
    )
  }
}

type MultirespondentFormToCreate = Merge<
  IMultirespondentForm,
  { admin: string }
>

/**
 * Creates a form with the given form params
 * @param formParams parameters for the form to be created.
 *
 * @returns ok(created form) on success
 * @returns err(Database*Error) on database errors
 */
/**
 * Drops any login a request put on workflow steps. The create-form body
 * accepts unknown keys, so without this a raw request could save a later-step
 * login without the checks the workflow step routes run. Step logins are
 * only added through those routes.
 */
const omitWorkflowStepAuth = <T extends object>(params: T): T => {
  const { workflow } = params as { workflow?: unknown }
  if (!Array.isArray(workflow)) return params
  return {
    ...params,
    workflow: workflow.map((step: unknown) =>
      step && typeof step === 'object' ? omit(step, 'auth') : step,
    ),
  }
}

export const createForm = (
  // Creation decides these, not the caller.
  formParams: Omit<
    Merge<IForm, { admin: string }>,
    'isSaveDraftEnabled' | 'isEmailJsonDisabled'
  >,
  workspaceId?: string,
  startWithEmailJsonOff = false,
): ResultAsync<
  IFormDocument,
  | DatabaseError
  | DatabaseValidationError
  | DatabaseConflictError
  | DatabasePayloadSizeError
> => {
  const logMeta = {
    action: 'createForm',
    formParams,
  }

  if (formParams.responseMode === FormResponseMode.Multirespondent) {
    const workflow = (formParams as MultirespondentFormToCreate).workflow ?? []

    const emailFieldIds = formParams.form_fields
      ?.filter((field) => field.fieldType === BasicField.Email)
      .map((field) => field._id.toString())
    const isRespondentFieldEmail = workflow?.every((step) => {
      return (
        step.workflow_type !== WorkflowType.Dynamic ||
        (step.field && emailFieldIds?.includes(step.field))
      )
    })
    if (!isRespondentFieldEmail) {
      return errAsync(
        new MalformedParametersError(
          'All respondent fields in workflow must be email fields',
        ),
      )
    }
    for (const step of workflow) {
      const hybridStepFieldError = getHybridStepFieldError(
        step,
        formParams.form_fields,
      )
      if (hybridStepFieldError) return errAsync(hybridStepFieldError)
    }

    const isFirstStepApproval = workflow[0] && workflow[0].approval_field
    if (isFirstStepApproval) {
      return errAsync(
        new MalformedParametersError(
          'First step of workflow cannot be an approval step',
        ),
      )
    }

    const yesNoFieldIds = formParams.form_fields
      ?.filter((field) => field.fieldType === BasicField.YesNo)
      .map((field) => field._id.toString())
    const isApprovalFieldYesNo = workflow.every((step) => {
      return (
        !step.approval_field || yesNoFieldIds?.includes(step.approval_field)
      )
    })
    if (!isApprovalFieldYesNo) {
      return errAsync(
        new MalformedParametersError(
          'All approval fields must be yes/no fields',
        ),
      )
    }

    const selectedApprovalFields = workflow
      .map((step) => step.approval_field)
      .filter(Boolean)
    const isApprovalFieldUnique =
      new Set(selectedApprovalFields).size === selectedApprovalFields.length
    if (!isApprovalFieldUnique) {
      return errAsync(
        new MalformedParametersError(
          'Each yes/no field cannot be used in more than one approval step',
        ),
      )
    }

    const isApprovalFieldInEditFields = workflow.every(
      (step) =>
        !step.approval_field ||
        (step.edit && step.edit.includes(step.approval_field)),
    )
    if (!isApprovalFieldInEditFields) {
      return errAsync(
        new MalformedParametersError(
          'Approval fields must be included in edit fields.',
        ),
      )
    }
  }

  // Copied forms skip createForm and keep their source's settings.
  const newFormParams = {
    ...omitWorkflowStepAuth(formParams),
    isSaveDraftEnabled: true,
    ...(startWithEmailJsonOff && { isEmailJsonDisabled: true }),
  }

  if (workspaceId)
    return ResultAsync.fromPromise(
      createFormInWorkspaceTransaction(newFormParams, workspaceId),
      (error) => {
        logger.error({
          message:
            'Database error encountered when creating form and moving it to workspace',
          meta: {
            ...logMeta,
            workspaceId,
          },
          error,
        })

        return transformMongoError(error)
      },
    )
  return ResultAsync.fromPromise(
    FormModel.create(newFormParams) as Promise<IFormDocument>,
    (error) => {
      logger.error({
        message: 'Database error encountered when creating form',
        meta: {
          ...logMeta,
        },
        error,
      })

      return transformMongoError(error)
    },
  )
}

// Helper method to create form and move it into a specified workspace,
// error handling will be done in parent createForm method.
// Exported for testing
export const createFormInWorkspaceTransaction = async (
  formParams: Merge<IForm, { admin: string }>,
  workspaceId: string,
): Promise<IFormDocument> => {
  let form: IFormDocument
  const session = await mongoose.startSession()
  return session
    .withTransaction(async () => {
      form = await processCreateFormInWorkspace(
        formParams,
        workspaceId,
        session,
      )
    })
    .then(() => form)
    .finally(() => session.endSession)
}

export const processCreateFormInWorkspace = async (
  formParams: Merge<IForm, { admin: string }>,
  workspaceId: string,
  session?: ClientSession,
): Promise<IFormDocument> => {
  // in order to take Mongoose.SaveOptions as a parameter with session
  // we have to use the create type with array docs input
  // https://mongoosejs.com/docs/5.x/docs/transactions.html
  // hence we have to hard access the first element of the array
  const form = (
    await FormModel.create([formParams], {
      session,
    })
  )[0] as IFormDocument
  await WorkspaceModel.addFormIdsToWorkspace({
    workspaceId,
    formIds: [form._id],
    session,
  })
  return form
}

type DuplicateFormOpts = {
  // The ID of the workspace to duplicate the form into.
  workspaceId?: string
  // If defined, overrides the emails of MRF workflows and dropdown fields with the given overrideEmails
  overrideEmails?: string[]
  // If duplicated from a use-template
  isFromTemplate?: boolean
  formOrigins?: FormMetadata['formOrigins']
}

export const LATER_STEP_LOGIN_DUPLICATE_MODE_ERROR =
  'This form uses login on later workflow steps, so it can only be duplicated as a multi-respondent form.'

/**
 * Duplicates given formId and replace owner with newAdminId.
 * @param originalForm the form to be duplicated
 * @param newAdminId the id of the admin of the duplicated form
 * @param overrideParams params to override in the duplicated form; e.g. the new emails or public key of the form.
 * @param opts - Optional configuration for duplication.
 * @returns the newly created duplicated form
 */
export const duplicateForm = (
  originalForm: IFormDocument,
  newAdminId: string,
  overrideParams: DuplicateFormOverwriteDto,
  opts?: DuplicateFormOpts,
): ResultAsync<
  IFormDocument,
  FormNotFoundError | DatabaseError | MalformedParametersError
> => {
  const overrideProps = processDuplicateOverrideProps(
    overrideParams,
    newAdminId,
  )
  // Without a workflow, Step 1's login would have to fill the fields later steps fill in.
  if (
    isFormMultirespondent(originalForm) &&
    overrideProps.responseMode !== FormResponseMode.Multirespondent &&
    hasLaterStepLogin(originalForm.workflow) &&
    getResultingLoginErrors({
      authType: originalForm.authType,
      responseMode: overrideProps.responseMode,
      isSubmitterIdCollectionEnabled:
        originalForm.isSubmitterIdCollectionEnabled,
      form_fields: originalForm.form_fields,
      workflow: [],
    }).length > 0
  ) {
    return errAsync(
      new MalformedParametersError(LATER_STEP_LOGIN_DUPLICATE_MODE_ERROR),
    )
  }
  const { workspaceId, overrideEmails, isFromTemplate, formOrigins } =
    opts ?? {}

  // Set startPage.logo to default irregardless.
  overrideProps.startPage = {
    ...originalForm.startPage,
    logo: { state: FormLogoState.Default },
  }
  // Prevent buttonLink from being copied over if buttonLink is the default
  // form hash.
  if (originalForm.endPage?.buttonLink === `#!/${originalForm._id}`) {
    overrideProps.endPage = omit(originalForm.endPage, 'buttonLink')
  }

  const duplicateParams = originalForm.getDuplicateParams(overrideProps)

  if (duplicateParams.responseMode !== FormResponseMode.Multirespondent) {
    duplicateParams.form_fields?.forEach((field) => {
      if (field.fieldType === BasicField.Attachment) {
        field.allowMultiple = false
      }
    })
  }

  if (overrideEmails) {
    duplicateParams.workflow?.forEach((step) => {
      if (
        step.workflow_type === WorkflowType.Static ||
        step.workflow_type === WorkflowType.Hybrid
      ) {
        step.emails = overrideEmails
      }
    })

    // remove conditional routing mapping from dropdown fields
    duplicateParams.form_fields?.forEach((field) => {
      if (field.fieldType === BasicField.Dropdown) {
        field.optionsToRecipientsMap = Object.keys(
          field.optionsToRecipientsMap ?? {},
        ).reduce(
          (acc, curr) => {
            acc[curr] = overrideEmails
            return acc
          },
          {} as Record<string, string[]>,
        )
      }
    })
  }

  const metadata: FormMetadata = {
    // if created from template, track original form id in metadata
    ...(isFromTemplate && { template_form_id: originalForm._id }),
    ...(formOrigins && { formOrigins }),
  }
  if (Object.keys(metadata).length > 0) {
    duplicateParams.metadata = metadata
  }

  if (workspaceId)
    return ResultAsync.fromPromise(
      createFormInWorkspaceTransaction(duplicateParams, workspaceId),
      (error) => {
        logger.error({
          message: 'Error encountered while duplicating form into a workspace',
          meta: {
            action: 'duplicateForm',
            duplicateParams,
            newAdminId,
            workspaceId,
          },
          error,
        })

        return new DatabaseError(getMongoErrorMessage(error))
      },
    )

  return ResultAsync.fromPromise(
    FormModel.create(duplicateParams) as Promise<IFormDocument>,
    (error) => {
      logger.error({
        message: 'Error encountered while duplicating form',
        meta: {
          action: 'duplicateForm',
          duplicateParams,
          newAdminId,
        },
        error,
      })

      return new DatabaseError(getMongoErrorMessage(error))
    },
  )
}

/**
 * Validates the mapping between dropdown/radio field options and recipient emails
 * @param optionsToRecipientsMap Object mapping field options to arrays of recipient emails
 * @param selectedConditionalFieldOptions Array of valid options for the selected field
 * @returns Ok if validation passes, Error with appropriate message if validation fails
 *
 * Performs the following validations:
 * - No duplicate options in the mapping
 * - All options have at least one recipient email
 * - Options cannot be empty strings
 * - All recipient emails are valid email addresses
 */

const validateOptionsToRecipientsMap = (
  optionsToRecipientsMap: Record<string, string[]>,
): Result<undefined, MalformedParametersError> => {
  // Mapping is being removed
  if (
    !optionsToRecipientsMap ||
    Object.entries(optionsToRecipientsMap).length === 0
  ) {
    return ok(undefined)
  }

  // Check for duplicate options
  const options = Object.keys(optionsToRecipientsMap)
  if (new Set(options).size !== options.length) {
    return err(
      new MalformedParametersError(
        CONDITIONAL_ROUTING_DUPLICATE_OPTIONS_ERROR_MESSAGE,
      ),
    )
  }
  // Check if there are missing options or emails
  for (const [option, recipients] of Object.entries(optionsToRecipientsMap)) {
    if (!option || !Array.isArray(recipients) || recipients.length <= 0) {
      return err(
        new MalformedParametersError(
          CONDITIONAL_ROUTING_EMAILS_OPTIONS_MISSING_ERROR_MESSAGE,
        ),
      )
    }

    // Check if all recipients are valid emails
    if (
      recipients.some((recipientEmail) => !validator.isEmail(recipientEmail))
    ) {
      return err(
        new MalformedParametersError(
          CONDITIONAL_ROUTING_INVALID_CSV_FORMAT_ERROR_MESSAGE,
        ),
      )
    }
  }

  return ok(undefined)
}

export const updateOptionsToRecipientsMap = (
  form: IPopulatedForm,
  fieldId: string,
  optionsToRecipientsMap: Record<string, string[]>,
  fieldOptions: string[],
): ResultAsync<
  FormFieldSchema,
  PossibleDatabaseError | FieldNotFoundError | MalformedParametersError
> => {
  const formFieldToUpdate = getFormFieldById(form.form_fields, fieldId)

  if (!formFieldToUpdate) {
    return errAsync(new FieldNotFoundError())
  }

  if (formFieldToUpdate.fieldType !== BasicField.Dropdown) {
    return errAsync(
      new EditFieldError(
        'Field is not a dropdown field, only dropdown fields contain options to recipients map',
      ),
    )
  }

  const validationResult = validateOptionsToRecipientsMap(
    optionsToRecipientsMap,
  )

  if (validationResult.isErr()) {
    logger.error({
      message: 'Options to recipients map is invalid',
      meta: {
        action: 'updateOptionsToRecipientsMap',
        formId: form._id,
        fieldId,
      },
      error: validationResult.error,
    })
    return errAsync(validationResult.error)
  }

  const updatedFormField = {
    ...formFieldToUpdate.toObject(),
    optionsToRecipientsMap,
    fieldOptions,
  }

  return ResultAsync.fromPromise(
    form.updateFormFieldById(
      fieldId,
      updatedFormField as FormFieldDto<DropdownFieldBase>,
    ),
    (error) => {
      logger.error({
        message: 'Error encountered while updating options to recipients map',
        meta: {
          action: 'updateOptionsToRecipientsMap',
          formId: form._id,
          fieldId,
        },
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FieldNotFoundError())
    }

    const updatedFormField = getFormFieldById(updatedForm.form_fields, fieldId)
    return updatedFormField
      ? okAsync(updatedFormField)
      : errAsync(new FieldNotFoundError())
  })
}

/**
 * The question that fields filled from MyInfo or the login always show:
 * the login identity label, or the stored MyInfo name.
 */
const getStandardTitle = (
  field: Pick<FieldCreateDto, 'title' | 'myInfo'> & LoginIdentityCandidate,
): string => {
  const identityAttr = getLoginIdentityAttr(field)
  if (identityAttr) return LOGIN_IDENTITY_LABELS[identityAttr]
  const myInfoTitle = field.myInfo?.attr
    ? MYINFO_ATTRIBUTE_MAP[field.myInfo.attr]?.value
    : undefined
  return myInfoTitle ?? field.title
}

/**
 * Updates the targeted form field with the new field provided
 * @param form the form the field to update belongs to
 * @param fieldId the id of the field to update
 * @param newField the new field to replace with
 * @returns ok(updatedField)
 * @returns err(FieldNotFoundError) if fieldId does not correspond to any field in the form
 * @returns err(PossibleDatabaseError) when database errors arise
 */
export const updateFormField = (
  form: IPopulatedForm,
  fieldId: string,
  newField: FieldUpdateDto,
): ResultAsync<
  FormFieldSchema,
  PossibleDatabaseError | FieldNotFoundError | MalformedParametersError
> => {
  // Updates merge into the stored field, so compare the merged sources.
  const existingField = getFormFieldById(form.form_fields, fieldId)
  if (
    existingField &&
    getLoginIdentityAttr(existingField) !==
      getLoginIdentityAttr({
        fieldType: newField.fieldType,
        myInfo: 'myInfo' in newField ? newField.myInfo : existingField.myInfo,
        corppass:
          'corppass' in newField
            ? newField.corppass
            : (existingField as LoginIdentityCandidate).corppass,
      })
  ) {
    return errAsync(
      new MalformedParametersError(
        "A field's login identity can't be changed. Delete the field and add it again.",
      ),
    )
  }
  const _newField = insertTableShortTextColumnDefaultValidationOptions(newField)
  // Login identity fields keep their standard question.
  if (existingField && isLoginIdentityField(existingField)) {
    _newField.title = getStandardTitle(existingField)
  }

  return ResultAsync.fromPromise(
    form.updateFormFieldById(fieldId, _newField),
    (error) => {
      logger.error({
        message: 'Error encountered while updating form field',
        meta: {
          action: 'updateFormField',
          formId: form._id,
          fieldId,
          newField,
        },
        error,
      })

      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FieldNotFoundError())
    }
    const updatedFormField = getFormFieldById(updatedForm.form_fields, fieldId)
    return updatedFormField
      ? okAsync(updatedFormField)
      : errAsync(new FieldNotFoundError())
  })
}

/**
 * Duplicates the form field of the corresponding fieldId
 * @param form the original form to duplicate form field for
 * @param fieldId fieldId of the the form field to duplicate
 *
 * @returns ok(duplicated field)
 * @returns err(PossibleDatabaseError) when database errors arise
 */
export const duplicateFormField = (
  form: IPopulatedForm,
  fieldId: string,
): ResultAsync<
  FormFieldSchema,
  PossibleDatabaseError | FormNotFoundError | FieldNotFoundError
> => {
  const fieldIndex = getFormFieldIndexById(form.form_fields, fieldId)
  // if fieldIndex does not exist, append to end of form fields
  const insertionIndex =
    fieldIndex === null ? form.form_fields.length : fieldIndex + 1
  return ResultAsync.fromPromise(
    form.duplicateFormFieldByIdAndIndex(fieldId, insertionIndex),
    (error) => {
      logger.error({
        message: 'Error encountered while duplicating form field',
        meta: {
          action: 'duplicateFormField',
          formId: form._id,
          fieldId,
          fieldIndex,
          insertionIndex,
        },
        error,
      })

      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      // Success means field is in initial form object but query still returned null.
      // Return best guess error that form is now not found in the DB.
      // Otherwise, err(FieldNotFoundError) will be returned by the function.
      return getFormField(form, fieldId).asyncAndThen(() =>
        errAsync(new FormNotFoundError()),
      )
    }
    const updatedField = updatedForm.form_fields[insertionIndex]
    return updatedField
      ? okAsync(updatedField)
      : errAsync(new FieldNotFoundError())
  })
}

/**
 * Inserts a new form field into given form's fields with the field provided
 * @param form the form to insert the new field into
 * @param newField the new field to insert
 * @param to optional index to insert the new field at
 * @returns ok(created form field)
 * @returns err(PossibleDatabaseError) when database errors arise
 */
export const createFormField = (
  form: IPopulatedForm,
  newField: FieldCreateDto,
  to?: number,
): ResultAsync<
  FormFieldSchema,
  PossibleDatabaseError | FormNotFoundError | FieldNotFoundError
> => {
  newField.title = getStandardTitle(newField)

  return ResultAsync.fromPromise(
    form.insertFormField(newField, to),
    (error) => {
      logger.error({
        message: 'Error encountered while inserting new form field',
        meta: {
          action: 'createFormField',
          formId: form._id,
          newField,
        },
        error,
      })

      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FormNotFoundError())
    }
    let indexToRetrieve = updatedForm.form_fields.length - 1
    // Must use undefined check since number can be 0; i.e. falsey.
    if (to !== undefined) {
      // Bound indexToRetrieve to 0 and length - 1.
      indexToRetrieve = Math.min(Math.max(to, 0), indexToRetrieve)
    }
    const updatedField = updatedForm.form_fields[indexToRetrieve]
    return updatedField
      ? okAsync(updatedField)
      : errAsync(new FieldNotFoundError())
  })
}

/**
 * Inserts new form fields into given form's fields.
 * @param form the form to insert the new field into
 * @param newFields the new fields to insert
 * @param to optional index to insert the new field at
 * @returns ok(array of created form fields)
 * @returns err(PossibleDatabaseError) when database errors arise
 */
export const createFormFields = ({
  form,
  newFields,
  to,
}: {
  form: IPopulatedForm
  newFields: FieldCreateDto[]
  to?: number
}): ResultAsync<
  FormFieldSchema[],
  PossibleDatabaseError | FormNotFoundError | FieldNotFoundError
> => {
  const fieldsToSave = newFields.map((newField) => ({
    ...newField,
    title: getStandardTitle(newField),
  }))

  return ResultAsync.fromPromise(
    form.insertFormFields(fieldsToSave, to),
    (error) => {
      logger.error({
        message: 'Error encountered while inserting new form fields',
        meta: {
          action: 'createFormFields',
          formId: form._id,
          newFields,
        },
        error,
      })

      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FormNotFoundError())
    }
    // if to does not exist, end of prev form fields
    let startIndex = updatedForm.form_fields.length - newFields.length
    // Must use undefined check since number can be 0; i.e. falsey.
    if (to !== undefined) {
      startIndex = to
    }
    const endIndex = newFields.length + startIndex
    const updatedFields = updatedForm.form_fields.slice(startIndex, endIndex)
    return updatedFields
      ? okAsync(updatedFields)
      : errAsync(new FieldNotFoundError())
  })
}

/**
 * Reorders field with given fieldId to the given newPosition
 * @param form the form to reorder the field from
 * @param fieldId the id of the field to reorder
 * @param newPosition the new position of the field
 * @returns ok(reordered field)
 * @returns err(FieldNotFoundError) if field id is invalid
 * @returns err(PossibleDatabaseError) if any database errors occur
 */
export const reorderFormField = (
  form: IPopulatedForm,
  fieldId: string,
  newPosition: number,
): ResultAsync<
  FormFieldSchema[],
  PossibleDatabaseError | FieldNotFoundError
> => {
  return ResultAsync.fromPromise(
    form.reorderFormFieldById(fieldId, newPosition),
    (error) => {
      logger.error({
        message: 'Error encountered while reordering form field',
        meta: {
          action: 'reorderFormField',
          formId: form._id,
          fieldId,
          newPosition,
        },
        error,
      })

      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FieldNotFoundError())
    }

    return okAsync(updatedForm.form_fields)
  })
}

/**
 * Updates form fields of given form depending on the given editFormFieldParams
 * @param originalForm the original form to update form fields for
 * @param editFormFieldParams the parameters stating the type of updates and the position metadata if update type is edit
 *
 * @returns ok(updated form) if form fields update successfully
 * @returns err(EditFieldError) if invalid updates are being performed to form fields
 * @returns err(set of DatabaseError) if any database errors occurs
 */
export const editFormFields = (
  originalForm: IPopulatedForm,
  editFormFieldParams: EditFormFieldParams,
): ResultAsync<
  IPopulatedForm,
  EditFieldError | ReturnType<typeof transformMongoError>
> => {
  // TODO(#1210): Remove this function when no longer being called.
  if (
    [EditFieldActions.Create, EditFieldActions.Update].includes(
      editFormFieldParams.action.name,
    )
  ) {
    logger.info({
      message: 'deprecated editFormFields functions are still being used',
      meta: {
        action: 'editFormFields',
        fieldAction: editFormFieldParams.action.name,
        field: editFormFieldParams.field,
      },
    })
  }

  // TODO(#815): Split out this function into their own separate service functions depending on the update type.
  return getUpdatedFormFields(
    originalForm.form_fields,
    editFormFieldParams,
  ).asyncAndThen((newFormFields) => {
    // Update form fields of original form.
    originalForm.form_fields = newFormFields
    return ResultAsync.fromPromise(originalForm.save(), (error) => {
      logger.error({
        message: 'Error encountered while editing form fields',
        meta: {
          action: 'editFormFields',
          originalForm,
          editFormFieldParams,
        },
        error,
      })

      return transformMongoError(error)
    })
  })
}

/**
 * Updates form schema of given form depending on the given formUpdateParams
 * @param originalForm the original form to update form fields for
 * @param formUpdateParams the parameters to update the original form with
 *
 * @returns ok(updated form) if form fields update successfully
 * @returns err(set of DatabaseError) if any database errors occurs
 */
export const updateForm = (
  originalForm: IPopulatedForm,
  formUpdateParams: Except<FormUpdateParams, 'editFormField'>,
): ResultAsync<IPopulatedForm, ReturnType<typeof transformMongoError>> => {
  // TODO(#815): Split out this function into their own separate service functions depending on the form parameter to update.
  // Scrub formUpdateParams to remove private details, if any.
  const scrubbedFormParams = omit(formUpdateParams, [
    'admin',
    '__v',
    '_id',
    'id',
    'created',
    'lastModified',
  ])

  // Updating some part of form, override original form with new updated form.
  assignIn(originalForm, scrubbedFormParams)

  return ResultAsync.fromPromise(originalForm.save(), (error) => {
    logger.error({
      message: 'Error encountered while updating form',
      meta: {
        action: 'updateForm',
        originalForm,
        formUpdateParams,
      },
      error,
    })

    return transformMongoError(error)
  })
}

/**
 * Updates the collaborators of a given form
 * @param form the form to update collaborators fo
 * @param updatedCollaborators the new list of collaborators
 *
 * @returns ok(collaborators) if form updates successfully
 * @returns err(PossibleDatabaseError) if any database errors occurs
 * @returns err(InvalidCollaboratorError) if a newly-added collaborator email is not whitelisted
 */
export const updateFormCollaborators = (
  form: IPopulatedForm,
  updatedCollaborators: FormPermission[],
): ResultAsync<
  FormPermission[],
  PossibleDatabaseError | InvalidCollaboratorError
> => {
  const logMeta = {
    action: 'updateFormCollaborators',
    formId: form._id,
  }

  // Get the updated (added or modified) collaborator emails (i.e. they are not
  // in the original collaborator list).
  const updatedCollaboratorEmails = updatedCollaborators
    .filter(
      (c1) =>
        !form.permissionList.some(
          (c2) => c1.email === c2.email && c1.write === c2.write,
        ),
    )
    .map((collaborator) => collaborator.email)

  // find removed collaborators (i.e. collaborators in the original list)
  // but has been removed in the updated list
  const removedCollaboratorEmails = form.permissionList.filter((collaborator) =>
    updatedCollaborators.every(
      (newCollaborator) => collaborator.email !== newCollaborator.email,
    ),
  )

  return (
    ResultAsync.fromPromise(
      // Check that all updated collaborator domains exist in the Agency collection.
      Promise.all(
        updatedCollaboratorEmails.map(async (email) => {
          const emailDomain = email.split('@').pop()
          const result = await AgencyModel.findOne({ emailDomain })
          return !!result
        }),
      ),
      (error) => {
        logger.error({
          message: 'Error encountered while validating new form collaborators',
          meta: logMeta,
          error,
        })
        return transformMongoError(error)
      },
    )
      .andThen((doNewCollaboratorsExist) => {
        const falseIdx = doNewCollaboratorsExist.findIndex((exists) => !exists)
        return falseIdx < 0
          ? okAsync(undefined)
          : errAsync(
              new InvalidCollaboratorError(updatedCollaboratorEmails[falseIdx]),
            )
      })
      // after checking that collaborator exists
      // remove forms from workspaces for collaborators that were removed
      .andThen(() => {
        return ResultAsync.fromPromise(
          Promise.all(
            removedCollaboratorEmails.map(async (collaborator) => {
              await UserService.findUserByEmail(collaborator.email).map(
                async (user) =>
                  await removeFormsFromAllWorkspaces({
                    formIds: [form._id],
                    userId: user._id,
                  }),
              )
            }),
          ),
          (error) => {
            logger.error({
              message: 'Error encountered while removing forms from workspaces',
              meta: logMeta,
              error,
            })
            return transformMongoError(error)
          },
        )
      })
      .andThen(() =>
        ResultAsync.fromPromise(
          form.updateFormCollaborators(updatedCollaborators),
          (error) => {
            logger.error({
              message: 'Error encountered while updating form collaborators',
              meta: logMeta,
              error,
            })
            return transformMongoError(error)
          },
        ),
      )
      .andThen(({ permissionList }) => okAsync(permissionList))
  )
}

export const checkIsWhitelistSettingValid = (
  whitelistedSubmitterIds: string[] | null,
): { isValid: boolean; invalidReason?: string } => {
  if (!whitelistedSubmitterIds || whitelistedSubmitterIds.length <= 0) {
    return {
      isValid: true,
    }
  }

  // check for empty rows/entries
  const emptyRowIndex = whitelistedSubmitterIds.findIndex(
    (entry: string) => entry === '',
  )
  if (emptyRowIndex !== -1) {
    return {
      isValid: false,
      invalidReason: FORM_WHITELIST_CONTAINS_EMPTY_ROWS_ERROR_MESSAGE,
    }
  }

  // check for invalid NRIC/FIN/UEN format
  const invalidEntries = whitelistedSubmitterIds.filter((entry: string) => {
    return !(
      isNricValid(entry) ||
      isMFinSeriesValid(entry) ||
      isUenValid(entry, uenConfig.hiddenEntityTypes)
    )
  })
  // check for invalid entries
  if (invalidEntries.length > 0) {
    return {
      isValid: false,
      invalidReason:
        FORM_WHITELIST_SETTING_CONTAINS_INVALID_FORMAT_SUBMITTERID_ERROR_MESSAGE(
          invalidEntries[0],
        ),
    }
  }

  // check for duplicates
  if (
    new Set(whitelistedSubmitterIds).size !== whitelistedSubmitterIds.length
  ) {
    return {
      isValid: false,
      invalidReason: FORM_WHITELIST_SETTING_CONTAINS_DUPLICATES_ERROR_MESSAGE,
    }
  }

  return {
    isValid: true,
  }
}

/**
 * Fetches the whitelist setting document without myPrivateKey for the client to use for decryption.
 */
export const getFormWhitelistSetting = (
  form: IPopulatedForm,
): ResultAsync<
  EncryptedStringsMessageContent | null,
  FormWhitelistSettingNotFoundError | PossibleDatabaseError
> => {
  const { isWhitelistEnabled, encryptedWhitelistedSubmitterIds } =
    form.getWhitelistedSubmitterIds()

  if (!isWhitelistEnabled) {
    return okAsync(null)
  }

  if (isWhitelistEnabled && !encryptedWhitelistedSubmitterIds) {
    return errAsync(new FormWhitelistSettingNotFoundError())
  }

  return ResultAsync.fromPromise(
    FormWhitelistedSubmitterIdsModel.findById(encryptedWhitelistedSubmitterIds)
      .lean()
      .exec()
      .then((whitelistSetting) =>
        pick(whitelistSetting, WHITELISTED_SUBMITTER_ID_DECRYPTION_FIELDS),
      ) as Promise<EncryptedStringsMessageContent>,
    (error) => {
      logger.error({
        message: 'Error encountered while retrieving form whitelist setting',
        meta: {
          action: 'getFormWhitelistSetting',
          formId: form._id,
        },
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((whitelistSetting) => {
    if (!whitelistSetting) {
      return errAsync(new FormWhitelistSettingNotFoundError())
    }
    return okAsync(whitelistSetting)
  })
}

export const updateFormWhitelistSetting = (
  originalForm: IPopulatedForm,
  encryptedWhitelistedSubmitterIdsContent: EncryptedStringsMessageContentWithMyPrivateKey | null,
) => {
  if (
    originalForm.responseMode !== FormResponseMode.Encrypt &&
    originalForm.responseMode !== FormResponseMode.Multirespondent
  ) {
    return errAsync(
      new MalformedParametersError(
        'Whitelist setting is not supported for non-encrypt and non-multirespondent mode forms',
      ),
    )
  }

  const FormModelToUse = getFormModelByResponseMode(originalForm.responseMode)

  const updateFormWhitelistSettingPromise = async () => {
    const session = await FormModelToUse.startSession()
    session.startTransaction()

    if (encryptedWhitelistedSubmitterIdsContent) {
      // create whitelisted submitter id collection document and update reference to it
      const createdWhitelistedSubmitterIdsDocument =
        await FormWhitelistedSubmitterIdsModel.create({
          formId: originalForm._id,
          ...encryptedWhitelistedSubmitterIdsContent,
        })
      const updatedForm = await FormModelToUse.findByIdAndUpdate(
        originalForm._id,
        {
          whitelistedSubmitterIds: {
            isWhitelistEnabled: true,
            encryptedWhitelistedSubmitterIds:
              createdWhitelistedSubmitterIdsDocument._id,
          },
        },
        {
          new: true,
          runValidators: true,
        },
      ).exec()

      if (!updateForm) {
        await session.abortTransaction()
        return
      }

      await session.commitTransaction()
      await session.endSession()

      return updatedForm
    } else {
      // delete whitelisted submitter id collection document and update reference to null
      await FormWhitelistedSubmitterIdsModel.deleteMany({
        formId: originalForm._id,
      })
      const updatedForm = await FormModelToUse.findByIdAndUpdate(
        originalForm._id,
        {
          whitelistedSubmitterIds: {
            isWhitelistEnabled: false,
            encryptedWhitelistedSubmitterIds: undefined,
          },
        },
        { new: true, runValidators: true },
      ).exec()

      if (!updatedForm) {
        await session.abortTransaction()
        return
      }
      await session.commitTransaction()
      await session.endSession()
      return updatedForm
    }
  }

  return ResultAsync.fromPromise(
    updateFormWhitelistSettingPromise(),
    (error) => {
      logger.error({
        message: 'Error encountered while updating form whitelist setting',
        meta: {
          action: 'updateFormWhitelistSetting',
          formId: originalForm._id,
          // Body is not logged in case sensitive data such as emails are stored.
        },
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FormNotFoundError())
    }
    return okAsync(updatedForm.getSettings())
  })
}

const findIncompleteSteps = (
  form: IPopulatedForm,
  workflow: FormWorkflowDto,
): number[] =>
  getIncompleteStepNumbers(
    workflow,
    form.form_fields as unknown as FormFieldDto[],
  )

const incompleteStepsError = (
  stepNumbers: number[],
  action: string,
): MalformedParametersError => {
  const described = stepNumbers.map((n) => `step ${n + 1}`).join(', ')
  return new MalformedParametersError(`Please complete ${described} ${action}.`)
}

const webhookWorkflowConflict = () =>
  new MalformedParametersError(
    'Legacy webhooks only work with forms that have at most one workflow step. Turn off legacy webhooks or reduce the workflow to one step.',
  )

const isNonPlumberWebhook = (url: string | undefined): boolean =>
  !!url && toConsumerType(getWebhookType(url)) === 'generic'

const hasWebhookWorkflowConflict = (
  url: string | undefined,
  stepCount: number,
  format: FormWebhook['webhookFormat'],
): boolean => stepCount >= 2 && isNonPlumberWebhook(url) && format !== 'v4'

// Keep both parts of the checked webhook choice stable until the write.
const getCheckedWebhookFilter = (form: IPopulatedForm) => ({
  'webhook.url': form.webhook?.url || { $in: ['', null] },
  'webhook.webhookFormat': form.webhook?.webhookFormat ?? { $exists: false },
})

const getCheckedWebhookFilterIfMultistepWorkflow = (
  form: IPopulatedForm,
  stepCount: number,
) => (stepCount >= 2 ? getCheckedWebhookFilter(form) : {})

/** Request-only step keys that only step login rules accept. */
const hasStepLoginRequestKeys = (step: FormWorkflowStepWriteDto): boolean =>
  !!step.auth ||
  !!step.first_step_login ||
  step.expected_last_modified !== undefined ||
  step.delete_auth_field_ids !== undefined

/**
 * The step login rules that creating and updating the step at `stepNumber`
 * share. Without step login rules, no login keys are accepted and only Step 1
 * can edit Myinfo fields, so approvers can't override verified data.
 */
const checkStepLoginRules = (
  form: IPopulatedForm,
  step: FormWorkflowStepWriteDto,
  {
    stepNumber,
    isStepLoginEnabled,
  }: { stepNumber: number; isStepLoginEnabled: boolean },
): Result<
  {
    useStepLoginRules: boolean
    stepToSave: FormWorkflowDto[0]
    formLogin?: FormLoginUpdate
    // Guards the save against a concurrent login change.
    authConfigFilter: Record<string, unknown>
  },
  StepLoginWriteError
> => {
  const useStepLoginRules = usesStepLoginRules(
    getSavedWorkflow(form),
    isStepLoginEnabled,
  )
  if (!useStepLoginRules) {
    if (hasStepLoginRequestKeys(step)) {
      return err(new MalformedParametersError(STEP_LOGIN_NOT_AVAILABLE))
    }
    const editFieldIds = new Set((step.edit ?? []).map(String))
    if (
      stepNumber !== 0 &&
      form.form_fields.some(
        (field) =>
          isMyInfoDataField(field) && editFieldIds.has(field._id.toString()),
      )
    ) {
      return err(
        new MalformedParametersError(
          'Myinfo fields can only be edited in the first step of the workflow',
        ),
      )
    }
  }

  const stepToSave = toSavedWorkflowStep(step) as FormWorkflowDto[0]
  // A request without auth keeps the saved login. auth: null removes it.
  const savedAuth = getSavedWorkflow(form)[stepNumber]?.auth
  if (!('auth' in step) && savedAuth) stepToSave.auth = savedAuth
  if (!useStepLoginRules) {
    return ok({ useStepLoginRules, stepToSave, authConfigFilter: {} })
  }

  return checkWorkflowStepLoginWrite({
    form,
    stepNumber,
    // Checks the login being saved, so a kept one isn't read as removed.
    step: { ...step, auth: stepToSave.auth },
    isStepLoginEnabled,
  }).map(({ formLogin }) => ({
    useStepLoginRules,
    stepToSave,
    formLogin,
    authConfigFilter: getCheckedAuthenticationConfigFilter(form),
  }))
}

/** Request-only delete keys that only step login rules accept. */
const hasStepLoginDeleteKeys = (input: DeleteWorkflowAuthDto): boolean =>
  input.retained_auth_type !== undefined ||
  input.retained_esrvc_id !== undefined ||
  input.expected_last_modified !== undefined ||
  input.delete_auth_field_ids !== undefined

const checkResultingWorkflowIsAllowed = (
  form: IPopulatedForm,
  workflow: FormWorkflowDto,
  {
    authType = form.authType,
    formFields = form.form_fields,
    useStepLoginRules,
  }: {
    authType?: FormAuthType
    // The fields the write leaves behind, when it also deletes some.
    formFields?: IPopulatedForm['form_fields']
    useStepLoginRules: boolean
  },
): Result<true, MalformedParametersError> => {
  const loginConfig = {
    authType,
    responseMode: form.responseMode,
    isSubmitterIdCollectionEnabled: form.isSubmitterIdCollectionEnabled,
    form_fields: formFields,
    workflow,
  }
  // Workflow query updates bypass the form's document validation hooks.
  const loginErrors = useStepLoginRules
    ? getResultingLoginErrors(loginConfig)
    : getLoginIdentityConfigErrors(loginConfig)
  if (loginErrors.length) {
    return err(new MalformedParametersError(loginErrors.join(' ')))
  }

  if (
    hasWebhookWorkflowConflict(
      form.webhook?.url,
      workflow.length,
      form.webhook?.webhookFormat,
    )
  ) {
    return err(webhookWorkflowConflict())
  }

  if (!mustWorkflowBeComplete({ formStatus: form.status })) {
    return ok(true)
  }

  // Every caller is MRF-only and the resulting login errors are already empty.
  if (useStepLoginRules && hasLaterCorppassStepWithoutEsrvcId(workflow))
    return err(new MalformedParametersError(CORPPASS_STEPS_NEED_ESRVC_ID))
  const incompleteStepNumbers = getIncompleteStepNumbers(
    workflow,
    formFields as unknown as FormFieldDto[],
  )
  return incompleteStepNumbers.length === 0
    ? ok(true)
    : err(incompleteStepsError(incompleteStepNumbers, 'before saving'))
}

export const createWorkflowStep = (
  originalForm: IPopulatedForm,
  newWorkflowStep: FormWorkflowStepWriteDto,
  { isStepLoginEnabled = false }: { isStepLoginEnabled?: boolean } = {},
): ResultAsync<
  FormWorkflowDto,
  | DatabaseError
  | MalformedParametersError
  | ForbiddenFormError
  | FormOpenToResponsesError
  | FormChangedWhileEditingError
> => {
  if (originalForm.responseMode !== FormResponseMode.Multirespondent) {
    return errAsync(
      new FormInvalidResponseModeError(
        'Cannot update workflow step for non-multirespondent mode forms',
      ),
    )
  }

  if (originalForm.status === FormStatus.Public) {
    return errAsync(
      new FormOpenToResponsesError(
        'Close your form to new responses before adding workflow steps',
      ),
    )
  }

  if ((originalForm as IPopulatedMultirespondentForm).payments_field?.enabled) {
    return errAsync(
      new MalformedParametersError(
        'Remove the payment field before adding workflow steps',
      ),
    )
  }

  if (
    newWorkflowStep.workflow_type === WorkflowType.Dynamic &&
    newWorkflowStep.field
  ) {
    const emailFieldIds = originalForm.form_fields
      .filter((field) => field.fieldType === BasicField.Email)
      .map((field) => field._id.toString())
    const isEmailField = emailFieldIds.includes(newWorkflowStep.field)
    if (!isEmailField) {
      return errAsync(
        new MalformedParametersError(
          'Respondent field must be a valid email field',
        ),
      )
    }
  }

  const hybridStepFieldError = getHybridStepFieldError(
    newWorkflowStep,
    originalForm.form_fields,
  )
  if (hybridStepFieldError) return errAsync(hybridStepFieldError)

  const isFirstStep =
    (originalForm as IPopulatedMultirespondentForm).workflow.length === 0
  if (isFirstStep && newWorkflowStep.approval_field) {
    return errAsync(
      new MalformedParametersError(
        'First step of workflow cannot be an approval step',
      ),
    )
  }

  const selectedApprovalField = newWorkflowStep.approval_field
  if (selectedApprovalField) {
    const yesNoFieldIds = originalForm.form_fields
      .filter((field) => field.fieldType === BasicField.YesNo)
      .map((field) => field._id.toString())
    const isYesNoField = yesNoFieldIds.includes(selectedApprovalField)
    if (!isYesNoField) {
      return errAsync(
        new MalformedParametersError(
          'Approval field must be a valid yes/no field',
        ),
      )
    }

    const otherApprovalFields = (
      originalForm as IPopulatedMultirespondentForm
    ).workflow
      .map((step) => step.approval_field)
      .filter(Boolean)

    const isAlreadyUsed = otherApprovalFields.includes(selectedApprovalField)
    if (isAlreadyUsed) {
      return errAsync(
        new MalformedParametersError(
          'Approval field has already been used in another step',
        ),
      )
    }

    const editFields = newWorkflowStep.edit ?? []
    const isApprovalFieldInEditFields = editFields.includes(
      selectedApprovalField,
    )
    if (!isApprovalFieldInEditFields) {
      return errAsync(
        new MalformedParametersError(
          "Approval field must also be in the same step's edit fields",
        ),
      )
    }
  }

  const originalMrfForm = originalForm as IPopulatedMultirespondentForm
  const originalWorkflow = originalMrfForm.workflow ?? []

  const loginCheck = checkStepLoginRules(originalForm, newWorkflowStep, {
    stepNumber: originalWorkflow.length,
    isStepLoginEnabled,
  })
  if (loginCheck.isErr()) return errAsync(loginCheck.error)
  const { useStepLoginRules, stepToSave, formLogin, authConfigFilter } =
    loginCheck.value

  // Create new workflow step
  let updatedWorkflow = originalWorkflow.concat(stepToSave)

  // A new Step 1 can switch the form's login, as an update can. The admin
  // confirms the fields no login can fill, and they go in the same write.
  let formFields = originalForm.form_fields
  let deletionGuard = {}
  let deletionUpdate = {}
  if (useStepLoginRules) {
    const deletion = prepareAuthFieldDeletion({
      form: originalForm,
      workflow: updatedWorkflow,
      authType: formLogin?.authType ?? originalForm.authType,
      confirmedIds: newWorkflowStep.delete_auth_field_ids,
      expectedLastModified: newWorkflowStep.expected_last_modified,
    })
    if (deletion.isErr()) return errAsync(deletion.error)
    updatedWorkflow = deletion.value.workflow
    formFields = deletion.value.form_fields
    ;({ deletionGuard, deletionUpdate } = deletion.value)
  }

  const check = checkResultingWorkflowIsAllowed(originalForm, updatedWorkflow, {
    authType: formLogin?.authType,
    formFields,
    useStepLoginRules,
  })
  if (check.isErr()) return errAsync(check.error)

  const MultirespondentFormModel = getFormModelByResponseMode(
    originalForm.responseMode,
  ) as IMultirespondentFormModel

  return ResultAsync.fromPromise(
    MultirespondentFormModel.findOneAndUpdate(
      {
        _id: originalMrfForm._id,
        ...authConfigFilter,
        ...deletionGuard,
        'payments_field.enabled': { $ne: true },
        ...getCheckedWebhookFilterIfMultistepWorkflow(
          originalForm,
          updatedWorkflow.length,
        ),
      },
      // Step 1's login is saved with the step so neither lands without the other.
      { workflow: updatedWorkflow, ...formLogin, ...deletionUpdate },
      {
        new: true,
        runValidators: true,
      },
    ).exec(),
    (error) => {
      logger.error({
        message:
          'Error encountered while creating new form workflow step in database',
        meta: {
          action: 'createWorkflowStep',
          formId: originalMrfForm._id,
          newWorkflowStep,
        },
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FormChangedWhileEditingError())
    }
    return okAsync((updatedForm as IMultirespondentFormSchema).workflow)
  })
}

export const updateFormWorkflowStep = (
  originalForm: IPopulatedForm,
  stepNumber: number,
  updatedWorkflowStep: FormWorkflowStepWriteDto,
  { isStepLoginEnabled = false }: { isStepLoginEnabled?: boolean } = {},
): ResultAsync<
  FormWorkflowDto,
  | DatabaseError
  | MalformedParametersError
  | ForbiddenFormError
  | FormOpenToResponsesError
  | FormChangedWhileEditingError
> => {
  if (originalForm.responseMode !== FormResponseMode.Multirespondent) {
    return errAsync(
      new FormInvalidResponseModeError(
        'Cannot update workflow step for non-multirespondent mode forms',
      ),
    )
  }

  if (
    updatedWorkflowStep.workflow_type === WorkflowType.Dynamic &&
    updatedWorkflowStep.field
  ) {
    const emailFieldIds = originalForm.form_fields
      .filter((field) => field.fieldType === BasicField.Email)
      .map((field) => field._id.toString())
    const isEmailField = emailFieldIds.includes(updatedWorkflowStep.field)
    if (!isEmailField) {
      return errAsync(
        new MalformedParametersError(
          'Respondent field must be a valid email field',
        ),
      )
    }
  }

  const hybridStepFieldError = getHybridStepFieldError(
    updatedWorkflowStep,
    originalForm.form_fields,
  )
  if (hybridStepFieldError) return errAsync(hybridStepFieldError)

  const isFirstStep = stepNumber === 0
  if (isFirstStep && updatedWorkflowStep.approval_field) {
    return errAsync(
      new MalformedParametersError(
        'First step of workflow cannot be an approval step',
      ),
    )
  }

  const selectedApprovalField = updatedWorkflowStep.approval_field
  if (selectedApprovalField) {
    const yesNoFieldIds = originalForm.form_fields
      .filter((field) => field.fieldType === BasicField.YesNo)
      .map((field) => field._id.toString())
    const isYesNoField = yesNoFieldIds.includes(selectedApprovalField)
    if (!isYesNoField) {
      return errAsync(
        new MalformedParametersError(
          'Approval field must be a valid yes/no field',
        ),
      )
    }

    const otherApprovalFields = (
      originalForm as IPopulatedMultirespondentForm
    ).workflow
      .map((step, index) => (index !== stepNumber ? step.approval_field : null))
      .filter(Boolean)

    const isAlreadyUsed = otherApprovalFields.includes(selectedApprovalField)
    if (isAlreadyUsed) {
      return errAsync(
        new MalformedParametersError(
          'Approval field has already been used in another step',
        ),
      )
    }

    const editFields = updatedWorkflowStep.edit ?? []
    const isApprovalFieldInEditFields = editFields.includes(
      selectedApprovalField,
    )
    if (!isApprovalFieldInEditFields) {
      return errAsync(
        new MalformedParametersError(
          "Approval field must also be in the same step's edit fields",
        ),
      )
    }
  }

  const originalMrfForm = originalForm as IPopulatedMultirespondentForm
  const originalWorkflow = originalMrfForm.workflow ?? []

  const isStepNumberValid =
    stepNumber >= 0 && stepNumber < originalWorkflow.length
  if (!isStepNumberValid) {
    return errAsync(new MalformedParametersError('Invalid step number'))
  }

  const loginCheck = checkStepLoginRules(originalForm, updatedWorkflowStep, {
    stepNumber,
    isStepLoginEnabled,
  })
  if (loginCheck.isErr()) return errAsync(loginCheck.error)
  const { useStepLoginRules, stepToSave, formLogin, authConfigFilter } =
    loginCheck.value

  let updatedWorkflow = originalMrfForm.workflow.map((step, index) =>
    index === stepNumber ? stepToSave : step,
  )

  let formFields = originalForm.form_fields
  let deletionGuard = {}
  let deletionUpdate = {}
  if (useStepLoginRules) {
    const deletion = prepareAuthFieldDeletion({
      form: originalForm,
      workflow: updatedWorkflow,
      authType:
        updatedWorkflowStep.first_step_login?.auth_type ??
        originalForm.authType,
      confirmedIds: updatedWorkflowStep.delete_auth_field_ids,
      expectedLastModified: updatedWorkflowStep.expected_last_modified,
    })
    if (deletion.isErr()) return errAsync(deletion.error)
    updatedWorkflow = deletion.value.workflow
    ;({ deletionGuard, deletionUpdate } = deletion.value)
    formFields = deletion.value.form_fields
  }

  const check = checkResultingWorkflowIsAllowed(originalForm, updatedWorkflow, {
    authType: formLogin?.authType,
    formFields,
    useStepLoginRules,
  })
  if (check.isErr()) return errAsync(check.error)

  const MultirespondentFormModel = getFormModelByResponseMode(
    originalForm.responseMode,
  ) as IMultirespondentFormModel

  return ResultAsync.fromPromise(
    MultirespondentFormModel.findOneAndUpdate(
      {
        _id: originalMrfForm._id,
        ...authConfigFilter,
        ...deletionGuard,
        ...getCheckedWebhookFilterIfMultistepWorkflow(
          originalForm,
          updatedWorkflow.length,
        ),
      },
      // Step 1's login is saved with the step so neither lands without the other.
      {
        workflow: updatedWorkflow,
        ...formLogin,
        ...deletionUpdate,
      },
      {
        new: true,
        runValidators: true,
      },
    ).exec(),
    (error) => {
      logger.error({
        message:
          'Error encountered while updating form workflow step in database',
        meta: {
          action: 'updateFormWorkflowStep',
          formId: originalMrfForm._id,
          stepNumber,
          updatedWorkflowStep,
        },
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FormChangedWhileEditingError())
    }

    return okAsync((updatedForm as IMultirespondentFormSchema).workflow)
  })
}

/**
 * Deletes a form's entire workflow.
 *
 * This is what deleting step 1 means. A workflow's first step is the one that
 * starts it, so removing it does not shorten the workflow — it stops there
 * being one. Shifting step 2 up into its place, which is what deleting any
 * other step does, would silently hand the workflow's entry point to a
 * respondent who was never meant to have it.
 *
 * Refused while the form is open. Respondents may be part-way through a
 * workflow right now, and pulling it out from under them mid-submission is not
 * something an admin can undo. Closing the form first is a deliberate act that
 * makes the consequence visible. The UI says the same thing in a modal, but
 * this is the rule — the modal is a courtesy.
 *
 * Deliberately unrecoverable and deliberately total: every step goes, not just
 * the first. The form reverts to an ordinary single-respondent form, which an
 * empty workflow already means everywhere else in the codebase.
 */
export const deleteFormWorkflow = (
  originalForm: IPopulatedForm,
  input: DeleteWorkflowAuthDto = {},
  { isStepLoginEnabled = false }: { isStepLoginEnabled?: boolean } = {},
): ResultAsync<
  FormWorkflowDto,
  | DatabaseError
  | FormNotFoundError
  | FormChangedWhileEditingError
  | FormInvalidResponseModeError
  | FormOpenToResponsesError
  | MalformedParametersError
> => {
  if (originalForm.responseMode !== FormResponseMode.Multirespondent) {
    return errAsync(
      new FormInvalidResponseModeError(
        'Cannot delete workflow for non-multirespondent mode forms',
      ),
    )
  }

  if (originalForm.status === FormStatus.Public) {
    return errAsync(
      new FormOpenToResponsesError(
        'Close your form to new responses before deleting its workflow',
      ),
    )
  }

  const originalMrfForm = originalForm as IPopulatedMultirespondentForm
  const useStepLoginRules = usesStepLoginRules(
    getSavedWorkflow(originalForm),
    isStepLoginEnabled,
  )
  if (!useStepLoginRules && hasStepLoginDeleteKeys(input)) {
    return errAsync(new MalformedParametersError(STEP_LOGIN_NOT_AVAILABLE))
  }

  // With step logins, the admin picks which step's login the form keeps and
  // confirms the login fields that no longer have a step to fill them.
  let guard = {}
  let update: Record<string, unknown> = { workflow: [] }
  if (useStepLoginRules) {
    const retained = getRetainedWorkflowAuth(originalMrfForm, input)
    if (retained.isErr()) return errAsync(retained.error)
    const deletion = prepareAuthFieldDeletion({
      form: originalForm,
      workflow: [],
      authType: retained.value.authType,
      confirmedIds: input.delete_auth_field_ids,
      expectedLastModified: input.expected_last_modified,
    })
    if (deletion.isErr()) return errAsync(deletion.error)
    const check = checkResultingWorkflowIsAllowed(originalForm, [], {
      authType: retained.value.authType,
      formFields: deletion.value.form_fields,
      useStepLoginRules,
    })
    if (check.isErr()) return errAsync(check.error)
    // The admin chose which login to keep from the form as it was: every
    // write bumps lastModified, so this rejects any change since.
    guard = {
      ...getCheckedAuthenticationConfigFilter(originalForm),
      lastModified: originalForm.lastModified,
    }
    update = {
      workflow: [],
      ...retained.value,
      form_fields: deletion.value.form_fields,
      form_logics: deletion.value.form_logics,
      ...(retained.value.authType !== originalForm.authType
        ? {
            isSingleSubmission: false,
            whitelistedSubmitterIds: { isWhitelistEnabled: false },
          }
        : {}),
    }
  }

  const MultirespondentFormModel = getFormModelByResponseMode(
    originalForm.responseMode,
  ) as IMultirespondentFormModel

  return ResultAsync.fromPromise(
    MultirespondentFormModel.findOneAndUpdate(
      { _id: originalMrfForm._id, ...guard },
      update,
      { new: true, runValidators: true },
    ).exec(),
    (error) => {
      logger.error({
        message: 'Error encountered while deleting form workflow in database',
        meta: {
          action: 'deleteFormWorkflow',
          formId: originalMrfForm._id,
        },
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      // Only the step login path guards the write on the form's state.
      return errAsync(
        useStepLoginRules
          ? new FormChangedWhileEditingError()
          : new FormNotFoundError(),
      )
    }
    return okAsync((updatedForm as IMultirespondentFormSchema).workflow)
  })
}

export const deleteFormWorkflowStep = (
  originalForm: IPopulatedForm,
  stepNumber: number,
  input: Pick<
    DeleteWorkflowAuthDto,
    'delete_auth_field_ids' | 'expected_last_modified'
  > = {},
  { isStepLoginEnabled = false }: { isStepLoginEnabled?: boolean } = {},
): ResultAsync<
  FormWorkflowDto,
  DatabaseError | FormChangedWhileEditingError
> => {
  if (originalForm.responseMode !== FormResponseMode.Multirespondent) {
    return errAsync(
      new FormInvalidResponseModeError(
        'Cannot update workflow step for non-multirespondent mode forms',
      ),
    )
  }

  const originalMrfForm = originalForm as IPopulatedMultirespondentForm
  const originalWorkflow = originalMrfForm.workflow ?? []

  // Express hands this over as a string; the route has no Joi cast. A strict
  // equality check against 0 does not survive that, so compare the coercion.
  const targetStepNumber = Number(stepNumber)
  const isStepNumberValid =
    Number.isInteger(targetStepNumber) &&
    targetStepNumber >= 0 &&
    targetStepNumber < originalWorkflow.length
  if (!isStepNumberValid) {
    return errAsync(new MalformedParametersError('Invalid step number'))
  }

  let updatedWorkflow = originalWorkflow.filter(
    (_step, index) => index !== targetStepNumber,
  )

  const useStepLoginRules = usesStepLoginRules(
    getSavedWorkflow(originalForm),
    isStepLoginEnabled,
  )
  if (!useStepLoginRules && hasStepLoginDeleteKeys(input)) {
    return errAsync(new MalformedParametersError(STEP_LOGIN_NOT_AVAILABLE))
  }

  // With step logins, removing a step can leave login fields with no step
  // whose login fills them; the admin confirms deleting those first.
  let formFields = originalForm.form_fields
  let guard = {}
  let deletionUpdate = {}
  if (useStepLoginRules) {
    const deletion = prepareAuthFieldDeletion({
      form: originalForm,
      workflow: updatedWorkflow,
      authType: originalForm.authType,
      confirmedIds: input.delete_auth_field_ids,
      expectedLastModified: input.expected_last_modified,
    })
    if (deletion.isErr()) return errAsync(deletion.error)
    updatedWorkflow = deletion.value.workflow
    formFields = deletion.value.form_fields
    guard = {
      ...getCheckedAuthenticationConfigFilter(originalForm),
      ...deletion.value.deletionGuard,
    }
    deletionUpdate = deletion.value.deletionUpdate
  }

  const check = checkResultingWorkflowIsAllowed(originalForm, updatedWorkflow, {
    formFields,
    useStepLoginRules,
  })
  if (check.isErr()) return errAsync(check.error)

  const MultirespondentFormModel = getFormModelByResponseMode(
    originalForm.responseMode,
  ) as IMultirespondentFormModel

  return ResultAsync.fromPromise(
    MultirespondentFormModel.findOneAndUpdate(
      {
        _id: originalMrfForm._id,
        ...guard,
        ...getCheckedWebhookFilterIfMultistepWorkflow(
          originalForm,
          updatedWorkflow.length,
        ),
      },
      { workflow: updatedWorkflow, ...deletionUpdate },
      {
        new: true,
        runValidators: true,
      },
    ).exec(),
    (error) => {
      logger.error({
        message:
          'Error encountered while deleting form workflow step in database',
        meta: {
          action: 'deleteFormWorkflowStep',
          formId: originalMrfForm._id,
          stepNumber,
        },
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FormChangedWhileEditingError())
    }
    return okAsync((updatedForm as IMultirespondentFormSchema).workflow)
  })
}

/**
 * Clears a lapsed closeAt when an admin manually reopens a form, so the sweep
 * does not immediately close it again. A future closeAt, or one supplied in the
 * same request, is left alone.
 */
const withExpiredCloseAtCleared = (
  originalForm: IPopulatedForm,
  body: SettingsUpdateDto,
): SettingsUpdateDto => {
  const isReopening = body.status === FormStatus.Public
  const isReschedulingInSameRequest = body.closeAt !== undefined
  const hasLapsedCloseAt =
    !!originalForm.closeAt && new Date(originalForm.closeAt) <= new Date()

  if (!isReopening || isReschedulingInSameRequest || !hasLapsedCloseAt) {
    return body
  }

  return { ...body, closeAt: null }
}

/**
 * Keeps `hasUsedGuidedMode` write-once. It records that a workflow was built with
 * guided mode at some point, so it may only ever be set to true, and only when
 * it is not already set. Every other value is dropped from the update.
 */
const withHasUsedGuidedModeWriteOnce = (
  originalForm: IPopulatedForm,
  body: SettingsUpdateDto,
): SettingsUpdateDto => {
  const requested = (body as MultirespondentFormSettings).hasUsedGuidedMode
  if (requested === undefined) return body

  const alreadyRecorded =
    isFormMultirespondent(originalForm) && !!originalForm.hasUsedGuidedMode

  if (requested === true && !alreadyRecorded) return body

  const next = { ...body } as Partial<MultirespondentFormSettings>
  delete next.hasUsedGuidedMode
  return next as SettingsUpdateDto
}

const pinMrfWebhookFormatIfUnsetAndGeneric = (
  form: IPopulatedForm,
  body: SettingsUpdateDto,
  isV4Enabled: boolean,
): SettingsUpdateDto => {
  if (
    !isFormMultirespondent(form) ||
    !isNonPlumberWebhook(body.webhook?.url) ||
    form.webhook?.webhookFormat !== undefined ||
    body.webhook?.webhookFormat !== undefined
  ) {
    return body
  }
  return {
    ...body,
    webhook: {
      ...body.webhook,
      webhookFormat: isV4Enabled ? 'v4' : 'v1',
    },
  }
}

/** Adds identity fields and disables legacy collection in a single save. */
export const convertSubmitterIdCollection = (
  form: IPopulatedForm,
): ResultAsync<
  FormSettings,
  | FormOpenToResponsesError
  | MalformedParametersError
  | FormNotFoundError
  | PossibleDatabaseError
> => {
  if (form.status === FormStatus.Public) {
    return errAsync(
      new FormOpenToResponsesError('Close your form to convert this setting.'),
    )
  }
  if (!canConvertSubmitterIdCollection(form)) {
    return errAsync(
      new MalformedParametersError(
        'This form does not collect NRIC/FIN/UENs through its settings.',
      ),
    )
  }

  form.isSubmitterIdCollectionEnabled = false
  // Save only if form is unchanged to prevent race condition
  form.increment()
  const newFields = getLoginIdentityAttrsForAuthType(form.authType).map(
    (attr) => ({
      ...createLoginIdentityField(attr),
      _id: new mongoose.Types.ObjectId(),
    }),
  )
  // Keep collecting: an MRF workflow collects only through Step 1's fields.
  const stepOne = isFormMultirespondent(form) ? form.workflow?.[0] : undefined
  if (stepOne) {
    stepOne.edit.push(...newFields.map(({ _id }) => String(_id)))
  }
  return ResultAsync.fromPromise(form.insertFormFields(newFields), (error) => {
    if (error instanceof mongoose.Error.VersionError) {
      return new DatabaseConflictError(
        'This form has just been changed. Refresh the page and try again.',
      )
    }
    logger.error({
      message: 'Error converting submitter ID collection into fields',
      meta: { action: 'convertSubmitterIdCollection', formId: form._id },
      error,
    })
    return transformMongoError(error)
  }).andThen((updatedForm) =>
    updatedForm
      ? okAsync(updatedForm.getSettings())
      : errAsync(new FormNotFoundError()),
  )
}

/**
 * Updates form settings.
 * @param originalForm The original form to update settings for
 * @param body the subset of form settings to update
 * @returns ok(updated form settings) on success
 * @returns err(MalformedParametersError) if auth type update is attempted for a multi-respondent form
 * @returns err(database errors) if db error is thrown during form setting update
 */
export const updateFormSettings = (
  originalForm: IPopulatedForm,
  body: SettingsUpdateDto,
  isV4Enabled = false,
  isStepLoginEnabled = false,
): ResultAsync<
  FormSettings,
  | MalformedParametersError
  | FormOpenToResponsesError
  | FormChangedWhileEditingError
  | DatabaseError
  | DatabaseValidationError
  | DatabaseConflictError
  | DatabasePayloadSizeError
> => {
  if (body.status === FormStatus.Archived) {
    return errAsync(
      new MalformedParametersError(
        'Forms cannot be archived through the settings endpoint',
      ),
    )
  }

  const resultingUrl = body.webhook?.url ?? originalForm.webhook?.url
  if (
    body.webhook?.webhookFormat !== undefined &&
    (!isFormMultirespondent(originalForm) ||
      (resultingUrl && !isNonPlumberWebhook(resultingUrl)))
  ) {
    return errAsync(
      new MalformedParametersError(
        'Webhook format can only be selected for multirespondent forms without a Plumber URL',
      ),
    )
  }
  if (
    body.webhook?.webhookFormat === 'v4' &&
    originalForm.webhook?.webhookFormat !== 'v4' &&
    !isV4Enabled
  ) {
    return errAsync(
      new MalformedParametersError(
        'V4 webhooks are not available for this form',
      ),
    )
  }

  if (isFormEmailMode(originalForm)) {
    if (
      originalForm.isForceConvertToStorageMode &&
      body.status === FormStatus.Public
    ) {
      return errAsync(
        new MalformedParametersError(
          'Please refresh your browser (Ctrl+Shift+R) to convert your form to storage mode before opening it to responses. If you encounter issues, please contact FormSG.',
        ),
      )
    }
  }

  const useStepLoginRules = usesStepLoginRules(
    getSavedWorkflow(originalForm),
    isStepLoginEnabled,
  )

  if (useStepLoginRules && body.status === FormStatus.Public) {
    const loginErrors = getLoginFieldPublishErrors({
      authType: body.authType ?? originalForm.authType,
      responseMode: originalForm.responseMode,
      isSubmitterIdCollectionEnabled:
        body.isSubmitterIdCollectionEnabled ??
        originalForm.isSubmitterIdCollectionEnabled,
      form_fields: originalForm.form_fields,
      workflow: getSavedWorkflow(originalForm),
    })
    if (loginErrors.length)
      return errAsync(new MalformedParametersError(loginErrors.join(' ')))
  }

  if (
    body.status === FormStatus.Public &&
    originalForm.responseMode === FormResponseMode.Multirespondent
  ) {
    const incompleteStepNumbers = findIncompleteSteps(
      originalForm,
      (originalForm as IPopulatedMultirespondentForm).workflow ?? [],
    )
    if (incompleteStepNumbers.length > 0) {
      return errAsync(
        incompleteStepsError(
          incompleteStepNumbers,
          'before opening your form to responses',
        ),
      )
    }
  }

  const changesLogin =
    body.authType !== undefined ||
    body.esrvcId !== undefined ||
    body.isSubmitterIdCollectionEnabled !== undefined
  // Settings updates skip the form's save hooks, so check the login identity
  // fields against the login and toggle they would end up with.
  if (
    !useStepLoginRules &&
    (body.authType !== undefined ||
      body.isSubmitterIdCollectionEnabled !== undefined)
  ) {
    const loginIdentityErrors = getLoginIdentityConfigErrors({
      authType: body.authType ?? originalForm.authType,
      responseMode: originalForm.responseMode,
      isSubmitterIdCollectionEnabled:
        body.isSubmitterIdCollectionEnabled ??
        originalForm.isSubmitterIdCollectionEnabled,
      form_fields: originalForm.form_fields,
      workflow: getSavedWorkflow(originalForm),
    })
    if (loginIdentityErrors.length > 0) {
      return errAsync(
        new MalformedParametersError(loginIdentityErrors.join(' ')),
      )
    }
  }
  if (useStepLoginRules && changesLogin) {
    const loginCheck = checkFormLoginWrite(
      {
        ...pick(originalForm, [
          'authType',
          'esrvcId',
          'status',
          'responseMode',
          'form_fields',
        ]),
        isSubmitterIdCollectionEnabled:
          body.isSubmitterIdCollectionEnabled ??
          originalForm.isSubmitterIdCollectionEnabled,
      },
      {
        authType: body.authType ?? originalForm.authType,
        ...(body.esrvcId !== undefined ? { esrvcId: body.esrvcId } : {}),
      },
      getSavedWorkflow(originalForm),
    )
    if (loginCheck.isErr()) return errAsync(loginCheck.error)
  }

  // Don't allow emails updates or single response per submitterId
  // if payments_field is enabled on the form
  if (isFormEncryptMode(originalForm)) {
    if (
      (originalForm.payments_channel.channel !== PaymentChannel.Unconnected ||
        originalForm.payments_field.enabled) &&
      ((body as StorageFormSettings).emails || body.isSingleSubmission)
    ) {
      return errAsync(
        new MalformedParametersError(
          'Cannot update form settings when payments_field is enabled',
        ),
      )
    }
  }

  body = pinMrfWebhookFormatIfUnsetAndGeneric(originalForm, body, isV4Enabled)
  const changesWebhookFormatOrUrl =
    body.webhook?.url !== undefined || body.webhook?.webhookFormat !== undefined
  const resultingFormat =
    body.webhook?.webhookFormat ?? originalForm.webhook?.webhookFormat
  if (isFormMultirespondent(originalForm)) {
    if (
      changesWebhookFormatOrUrl &&
      hasWebhookWorkflowConflict(
        resultingUrl,
        originalForm.workflow?.length ?? 0,
        resultingFormat,
      )
    ) {
      return errAsync(webhookWorkflowConflict())
    }
    const mrfBody = body as MultirespondentFormSettings
    if (
      originalForm.payments_field?.enabled &&
      ((mrfBody.emails && mrfBody.emails.length > 0) ||
        mrfBody.stepOneEmailNotificationFieldId ||
        body.isSingleSubmission)
    ) {
      return errAsync(
        new MalformedParametersError(
          'Cannot update email notification or single submission settings when payments are enabled',
        ),
      )
    }
  }

  const dotifiedSettingsToUpdate = dotifyObject(
    withHasUsedGuidedModeWriteOnce(
      originalForm,
      withExpiredCloseAtCleared(originalForm, body),
    ),
  )
  const ModelToUse = getFormModelByResponseMode(originalForm.responseMode)

  // RATIONALE: The workflow steps may have been updated since the webhook workflow conflict check was done.
  // Thus, we only update the workflow if the second step is not present for non-plumber webhooks.
  const requiresSingleStep =
    isFormMultirespondent(originalForm) &&
    changesWebhookFormatOrUrl &&
    isNonPlumberWebhook(resultingUrl) &&
    resultingFormat !== 'v4'

  const noSecondStepFilterIfRequiresSingleStep = requiresSingleStep
    ? { 'workflow.1': { $exists: false } }
    : {}

  return ResultAsync.fromPromise(
    ModelToUse.findOneAndUpdate(
      {
        _id: originalForm._id,
        ...(useStepLoginRules &&
        (body.status === FormStatus.Public || changesLogin)
          ? getCheckedAuthenticationConfigFilter(originalForm)
          : {}),
        ...noSecondStepFilterIfRequiresSingleStep,
        ...(isFormMultirespondent(originalForm) && changesWebhookFormatOrUrl
          ? getCheckedWebhookFilter(originalForm)
          : {}),
      },
      dotifiedSettingsToUpdate,
      { new: true, runValidators: true },
    ).exec(),
    (error) => {
      logger.error({
        message: 'Error encountered while updating form settings',
        meta: {
          action: 'updateFormSettings',
          formId: originalForm._id,
          // Body is not logged in case sensitive data such as emails are stored.
        },
        error,
      })

      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FormChangedWhileEditingError())
    }
    return okAsync(updatedForm.getSettings())
  })
}

/**
 * Updates the metadata of a given form by merging the new metadata with the existing metadata.
 * @param form The form to update metadata for
 * @param metadata The new metadata object to merge with the current one
 * @returns ok(updated metadata object) when update is successful
 * @returns err(FormNotFoundError) if form cannot be found
 * @returns err(DatabaseError) if any database errors occur during the update
 */
export const updateFormMetadata = (
  form: Pick<IPopulatedForm, '_id' | 'metadata' | 'responseMode'>,
  metadata: FormMetadata,
): ResultAsync<FormMetadata | undefined, DatabaseError | FormNotFoundError> => {
  const ModelToUse = getFormModelByResponseMode(form.responseMode)

  return ResultAsync.fromPromise(
    ModelToUse.findByIdAndUpdate(
      form._id,
      { metadata: { ...form.metadata, ...metadata } },
      { new: true },
    ).exec(),
    (error) => {
      logger.error({
        message: 'Error encountered while updating form metadata',
        meta: {
          action: 'updateFormMetadata',
          formId: form._id,
          metadata,
        },
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FormNotFoundError())
    }
    return okAsync(updatedForm.metadata)
  })
}

/**
 * Creates form logic.
 * @param form The original form to create logic in
 * @param createLogicBody Object containing the created logic
 * @returns ok(created logic dto) on success
 * @returns err(database errors) if db error is thrown during logic update
 */
export const createFormSavedView = (
  form: IPopulatedForm,
  savedView: FormSavedViewInput,
): ResultAsync<FormSavedView[], DatabaseError | SavedViewLimitError> => {
  return ResultAsync.fromPromise(
    FormModel.findOneAndUpdate(
      {
        _id: form._id,
        [`savedViews.${MAX_SAVED_VIEWS - 1}`]: { $exists: false },
      },
      { $push: { savedViews: savedView } },
      { new: true, runValidators: true },
    ).exec(),
    (error) => {
      logger.error({
        message: 'Error occurred when creating saved view',
        meta: {
          action: 'createFormSavedView',
          formId: form._id,
        },
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new SavedViewLimitError())
    }
    return okAsync(updatedForm.savedViews ?? [])
  })
}

/**
 * Replaces a saved view's contents in place, keeping its id so it stays the
 * view admins have selected.
 * @param form The form the saved view belongs to
 * @param savedViewId The id of the saved view to replace
 * @param savedView The view's new name, filter, sort and columns
 * @returns ok(the form's saved views) on success
 * @returns err(SavedViewNotFoundError) if the form has no view with that id
 * @returns err(database errors) if db error is thrown during the update
 */
export const updateFormSavedView = (
  form: IPopulatedForm,
  savedViewId: string,
  savedView: FormSavedViewInput,
): ResultAsync<FormSavedView[], DatabaseError | SavedViewNotFoundError> => {
  return ResultAsync.fromPromise(
    FormModel.findOneAndUpdate(
      { _id: form._id, 'savedViews._id': savedViewId },
      { $set: { 'savedViews.$': { ...savedView, _id: savedViewId } } },
      { new: true, runValidators: true },
    ).exec(),
    (error) => {
      logger.error({
        message: 'Error occurred when updating saved view',
        meta: {
          action: 'updateFormSavedView',
          formId: form._id,
          savedViewId,
        },
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new SavedViewNotFoundError())
    }
    return okAsync(updatedForm.savedViews ?? [])
  })
}

export const deleteFormSavedView = (
  form: IPopulatedForm,
  savedViewId: string,
): ResultAsync<FormSavedView[], DatabaseError | FormNotFoundError> => {
  return ResultAsync.fromPromise(
    FormModel.findByIdAndUpdate(
      form._id,
      { $pull: { savedViews: { _id: savedViewId } } },
      { new: true },
    ).exec(),
    (error) => {
      logger.error({
        message: 'Error occurred when deleting saved view',
        meta: {
          action: 'deleteFormSavedView',
          formId: form._id,
          savedViewId,
        },
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FormNotFoundError())
    }
    return okAsync(updatedForm.savedViews ?? [])
  })
}

export const createFormLogic = (
  form: IPopulatedForm,
  createLogicBody: LogicDto,
): ResultAsync<FormLogicSchema, DatabaseError | FormNotFoundError> => {
  // Create new form logic
  return ResultAsync.fromPromise(
    FormModel.createFormLogic(form._id, createLogicBody),
    (error) => {
      logger.error({
        message: 'Error occurred when creating form logic',
        meta: {
          action: 'createFormLogic',
          formId: form._id,
          createLogicBody,
        },
        error,
      })
      return transformMongoError(error)
    },
    // On success, return created form logic
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FormNotFoundError())
    }
    const createdLogic = last(updatedForm.form_logics)
    return createdLogic ? okAsync(createdLogic) : errAsync(new DatabaseError())
  })
}

/**
 * Deletes form logic.
 * @param form The original form to delete logic in
 * @param logicId the logicId to delete
 * @returns ok(true) on success
 * @returns err(database errors) if db error is thrown during logic delete
 * @returns err(LogicNotFoundError) if logicId does not exist on form
 */
export const deleteFormLogic = (
  form: IPopulatedForm,
  logicId: string,
): ResultAsync<
  IFormDocument,
  DatabaseError | LogicNotFoundError | FormNotFoundError
> => {
  // First check if specified logic exists
  if (!form.form_logics.some((logic) => logic.id === logicId)) {
    logger.error({
      message: 'Error occurred - logicId to be deleted does not exist',
      meta: {
        action: 'deleteFormLogic',
        formId: form._id,
        logicId,
      },
    })
    return errAsync(new LogicNotFoundError())
  }

  // Remove specified logic and then update form logic
  return ResultAsync.fromPromise(
    FormModel.deleteFormLogic(String(form._id), logicId),
    (error) => {
      logger.error({
        message: 'Error occurred when deleting form logic',
        meta: {
          action: 'deleteFormLogic',
          formId: form._id,
          logicId,
        },
        error,
      })
      return transformMongoError(error)
    },
    // On success, return true
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FormNotFoundError())
    }
    return okAsync(updatedForm)
  })
}

/**
 * Updates form logic.
 * @param form The original form to update logic in
 * @param logicId the logicId to update
 * @param updatedLogic Object containing the updated logic
 * @returns ok(updated logic dto) on success
 * @returns err(database errors) if db error is thrown during logic update
 * @returns err(LogicNotFoundError) if logicId does not exist on form
 */
export const updateFormLogic = (
  form: IPopulatedForm,
  logicId: string,
  updatedLogic: LogicDto,
): ResultAsync<
  FormLogicSchema,
  DatabaseError | LogicNotFoundError | FormNotFoundError
> => {
  // First check if specified logic exists
  if (!form.form_logics.some((logic) => logic._id.toHexString() === logicId)) {
    logger.error({
      message: 'Error occurred - logicId to be updated does not exist',
      meta: {
        action: 'updateFormLogic',
        formId: form._id,
        logicId,
      },
    })
    return errAsync(new LogicNotFoundError())
  }

  // Update specified logic
  return ResultAsync.fromPromise(
    FormModel.updateFormLogic(form._id.toHexString(), logicId, updatedLogic),
    (error) => {
      logger.error({
        message: 'Error occurred when updating form logic',
        meta: {
          action: 'updateFormLogic',
          formId: form._id,
          logicId,
          updatedLogic,
        },
        error,
      })
      return transformMongoError(error)
    },
    // On success, return updated form logic
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FormNotFoundError())
    }
    const updatedLogic = getLogicById(updatedForm.form_logics, logicId)
    return updatedLogic
      ? okAsync(updatedLogic)
      : errAsync(new LogicNotFoundError()) // Possible race condition if logic gets deleted after the initial logicId check but before the db update
  })
}

/**
 * Deletes a form field from the given form.
 * @param form The form to delete the specified form field for
 * @param fieldId the id of the form field to delete
 * @returns ok(updated form) on success
 * @returns err(PossibleDatabaseError) if db error is thrown during the deletion of form fields
 * @returns err(FieldNotFoundError) if the fieldId does not exist in form's fields
 */
export const deleteFormField = <T extends IFormSchema>(
  form: T,
  fieldId: string,
): ResultAsync<
  IFormSchema,
  PossibleDatabaseError | FormNotFoundError | FieldNotFoundError
> => {
  const logMeta = {
    action: 'deleteFormField',
    formId: form._id,
    fieldId,
  }

  if (!getFormFieldById(form.form_fields, fieldId)) {
    logger.error({
      message: 'Field to be deleted cannot be found',
      meta: logMeta,
    })
    return errAsync(new FieldNotFoundError())
  }

  return ResultAsync.fromPromise(
    FormModel.deleteFormFieldById(String(form._id), fieldId),
    (error) => {
      logger.error({
        message: 'Error occurred when deleting form logic',
        meta: logMeta,
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FormNotFoundError())
    }
    return okAsync(updatedForm)
  })
}

/**
 * Deletes multiple form fields from the given form by their ids.
 * If any of the fieldIds does not exist, it will be ignored.
 * @param form The form to delete the specified form fields for
 * @param fieldIds the ids of the form fields to delete
 * @returns ok(updated form) on success
 * @returns err(PossibleDatabaseError) if db error is thrown during the deletion of form fields
 * @returns err(FormNotFoundError) if the form cannot be found
 */
export const deleteFormFields = (
  form: IPopulatedForm,
  fieldIds: string[],
): ResultAsync<IFormSchema, PossibleDatabaseError | FormNotFoundError> => {
  const logMeta = {
    action: 'deleteFormFields',
    formId: form._id,
    fieldIds,
  }

  return ResultAsync.fromPromise(
    FormModel.deleteFormFieldsByIds(form._id, fieldIds),
    (error) => {
      logger.error({
        message: 'Error occurred when deleting form fields',
        meta: logMeta,
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FormNotFoundError())
    }
    return okAsync(updatedForm)
  })
}

/**
 * Update the end page of the given form
 * @param formId the id of the form to update the end page for
 * @param newEndPage the new end page object to replace the current one
 * @returns ok(updated end page object) when update is successful
 * @returns err(FormNotFoundError) if form cannot be found
 * @returns err(PossibleDatabaseError) if endpage update fails
 */
export const updateEndPage = (
  formId: string,
  newEndPage: EndPageUpdateDto,
): ResultAsync<
  IFormDocument['endPage'],
  PossibleDatabaseError | FormNotFoundError
> => {
  return ResultAsync.fromPromise(
    FormModel.updateEndPageById(formId, newEndPage),
    (error) => {
      logger.error({
        message: 'Error occurred when updating form end page',
        meta: {
          action: 'updateEndPage',
          formId,
          newEndPage,
        },
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FormNotFoundError())
    }
    return okAsync(updatedForm.endPage)
  })
}

/**
 * Retrieves a form field from the given form.
 * @param form The form to retrieve the specified form field for
 * @param fieldId the id of the form field
 * @returns ok(form field) on success
 * @returns err(FieldNotFoundError) if the fieldId does not exist in form's fields
 */
export const getFormField = (
  form: IPopulatedForm,
  fieldId: string,
): Result<FormFieldSchema, FieldNotFoundError> => {
  const formField = getFormFieldById(form.form_fields, fieldId)
  if (!formField)
    return err(
      new FieldNotFoundError(
        `Attempted to retrieve field ${fieldId} from ${form._id} but field was not present`,
      ),
    )
  return ok(formField)
}

/**
 * Update the start page of the given form
 * @param formId the id of the form to update the end page for
 * @param newStartPage the new start page object to replace the current one
 * @returns ok(updated start page object) when update is successful
 * @returns err(FormNotFoundError) if form cannot be found
 * @returns err(PossibleDatabaseError) if start page update fails
 */
export const updateStartPage = (
  formId: string,
  newStartPage: StartPageUpdateDto,
): ResultAsync<
  IFormDocument['startPage'],
  PossibleDatabaseError | FormNotFoundError
> => {
  return ResultAsync.fromPromise(
    FormModel.updateStartPageById(formId, newStartPage),
    (error) => {
      logger.error({
        message: 'Error occurred when updating form start page',
        meta: {
          action: 'updateStartPage',
          formId,
          newStartPage,
        },
        error,
      })
      return transformMongoError(error)
    },
  ).andThen((updatedForm) => {
    if (!updatedForm) {
      return errAsync(new FormNotFoundError())
    }
    return okAsync(updatedForm.startPage)
  })
}

export const archiveForms = async ({
  formIds,
  session,
  admin,
}: {
  formIds: string[]
  admin: string
  session: ClientSession
}): Promise<void> => {
  const canBeArchivedForms = await FormModel.find({
    _id: { $in: formIds },
    admin,
  })
  const canBeArchivedFormIds = canBeArchivedForms.map((form) => form._id)

  await FormModel.archiveForms(canBeArchivedFormIds, session)
}

export const getGoLinkSuffix = (formId: string) => {
  return ResultAsync.fromPromise(FormModel.getGoLinkSuffix(formId), (error) => {
    logger.error({
      message: 'Error occurred when retrieving go link suffix',
      meta: {
        action: 'getGoLinkSuffix',
        formId,
      },
      error,
    })
    return transformMongoError(error)
  })
}

export const setGoLinkSuffix = (formId: string, linkSuffix: string) => {
  return ResultAsync.fromPromise(
    FormModel.setGoLinkSuffix(formId, linkSuffix),
    (error) => {
      logger.error({
        message: 'Error occurred when setting go link suffix',
        meta: {
          action: 'setGoLinkSuffix',
          formId,
        },
        error,
      })
      return transformMongoError(error)
    },
  )
}

/**
 * Converts an email mode form to storage mode by replacing it with a storage mode form with the same id.
 * @param form The form to convert to storage mode
 * @param publicKey The public key to set on the form
 * @returns ok(updated form) on success
 * @returns err(FormAlreadyHasPublicKeyError) if the form has a public key
 */
export const convertEmailToStorageMode = ({
  form,
  publicKey,
}: {
  form: IPopulatedEmailForm
  publicKey: string
}) => {
  return ResultAsync.fromPromise(
    form.replaceWithStorageModeFormWithSameId({ publicKey }),
    (error) => {
      logger.error({
        message: 'Error occurred when converting email to storage mode',
        meta: {
          action: 'convertEmailToStorageMode',
          formId: form._id,
          publicKey,
        },
        error,
      })
      return transformMongoError(error)
    },
  )
}
