import JoiDate from '@joi/date'
import { celebrate, Joi as BaseJoi, Segments } from 'celebrate'
import { AuthedSessionData } from 'express-session'
import {
  AttachmentPresignedPostDataMapType,
  AttachmentSizeMapType,
  ErrorDto,
  FormResponseMode,
  FormSubmissionMetadataQueryDto,
  MAX_SUBMISSION_METADATA_PAGE_SIZE,
  SubmissionDto,
  SubmissionMetadataList,
  SubmissionPaymentDto,
  SubmissionType,
} from 'formsg-shared/types'
import { StatusCodes } from 'http-status-codes'
import JSONStream from 'JSONStream'
import { errAsync, okAsync, ResultAsync } from 'neverthrow'

import config from '../../config/config'
import { createLoggerWithLabel } from '../../config/logger'
import { buildErrorDto } from '../../utils/i18n'
import { ErrorPrefix, i18nKey } from '../../utils/i18n/prefix'
import { createReqMeta } from '../../utils/request'
import { getFormAfterPermissionChecks } from '../auth/auth.service'
import { DatabaseError } from '../core/core.errors'
import { ControllerHandler } from '../core/core.types'
import { PermissionLevel } from '../form/admin-form/admin-form.types'
import * as FormService from '../form/form.service'
import { PaymentNotFoundError } from '../payments/payments.errors'
import { markNotSent } from '../tables/tables.service'
import { getPopulatedUserById } from '../user/user.service'

import { createStorageModeSubmissionDto } from './encrypt-submission/encrypt-submission.utils'
import { createMultirespondentSubmissionDto } from './multirespondent-submission/multirespondent-submission.utils'
import { MAX_PRESIGNED_POST_ATTACHMENTS } from './submission.constants'
import { InvalidSubmissionTypeError } from './submission.errors'
import {
  addMrfMetadata,
  addPaymentDataStream,
  getEncryptedSubmissionData,
  getQuarantinePresignedPostData,
  getSubmissionCursor,
  getSubmissionMetadata,
  getSubmissionMetadataList,
  getSubmissionPaymentDto,
  transformAttachmentMetasToSignedUrls,
  transformAttachmentMetaStream,
} from './submission.service'
import {
  checkFormIsEncryptModeOrMultirespondent,
  fileSizeLimit,
  fileSizeLimitBytes,
  isValidAttachmentId,
  mapRouteError,
} from './submission.utils'

const logger = createLoggerWithLabel(module)

// NOTE: Refer to this for documentation: https://github.com/sideway/joi-date/blob/master/API.md
const Joi = BaseJoi.extend(JoiDate)

/**
 * Handler for GET /:formId/submissions/metadata
 * This is exported solely for testing purposes
 *
 * @returns 200 with single submission metadata if query.submissionId is provided
 * @returns 200 with list of submission metadata with total count (and optional offset if query.page is provided) if query.submissionId is not provided
 * @returns 400 if form is not an encrypt or multirespondent form
 * @returns 403 when user does not have read permissions for form
 * @returns 404 when form cannot be found
 * @returns 410 when form is archived
 * @returns 422 when user in session cannot be retrieved from the database
 * @returns 500 if any errors occurs whilst querying database
 */
export const getMetadata: ControllerHandler<
  { formId: string },
  SubmissionMetadataList | ErrorDto,
  unknown,
  FormSubmissionMetadataQueryDto
> = async (req, res) => {
  const sessionUserId = (req.session as AuthedSessionData).user._id
  const { formId } = req.params
  const { page, pageSize, submissionId, startDate, endDate, before } = req.query

  const logMeta = {
    action: 'handleGetMetadata',
    formId,
    submissionId,
    page,
    sessionUserId,
    ...createReqMeta(req),
  }

  return (
    // Step 1: Retrieve logged in user.
    getPopulatedUserById(sessionUserId)
      .andThen((user) =>
        // Step 2: Check whether user has read permissions to form.
        getFormAfterPermissionChecks({
          user,
          formId,
          level: PermissionLevel.Read,
        }),
      )
      // Step 3: Check whether form is encrypt or multirespondent mode.
      .andThen(checkFormIsEncryptModeOrMultirespondent)
      // Step 4: Retrieve submission metadata.
      .andThen((form) => {
        const metadataList = submissionId
          ? // Step 4a: Retrieve specific submission id.
            getSubmissionMetadata(form.responseMode, formId, submissionId).map(
              (metadata): SubmissionMetadataList =>
                metadata
                  ? { metadata: [metadata], count: 1 }
                  : { metadata: [], count: 0 },
            )
          : // Step 4b: Retrieve all submissions of given form id.
            getSubmissionMetadataList(
              form.responseMode,
              formId,
              page,
              pageSize,
              { startDate, endDate, before },
            )
        // Step 5: Mark those that did not reach Tables, if it is on.
        return metadataList.andThen((list) =>
          markNotSent(
            form,
            list.metadata,
            ({ refNo }) => refNo,
            req.growthbook,
          ).map((metadata) => ({ ...list, metadata })),
        )
      })
      .map((metadataList) => {
        logger.info({
          message: 'Successfully retrieved metadata from database',
          meta: logMeta,
        })
        return res.json(metadataList)
      })
      .mapErr((error) => {
        logger.error({
          message: 'Failure retrieving metadata from database',
          meta: logMeta,
          error,
        })

        const { statusCode, ...errorResponse } = mapRouteError(error)
        return res.status(statusCode).json(buildErrorDto(errorResponse))
      })
  )
}

