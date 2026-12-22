import { celebrate, Joi, Segments } from 'celebrate'
import { NextFunction } from 'express'
import {
  BasicField,
  FormAuthType,
  FormResponseMode,
  isPaymentsProducts,
} from 'formsg-shared/types'
import { isLoginIdentityField } from 'formsg-shared/utils/login-identity'
import { StatusCodes } from 'http-status-codes'
import { err, ok, okAsync, Result } from 'neverthrow'

import { IPopulatedForm } from '../../../../types'
import {
  EncryptAttachmentResponse,
  EncryptFormFieldResponse,
  EncryptFormLoadedDto,
  ParsedClearAttachmentResponse,
  ParsedClearFormFieldResponse,
} from '../../../../types/api'
import { paymentConfig } from '../../../config/features/payment.config'
import formsgSdk from '../../../config/formsg-sdk'
import { createLoggerWithLabel } from '../../../config/logger'
import { ErrorPrefix, i18nKey } from '../../../utils/i18n/prefix'
import { createReqMeta } from '../../../utils/request'
import * as FeatureFlagService from '../../feature-flags/feature-flags.service'
import { JoiPaymentProduct } from '../../form/admin-form/admin-form.payments.constants'
import * as FormService from '../../form/form.service'
import { MyInfoService } from '../../myinfo/myinfo.service'
import { extractMyInfoLoginJwt } from '../../myinfo/myinfo.util'
import * as PaymentsService from '../../payments/payments.service'
import { filledInSchema } from '../../tables/tables.prefill.service'
import {
  addAttachmentFiles,
  getAttachmentFieldIds,
  getMultiAttachmentQuestionNumbers,
  scanAttachments,
  toEmailAttachments,
} from '../attachments'
import { IPopulatedStorageFormWithResponsesAndHash } from '../email-submission/email-submission.types'
import {
  checkLoginIdentityAnswers,
  getLoginIdentityValuesFromCookies,
  prefixLoginIdentityQuestions,
} from '../login-identity-answers'
import ParsedResponsesObject from '../ParsedResponsesObject.class'
import { sharedSubmissionParams } from '../submission.constants'
import { ProcessingError } from '../submission.errors'
import * as SubmissionService from '../submission.service'
import {
  getEncryptedAttachmentsMapFromAttachmentsMap,
  isAttachmentResponse,
  isQuarantinedAttachmentResponse,
  mapRouteError,
  sendRouteError,
} from '../submission.utils'

import {
  EncryptedPayloadExistsError,
  FormsgReqBodyExistsError,
} from './encrypt-submission.errors'
import { checkFormIsEncryptMode } from './encrypt-submission.service'
import {
  CreateFormsgAndRetrieveFormMiddlewareHandlerRequest,
  CreateFormsgAndRetrieveFormMiddlewareHandlerType,
  EncryptSubmissionMiddlewareHandlerRequest,
  EncryptSubmissionMiddlewareHandlerType,
  StorageSubmissionMiddlewareHandlerRequest,
  StorageSubmissionMiddlewareHandlerType,
  ValidateSubmissionMiddlewareHandlerRequest,
} from './encrypt-submission.types'
import {
  formatMyInfoStorageResponseData,
  omitResponseKeys,
} from './encrypt-submission.utils'
import IncomingEncryptSubmission from './IncomingEncryptSubmission.class'

const logger = createLoggerWithLabel(module)

const JoiInt = Joi.number().integer()
/**
 * Celebrate middleware for verifying shape of encrypted submission
 */
