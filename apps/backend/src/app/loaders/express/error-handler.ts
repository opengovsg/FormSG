import axios from 'axios'
import { CelebrateError, isCelebrateError } from 'celebrate'
import { ErrorRequestHandler, RequestHandler } from 'express'
import { HttpError, isHttpError } from 'http-errors'
import { getReasonPhrase, StatusCodes } from 'http-status-codes'
import escape from 'lodash/escape'
import get from 'lodash/get'
import { types } from 'util'

import config from '../../config/config'
import { createLoggerWithLabel } from '../../config/logger'
import { buildErrorDto, getCelebrateErrorI18n } from '../../utils/i18n-error'
import { createReqMeta } from '../../utils/request'

const logger = createLoggerWithLabel(module)

const buildCelebrateErrorResponse = (error: CelebrateError) => {
  const i18nError = [...error.details.values()]
    .flatMap((validationError) => validationError.details)
    .map((detail) => {
      const { messageKey, messageParams } = getCelebrateErrorI18n(detail)
      return buildErrorDto({
        errorMessage: detail.message,
        errorMessageKey: messageKey,
        errorMessageParams: messageParams,
      })
    })
    .find((detail) => detail.messageKey)

  const validation = Object.fromEntries(
    [...error.details.entries()].map(([segment, joiError]) => [
      segment,
      {
        source: segment,
        keys: joiError.details.map((detail) => escape(detail.path.join('.'))),
        message: joiError.message,
      },
    ]),
  )

  return {
    statusCode: StatusCodes.BAD_REQUEST,
    error: getReasonPhrase(StatusCodes.BAD_REQUEST),
    message: error.message,
    validation,
    ...i18nError,
  }
}

const isBodyParserError = (
  err: unknown,
): err is HttpError & { type: string } => {
  return isHttpError(err) && 'type' in err
}

const isHTTPLikeError = (
  err: unknown,
): err is Error & { statusCode: number } => {
  return types.isNativeError(err) && 'statusCode' in err
}

// If static no middleware responded
export const catchNonExistentStaticRoutesMiddleware: RequestHandler = async (
  req,
  res,
) => {
  // Attempt to fetch from s3 bucket

  try {
    const path = req.originalUrl.split(/[?#]/)[0] // drop (potential) query and hash, since they're not involved in traversal

    if (/\.\.[/\\]/.test(path)) {
      // Path contains traversal token(s), we do not expect or allow that
      // Should we return a 400?
      throw new Error('Non-redirectable URL')
    }

    const { data, status, headers } = await axios.get(
      `${config.aws.staticAssetsBucketUrl}${req.originalUrl}`,
      {
        responseType: 'stream',
      },
    )
    // If get request succeeds pipe the data back
    logger.info({
      message: 'Serving static asset from S3',
      meta: {
        action: 'catchNonExistentStaticRoutesMiddleware',
        ...createReqMeta(req),
      },
    })
    res.status(status)
    res.set(headers)
    data.pipe(res)
  } catch (err) {
    // Else return 404
    logger.error({
      message: 'Static asset not found in S3',
      meta: {
        action: 'catchNonExistentStaticRoutesMiddleware',
        ...createReqMeta(req),
      },
      // Log original error returned from s3
      error: err,
    })
    res.sendStatus(StatusCodes.NOT_FOUND)
  }
}

export const genericErrorHandlerMiddleware: ErrorRequestHandler = (
  err,
  req,
  res,
  next,
) => {
  // If headers have already been sent, don't send again
  if (res.headersSent) {
    logger.error({
      message: 'Error after response was sent',
      meta: {
        action: 'genericErrorHandlerMiddleware',
        ...createReqMeta(req),
      },
      error: err,
    })
    return
  }

  // If the error object doesn't exists
  if (!err) {
    return next()
  } else {
    const genericErrorMessage =
      'Apologies, something odd happened. Please try again later!'

    const log_meta = {
      action: 'genericErrorHandlerMiddleware',
      // formId is only present for Joi validated routes that require it
      formId: get(req, 'form._id', null),
      ...createReqMeta(req),
    }

    // Error page
    if (isCelebrateError(err)) {
      logger.error({
        message: 'Joi validation error',
        meta: {
          ...log_meta,
          details: Object.fromEntries(err.details),
        },
        error: err,
      })
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json(buildCelebrateErrorResponse(err))
    }

    if (isBodyParserError(err)) {
      logger.error({
        message: 'Body parser error',
        meta: {
          ...log_meta,
          details: {
            type: err.type,
            message: err.message,
          },
        },
        error: err,
      })
      if (err.expose) {
        return res
          .status(err.status)
          .json({ message: err.message ?? genericErrorMessage })
      }
      return res.status(err.status).json({ message: genericErrorMessage })
    }

    if (isHTTPLikeError(err)) {
      logger.error({
        message: `HTTP Error ${err.statusCode}`,
        meta: {
          ...log_meta,
          details: {
            message: err.message,
          },
        },
        error: err,
      })
      return res.status(err.statusCode).json({ message: err.message })
    }

    // Unknown errors
    logger.error({
      message: 'Unknown error',
      meta: {
        ...log_meta,
        details: {
          message: err.message,
        },
      },
      error: err,
    })
    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: genericErrorMessage })
  }
}

export const errorHandlerMiddlewares = (): (
  | ErrorRequestHandler
  | RequestHandler
)[] => [genericErrorHandlerMiddleware, catchNonExistentStaticRoutesMiddleware]