// Handler for GET /:formId/submissions/metadata
export const handleGetMetadata = [
  // NOTE: If submissionId is set, then page is optional.
  // Otherwise, if there is no submissionId, then page >= 1
  celebrate({
    [Segments.QUERY]: {
      submissionId: Joi.string().optional(),
      page: Joi.number().min(1).when('submissionId', {
        not: Joi.exist(),
        then: Joi.required(),
      }),
      pageSize: Joi.number()
        .min(1)
        .max(MAX_SUBMISSION_METADATA_PAGE_SIZE)
        .optional(),
      startDate: Joi.date().raw().optional(),
      endDate: Joi.date().raw().min(Joi.ref('startDate')).optional(),
      before: Joi.date().iso().raw().optional(),
    },
  }),
  getMetadata,
] as ControllerHandler[]

/**
 * Handler for GET /:formId/submissions/:submissionId
 * @security session
 *
 * @returns 200 with encrypted submission data response
 * @returns 400 when form is not an encrypt mode form
 * @returns 403 when user does not have read permissions for form
 * @returns 404 when submissionId cannot be found in the database
 * @returns 404 when form cannot be found
 * @returns 410 when form is archived
 * @returns 422 when user in session cannot be retrieved from the database
 * @returns 500 when any errors occurs in database query, generating signed URL or retrieving payment data
 */
export const handleGetEncryptedResponse: ControllerHandler<
  { formId: string; submissionId: string },
  SubmissionDto | ErrorDto
> = async (req, res) => {
  const sessionUserId = (req.session as AuthedSessionData).user._id
  const { formId, submissionId } = req.params

  const logMeta = {
    action: 'handleGetEncryptedResponse',
    submissionId,
    formId,
    sessionUserId,
    ...createReqMeta(req),
  }

  logger.info({
    message: 'Get encrypted response using submissionId start',
    meta: logMeta,
  })

  return (
    // Step 1: Retrieve logged in user.
    getPopulatedUserById(sessionUserId)
      // Step 2: Check whether user has read permissions to form.
      .andThen((user) =>
        getFormAfterPermissionChecks({
          user,
          formId,
          level: PermissionLevel.Read,
        }),
      )
      // Step 3: Check whether form is encrypt mode.
      .andThen(checkFormIsEncryptModeOrMultirespondent)
      // Step 4: Is encrypt mode form, retrieve submission data.
      .andThen((form) =>
        getEncryptedSubmissionData(form.responseMode, formId, submissionId).map(
          (submissionData) => ({ form, submissionData }),
        ),
      )
      // Step 5: If there is an associated payment, get the payment details.
      .andThen(({ form, submissionData }) => {
        // Remaining login duration in seconds.
        const urlExpiry = (req.session?.cookie.maxAge ?? 0) / 1000
        return transformAttachmentMetasToSignedUrls(
          submissionData.attachmentMetadata,
          urlExpiry,
        )
          .andThen((presignedUrls) => {
            const paymentDataResult: ResultAsync<
              SubmissionPaymentDto | undefined,
              DatabaseError | PaymentNotFoundError
            > = !submissionData.paymentId
              ? okAsync(undefined)
              : getSubmissionPaymentDto(submissionData.paymentId)

            return paymentDataResult.andThen((paymentData) => {
              switch (submissionData.submissionType) {
                case SubmissionType.Encrypt: {
                  return okAsync<SubmissionDto>(
                    createStorageModeSubmissionDto(
                      submissionData,
                      presignedUrls,
                      paymentData,
                    ),
                  )
                }
                case SubmissionType.Multirespondent: {
                  return okAsync<SubmissionDto>(
                    createMultirespondentSubmissionDto(
                      submissionData,
                      presignedUrls,
                      paymentData,
                    ),
                  )
                }
                default: {
                  // eslint-disable-next-line @typescript-eslint/no-unused-vars
                  const _: never = submissionData
                  return errAsync(new InvalidSubmissionTypeError())
                }
              }
            })
          })
          .andThen((dto) =>
            // Step 6: Mark it if it did not reach Tables, if that is on.
            markNotSent(form, [dto], () => submissionId, req.growthbook),
          )
      })
      .map(([responseData]) => {
        logger.info({
          message: 'Get encrypted response using submissionId success',
          meta: logMeta,
        })
        return res.json(responseData)
      })
      .mapErr((error) => {
        logger.error({
          message: 'Failure retrieving encrypted submission response',
          meta: logMeta,
          error,
        })
        const { statusCode, ...errorResponse } = mapRouteError(error)
        return res.status(statusCode).json(buildErrorDto(errorResponse))
      })
  )
}