export const validateEncryptSubmissionParams = celebrate({
  [Segments.BODY]: Joi.object({
    responses: Joi.array()
      .items(
        Joi.object().keys({
          _id: Joi.string().required(),
          answer: Joi.string().allow('').required(),
          fieldType: Joi.string()
            .required()
            .valid(...Object.values(BasicField)),
          signature: Joi.string().allow(''),
        }),
      )
      .required(),
    encryptedContent: Joi.string()
      .custom((value, helpers) => {
        const parts = String(value).split(/;|:/)
        if (
          parts.length !== 3 ||
          parts[0].length !== 44 || // public key
          parts[1].length !== 32 || // nonce
          !parts.every((part) => Joi.string().base64().validate(part))
        ) {
          return helpers.message({ custom: 'Invalid encryptedContent.' })
        }
        return value
      }, 'encryptedContent')
      .required(),
    attachments: Joi.object()
      .pattern(
        /^[a-fA-F0-9]{24}$/,
        Joi.object().keys({
          encryptedFile: Joi.object()
            .keys({
              binary: Joi.string().required(),
              nonce: Joi.string().required(),
              submissionPublicKey: Joi.string().required(),
            })
            .required(),
        }),
      )
      .optional(),
    paymentProducts: Joi.array().items(
      Joi.object().keys({
        data: JoiPaymentProduct.required(),
        selected: Joi.boolean(),
        quantity: JoiInt.positive().required(),
      }),
    ),
    paymentReceiptEmail: Joi.string(),
    payments: Joi.object({
      amount_cents: Joi.number()
        .integer()
        .positive()
        .min(paymentConfig.minPaymentAmountCents)
        .max(paymentConfig.maxPaymentAmountCents),
    }),
    version: Joi.number().required(),
    responseMetadata: Joi.object({
      responseTimeMs: Joi.number(),
      numVisibleFields: Joi.number(),
    }),
    /**
     * @deprecated unused key, but frontend may still send it.
     */
    isPreview: Joi.boolean(),
  }),
})

/**
 * Celebrate middleware for verifying shape of encrypted submission
 */
export const validateStorageSubmissionParams = celebrate({
  [Segments.BODY]: Joi.object({
    ...sharedSubmissionParams,
    responses: sharedSubmissionParams.responses.unique('_id'),
    paymentProducts: Joi.array().items(
      Joi.object().keys({
        data: JoiPaymentProduct.required(),
        selected: Joi.boolean(),
        quantity: JoiInt.positive().required(),
      }),
    ),
    paymentReceiptEmail: Joi.string(),
    payments: Joi.object({
      amount_cents: Joi.number()
        .integer()
        .positive()
        .max(paymentConfig.maxPaymentAmountCents),
    }),
    respondentEmails: Joi.array().items(Joi.string()),
    version: Joi.number().required(),
    tablesPrefill: filledInSchema,
  }),
})

const collectAttachmentResponses = (
  responses: ParsedClearFormFieldResponse[],
  form: IPopulatedForm,
): Result<ParsedClearAttachmentResponse[], ProcessingError> => {
  const attachmentFieldIds = getAttachmentFieldIds(form)
  const seen = new Set<string>()
  const attachmentResponses: ParsedClearAttachmentResponse[] = []
  for (const response of responses) {
    if (!isQuarantinedAttachmentResponse(response)) continue
    if (!attachmentFieldIds.has(response._id)) {
      return err(
        new ProcessingError(
          'Attachment response does not match an attachment field',
        ),
      )
    }
    if (seen.has(response._id)) {
      return err(new ProcessingError('Duplicate attachment response'))
    }
    seen.add(response._id)
    attachmentResponses.push(response)
  }
  return ok(attachmentResponses)
}

/**
 * Scan attachments on quarantine bucket and retrieve attachments from the clean bucket.
 */
export const scanAndRetrieveAttachments = async (
  req: StorageSubmissionMiddlewareHandlerRequest,
  res: Parameters<StorageSubmissionMiddlewareHandlerType>[1],
  next: NextFunction,
) => {
  const formDef = req.formsg.formDef
  const logMeta = {
    action: 'scanAndRetrieveAttachments',
    ...createReqMeta(req),
    formId: String(formDef._id),
  }

  const attachmentResponsesResult = collectAttachmentResponses(
    req.body.responses,
    formDef,
  )
  if (attachmentResponsesResult.isErr()) {
    logger.error({
      message: 'Rejected attachment responses before scanning',
      meta: logMeta,
      error: attachmentResponsesResult.error,
    })
    return sendRouteError(res, mapRouteError(attachmentResponsesResult.error))
  }

  const scanAndRetrieveFilesResult = await scanAttachments(
    attachmentResponsesResult.value,
    (response) =>
      SubmissionService.triggerGuardDutyScanThenDownloadCleanFileChain(
        response,
        String(formDef._id),
      ),
  )

  if (scanAndRetrieveFilesResult.isErr()) {
    logger.error({
      message: 'Error scanning and downloading clean attachments',
      meta: logMeta,
      error: scanAndRetrieveFilesResult.error,
    })

    return sendRouteError(res, mapRouteError(scanAndRetrieveFilesResult.error))
  }

  logger.info({
    message: 'Successfully scanned and downloaded clean attachments',
    meta: logMeta,
  })

  const scanned = new Map(
    scanAndRetrieveFilesResult.value.map((response) => [
      response._id,
      response,
    ]),
  )
  req.body.responses = req.body.responses.map((response) =>
    isQuarantinedAttachmentResponse(response)
      ? (scanned.get(response._id) ?? response)
      : response,
  )

  return next()
}