// Validates that the ending date >= starting date
const validateStreamEncryptedResponsesParams = celebrate({
  [Segments.QUERY]: Joi.object()
    .keys({
      startDate: Joi.date().format('YYYY-MM-DD').raw(),
      endDate: Joi.date().format('YYYY-MM-DD').min(Joi.ref('startDate')).raw(),
      downloadAttachments: Joi.boolean().default(false),
      isSortByLatest: Joi.boolean().default(false),
      limit: Joi.number().integer().min(1).optional(),
      before: Joi.date().iso().raw().optional(),
    })
    .and('startDate', 'endDate'),
})

/**
 * Handler for GET /:formId([a-fA-F0-9]{24})/submissions/download
 * NOTE: This is exported solely for testing
 * Streams and downloads for GET /:formId([a-fA-F0-9]{24})/adminform/submissions/download
 * @security session
 *
 * @returns 200 with stream of encrypted responses
 * @returns 400 if form is not an encrypt mode form
 * @returns 400 if req.query.startDate or req.query.endDate is malformed
 * @returns 403 when user does not have read permissions for form
 * @returns 404 when form cannot be found
 * @returns 410 when form is archived
 * @returns 422 when user in session cannot be retrieved from the database
 * @returns 500 if any errors occurs in stream pipeline or error retrieving form
 */
export const streamEncryptedResponses: ControllerHandler<
  { formId: string },
  unknown,
  unknown,
  {
    startDate?: string
    endDate?: string
    downloadAttachments: boolean
    isSortByLatest?: boolean
    limit?: number
    before?: string
  }
> = async (req, res) => {
  const sessionUserId = (req.session as AuthedSessionData).user._id
  const { formId } = req.params
  const { startDate, endDate, isSortByLatest, limit, before } = req.query

  const logMeta = {
    action: 'handleStreamEncryptedResponses',
    ...createReqMeta(req),
    formId,
    sessionUserId,
  }

  logger.info({
    message: 'Stream encrypted responses start',
    meta: logMeta,
  })

  // Step 1: Retrieve currently logged in user.
  const cursorResult = await getPopulatedUserById(sessionUserId)
    .andThen((user) =>
      // Step 2: Check whether user has read permissions to form
      getFormAfterPermissionChecks({
        user,
        formId,
        level: PermissionLevel.Read,
      }),
    )
    // Step 3: Check whether form is encrypt or multirespondent mode.
    .andThen(checkFormIsEncryptModeOrMultirespondent)
    // Step 4: Retrieve submissions cursor.
    .andThen((form) =>
      getSubmissionCursor(
        form.responseMode,
        formId,
        {
          startDate,
          endDate,
          before,
        },
        isSortByLatest,
        limit,
      ),
    )

  if (cursorResult.isErr()) {
    logger.error({
      message: 'Error occurred whilst retrieving submission cursor',
      meta: logMeta,
      error: cursorResult.error,
    })

    const { statusCode, ...errorResponse } = mapRouteError(cursorResult.error)
    return res.status(statusCode).json(buildErrorDto(errorResponse))
  }

  const cursor = cursorResult.value

  cursor
    .on('error', (error) => {
      logger.error({
        message: 'Error streaming submissions from database',
        meta: logMeta,
        error,
      })
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        message: 'Error retrieving from database.',
        messageKey: i18nKey(
          ErrorPrefix.Submission,
          'exports.databaseRetrieval',
        ),
      })
    })
    .pipe(
      transformAttachmentMetaStream({
        enabled: req.query.downloadAttachments,
        urlValidDuration:
          (req.session?.cookie?.maxAge ?? config.cookieSettings?.maxAge ?? 0) /
          1000,
      }),
    )
    .pipe(addMrfMetadata())
    // TODO: Can we include this within the cursor query as aggregation pipeline
    // instead, so that we make one query to mongo rather than two.
    .pipe(addPaymentDataStream())
    .on('error', (error) => {
      logger.error({
        message: 'Error retrieving URL for attachments',
        meta: logMeta,
        error,
      })
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        message: 'Error retrieving URL for attachments',
        messageKey: i18nKey(ErrorPrefix.Submission, 'exports.attachmentUrls'),
      })
    })
    // If you call JSONStream.stringify(false) the elements will only be
    // seperated by a newline.
    .pipe(JSONStream.stringify(false))
    .on('error', (error) => {
      logger.error({
        message: 'Error converting submissions to JSON',
        meta: logMeta,
        error,
      })
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        message: 'Error converting submissions to JSON',
        messageKey: i18nKey(ErrorPrefix.Submission, 'exports.jsonConversion'),
      })
    })
    .pipe(res.type('application/x-ndjson'))
    .on('error', (error) => {
      logger.error({
        message: 'Error writing submissions to HTTP stream',
        meta: logMeta,
        error,
      })
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        message: 'Error writing submissions to HTTP stream',
        messageKey: i18nKey(ErrorPrefix.Submission, 'exports.stream'),
      })
    })
    .on('close', () => {
      logger.info({
        message: 'Stream encrypted responses closed',
        meta: logMeta,
      })

      return res.end()
    })
}

// Handler for GET /:formId([a-fA-F0-9]{24})/submissions/download
export const handleStreamEncryptedResponses = [
  validateStreamEncryptedResponsesParams,
  streamEncryptedResponses,
] as ControllerHandler[]

/**
 * Handler for POST /:formId/submissions/get-s3-presigned-post-data
 * Used by handleGetS3PresignedPostData after joi validation
 * @returns 200 with array of presigned post data
 * @returns 400 if ids are not attachment fields of the form or total file size exceeds 20MB
 * @returns 404 if the form does not exist or is not public
 * @returns 410 if the form has been archived
 * @returns 500 if presigned post data cannot be retrieved or any other errors occur
 * Exported for testing
 */
export const getS3PresignedPostData: ControllerHandler<
  { formId: string },
  AttachmentPresignedPostDataMapType[] | ErrorDto,
  AttachmentSizeMapType[]
> = async (req, res) => {
  const { formId } = req.params
  const logMeta = {
    action: 'getS3PresignedPostData',
    formId,
    ...createReqMeta(req),
  }

  return FormService.retrieveFullFormById(formId)
    .andThen((form) => FormService.isFormPublic(form).map(() => form))
    .andThen((form) => getQuarantinePresignedPostData(form, req.body))
    .map((presignedUrls) => {
      logger.info({
        message: 'Successfully retrieved quarantine presigned post data.',
        meta: logMeta,
      })
      return res.status(StatusCodes.OK).send(presignedUrls)
    })
    .mapErr((error) => {
      logger.error({
        message: 'Failure getting quarantine presigned post data.',
        meta: logMeta,
        error,
      })
      const { statusCode, ...errorResponse } = mapRouteError(error)
      return res.status(statusCode).send({
        ...buildErrorDto(errorResponse),
      })
    })
}

/**
 * Custom validation function for Joi to validate that the sum of 'size' in the array of objects
 * is less than or equal to total file size limit (20MB).
 */
const validateFileSizeSum = (
  value: { size: number }[],
  helpers: { error: (arg0: string) => null },
) => {
  const sum = value.reduce((acc, curr) => acc + curr.size, 0)

  if (sum <= fileSizeLimitBytes(FormResponseMode.Encrypt)) {
    return value // Return the validated value if the sum of 'size' is less than or equal to limit
  } else {
    return helpers.error('size.limit') // Return an error if the sum of 'size' is greater than limit
  }
}

// Handler for POST /:formId/submissions/storage/get-s3-presigned-post-data
export const handleGetS3PresignedPostData = [
  celebrate({
    [Segments.BODY]: Joi.array().max(MAX_PRESIGNED_POST_ATTACHMENTS),
  }),
  celebrate({
    [Segments.BODY]: Joi.array()
      .items(
        Joi.object().keys({
          id: BaseJoi.string()
            .custom((id: string, helpers) =>
              isValidAttachmentId(id) ? id : helpers.error('any.invalid'),
            )
            .required(),
          size: Joi.number()
            .integer()
            .min(1)
            .max(fileSizeLimitBytes(FormResponseMode.Encrypt)) // Max attachment size is 20MB
            .required(),
        }),
      )
      .unique('id') // IDs of each array item should be unique
      .custom(validateFileSizeSum, 'Custom validation for total file size') // Custom validation to check for total file size
      .messages({
        'size.limit': `Total file size exceeds ${fileSizeLimit(
          FormResponseMode.Encrypt,
        )}MB`, // Custom error message for total file size
        'array.unique': 'Duplicate id(s) found', // Custom error message for duplicate IDs
      }),
  }),
  getS3PresignedPostData,
] as ControllerHandler[]