/**
 * Middleware to validate payment content
 */
export const validatePaymentSubmission = async (
  req: ValidateSubmissionMiddlewareHandlerRequest,
  res: Parameters<EncryptSubmissionMiddlewareHandlerType>[1],
  next: NextFunction,
) => {
  const formDefDoc = req.formsg.formDef as IPopulatedForm

  const formDef = formDefDoc.toObject() // Convert to POJO

  const logMeta = {
    action: 'validatePaymentSubmission',
    formId: String(formDef._id),
    ...createReqMeta(req),
  }

  const formDefProducts = formDef?.payments_field?.products
  const submittedPaymentProducts = req.body.paymentProducts
  if (submittedPaymentProducts) {
    if (!isPaymentsProducts(formDefProducts)) {
      // Payment definition does not allow for payment by product

      logger.error({
        message: 'Invalid form definition for payment by product',
        meta: logMeta,
      })

      return sendRouteError(res, {
        statusCode: StatusCodes.BAD_REQUEST,
        errorMessage:
          'The payment settings in this form have been updated. Please refresh and try again.',
        errorMessageKey: i18nKey(
          ErrorPrefix.Submission,
          'payment.settingsUpdated',
        ),
      })
    }
    return PaymentsService.validatePaymentProducts(
      formDefProducts,
      submittedPaymentProducts,
    )
      .map(() => next())
      .mapErr((error) => {
        logger.error({
          message: 'Error validating payment submission',
          meta: logMeta,
          error,
        })
        return sendRouteError(res, mapRouteError(error))
      })
  }
  return next()
}

/**
 * Validates storage submissions to the new endpoint (/api/v3/forms/:formId/submissions/storage).
 * This uses the same validators as email mode submissions.
 */
export const validateStorageSubmission = async (
  req: ValidateSubmissionMiddlewareHandlerRequest,
  res: Parameters<StorageSubmissionMiddlewareHandlerType>[1],
  next: NextFunction,
) => {
  const formDef = req.formsg.formDef
  let spcpSubmissionFailure: undefined | true

  const logMeta = {
    action: 'validateStorageSubmission',
    ...createReqMeta(req),
    formId: formDef._id.toString(),
  }

  // Validate submission
  return await SubmissionService.validateAttachments(
    req.body.responses,
    formDef.responseMode,
  )
    .andThen(() =>
      ParsedResponsesObject.parseResponses(formDef, req.body.responses),
    )
    .map((parsedResponses) => {
      const responses = [] as EncryptFormFieldResponse[]
      for (const response of parsedResponses.getAllResponses()) {
        // `isVisible` is being stripped out here. Why: https://github.com/opengovsg/FormSG/pull/6907
        if (response.isVisible) {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { isVisible: _, ...rest } = response
          if (!isAttachmentResponse(rest)) responses.push(rest)
          else {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { filename: __, content: ___, ...restAttachments } = rest
            responses.push({
              ...restAttachments,
            } as EncryptAttachmentResponse)
          }
        }
      }
      req.formsg.filteredResponses = responses
      return { parsedResponses, form: formDef }
    })
    .andThen(({ parsedResponses, form }) => {
      // Validate MyInfo responses
      const { authType } = form
      switch (authType) {
        case FormAuthType.MyInfo: {
          return extractMyInfoLoginJwt(req.cookies)
            .andThen(MyInfoService.verifyLoginJwt)
            .asyncAndThen(({ uinFin }) =>
              MyInfoService.fetchMyInfoHashes(uinFin, form._id)
                .andThen((hashes) =>
                  MyInfoService.checkMyInfoHashes(
                    parsedResponses.responses,
                    hashes,
                  ),
                )
                .map<IPopulatedStorageFormWithResponsesAndHash>(
                  (hashedFields) => ({
                    hashedFields,
                    parsedResponses,
                  }),
                ),
            )
            .mapErr((error) => {
              spcpSubmissionFailure = true
              logger.error({
                message: 'Error verifying MyInfo hashes',
                meta: logMeta,
                error,
              })
              return error
            })
        }
        default:
          return ok<IPopulatedStorageFormWithResponsesAndHash, never>({
            parsedResponses,
          })
      }
    })
    .andThen((result) => {
      // Login identity answers must match the login, like MyInfo answers.
      const formFields = formDef.form_fields ?? []
      if (!formFields.some(isLoginIdentityField)) return okAsync(result)
      const { responses } = result.parsedResponses
      return getLoginIdentityValuesFromCookies(formDef.authType, req.cookies)
        .andThen((values) =>
          checkLoginIdentityAnswers(
            formFields,
            (fieldId) => {
              const response = responses.find(({ _id }) => _id === fieldId)
              return response && 'answer' in response
                ? response.answer
                : undefined
            },
            values,
          ),
        )
        .map((verifiedFieldIds) => {
          prefixLoginIdentityQuestions(responses, formFields, verifiedFieldIds)
          return result
        })
        .mapErr((error) => {
          spcpSubmissionFailure = true
          logger.error({
            message: 'Error verifying login identity answers',
            meta: logMeta,
            error,
          })
          return error
        })
    })
    .map(({ parsedResponses, hashedFields }) => {
      const storageFormData = formatMyInfoStorageResponseData(
        parsedResponses.getAllResponses(),
        hashedFields,
      )
      req.body.responses = storageFormData
      return next()
    })
    .mapErr((error) => {
      logger.error({
        message: 'Error saving responses in req.body',
        meta: logMeta,
        error,
      })
      return sendRouteError(res, mapRouteError(error), {
        spcpSubmissionFailure,
      })
    })
}

/**
 * Encrypt submission content before saving to DB.
 */
export const encryptSubmission = async (
  req: StorageSubmissionMiddlewareHandlerRequest,
  res: Parameters<StorageSubmissionMiddlewareHandlerType>[1],
  next: NextFunction,
) => {
  const encryptedFormDef = req.formsg.encryptedFormDef
  const publicKey = encryptedFormDef.publicKey

  const attachmentsMap: Record<string, Buffer> = {}

  // Populate attachment map
  req.body.responses.filter(isAttachmentResponse).forEach((response) => {
    addAttachmentFiles(attachmentsMap, response._id, response.content)
  })

  const encryptedAttachments =
    await getEncryptedAttachmentsMapFromAttachmentsMap(
      attachmentsMap,
      publicKey,
      req.body.version,
    )

  // Autoreplies are sent after the submission has been saved in the DB,
  // but attachments are stripped here. To ensure that users receive their
  // attachments in the autoreply we keep the attachments in req.formsg
  if (req.formsg) {
    const questionNumbers = getMultiAttachmentQuestionNumbers(
      req.formsg.formDef,
      req.body.responses,
    )
    req.formsg.unencryptedAttachments = req.body.responses
      .filter(isAttachmentResponse)
      .flatMap((response) =>
        toEmailAttachments({
          filename: response.filename,
          content: response.content,
          fieldId: response._id,
          questionNumber: questionNumbers.get(response._id),
        }),
      )
  }

  const strippedBodyResponses = req.body.responses.map((response) => {
    if (isAttachmentResponse(response)) {
      return {
        ...response,
        filename: undefined,
        content: undefined, //Strip out attachment content
      }
    } else {
      return omitResponseKeys(response)
    }
  })

  const encryptedContent = formsgSdk.crypto.encrypt(
    strippedBodyResponses,
    publicKey,
  )

  req.formsg.encryptedPayload = {
    attachments: encryptedAttachments,
    responses: req.formsg.filteredResponses,
    encryptedContent,
    version: req.body.version,
    paymentProducts: req.body.paymentProducts,
    paymentReceiptEmail: req.body.paymentReceiptEmail,
    payments: req.body.payments,
  }

  return next()
}

/**
 * Moves encrypted payload present in req.body to req.formsg.encryptedPayload.
 * Should only be used for the old storage mode submission endpoint (/api/v3/forms/:formId/submissions/encrypt).
 */
export const moveEncryptedPayload = async (
  req: EncryptSubmissionMiddlewareHandlerRequest,
  res: Parameters<EncryptSubmissionMiddlewareHandlerType>[1],
  next: NextFunction,
) => {
  if (req.formsg.encryptedPayload) {
    return res.send(new EncryptedPayloadExistsError())
  }

  req.formsg.encryptedPayload = req.body
  return next()
}

/**
 * Validates mobile and email fields for storage submissions on the old endpoint.
 * Should only be used for the old storage mode submission endpoint (/api/v3/forms/:formId/submissions/encrypt).
 */
export const validateEncryptSubmission = async (
  req: EncryptSubmissionMiddlewareHandlerRequest,
  res: Parameters<EncryptSubmissionMiddlewareHandlerType>[1],
  next: NextFunction,
) => {
  const form = req.formsg.encryptedFormDef
  const responses = req.body.responses
  const encryptedContent = req.body.encryptedContent

  const logMeta = {
    action: 'validateEncryptSubmission',
    ...createReqMeta(req),
    formId: form._id.toString(),
  }

  const incomingSubmissionResult = IncomingEncryptSubmission.init(
    form,
    responses,
    encryptedContent,
  )
  if (incomingSubmissionResult.isErr()) {
    logger.error({
      message: 'Error in getting parsed responses for encrypt submission',
      meta: logMeta,
      error: incomingSubmissionResult.error,
    })
    return sendRouteError(res, mapRouteError(incomingSubmissionResult.error))
  }

  logger.info({
    message: 'Successfully parsed responses for encrypt submission',
    meta: logMeta,
  })

  req.formsg.filteredResponses = incomingSubmissionResult.value.responses

  return next()
}

/**
 * Creates formsg namespace in req.body and populates it with featureFlags, formDef and encryptedFormDef.
 */
export const createFormsgAndRetrieveForm = async (
  req: CreateFormsgAndRetrieveFormMiddlewareHandlerRequest,
  res: Parameters<CreateFormsgAndRetrieveFormMiddlewareHandlerType>[1],
  next: NextFunction,
) => {
  const { formId } = req.params

  const logMeta = {
    action: 'createFormsgAndRetrieveForm',
    ...createReqMeta(req),
    formId,
  }

  // Step 1: Create formsg namespace in req.body
  if (req.formsg) return res.send(new FormsgReqBodyExistsError())
  const formsg = {
    responseMode: FormResponseMode.Encrypt,
    respondentEmails: req.body.respondentEmails, // retrive and include respondent copy emails into formsg
  } as EncryptFormLoadedDto

  // Step 2: Retrieve feature flags
  const featureFlagsListResult = await FeatureFlagService.getEnabledFlags()

  if (featureFlagsListResult.isErr()) {
    logger.error({
      message: 'Error occurred whilst retrieving enabled feature flags',
      meta: logMeta,
      error: featureFlagsListResult.error,
    })
  } else {
    formsg.featureFlags = featureFlagsListResult.value
  }

  // Step 3a: Retrieve form
  const formResult = await FormService.retrieveFullFormById(formId)
  if (formResult.isErr()) {
    logger.warn({
      message: 'Failed to retrieve form from database',
      meta: logMeta,
      error: formResult.error,
    })
    return sendRouteError(res, mapRouteError(formResult.error))
  }

  // Step 3b: Set formsg.formDef in req.body
  const formDef = formResult.value
  formsg.formDef = formDef

  // Step 4a: Check if form is encrypt mode
  const checkFormIsEncryptModeResult = checkFormIsEncryptMode(formDef)
  if (checkFormIsEncryptModeResult.isErr()) {
    logger.error({
      message:
        'Trying to submit non-encrypt mode submission on encrypt-form submission endpoint',
      meta: logMeta,
    })
    return sendRouteError(
      res,
      mapRouteError(checkFormIsEncryptModeResult.error),
    )
  }

  // Step 4b: Set formsg.encryptedFormDef in req.body
  formsg.encryptedFormDef = checkFormIsEncryptModeResult.value

  // Step 5: Check if form has public key
  if (!formDef.publicKey) {
    logger.warn({
      message: 'Form does not have a public key',
      meta: logMeta,
    })
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: 'Form does not have a public key',
      messageKey: i18nKey(ErrorPrefix.Submission, 'missingPublicKey'),
    })
  }

  req.formsg = formsg
  return next()
}
