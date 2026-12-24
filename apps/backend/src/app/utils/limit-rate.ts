import RateLimit, {
  Options as RateLimitOptions,
  RateLimitRequestHandler,
} from 'express-rate-limit'
import { StatusCodes } from 'http-status-codes'
import { merge } from 'lodash'

import { createLoggerWithLabel } from '../config/logger'

import { ErrorPrefix, i18nKey } from './i18n/prefix'
import { isLoadTestRequest } from './load-test'
import { createReqMeta } from './request'

const logger = createLoggerWithLabel(module)

/**
 * Returns a middleware which logs a message and returns 429 if the rate of requests
 * to an API endpoint exceeds a given rate.
 * @param options Custom options to be passed to RateLimit
 * @return Rate-limiting middleware
 */
export const limitRate = (
  options: Partial<RateLimitOptions> = {},
): RateLimitRequestHandler => {
  const defaultOptions: Partial<RateLimitOptions> = {
    // Change key name in `src/types/vendor/express.d.ts` if this property name is changed.
    requestPropertyName: 'rateLimit',
    windowMs: 60 * 1000, // Apply rate per-minute
    max: 1200,
    skip: (req) => isLoadTestRequest(req),
    handler: (req, res) => {
      logger.warn({
        message: 'Rate limit exceeded',
        meta: {
          action: 'limitRate',
          ...createReqMeta(req),
          method: req.method,
          rateLimitInfo: req.rateLimit,
        },
      })
      return res.status(StatusCodes.TOO_MANY_REQUESTS).json({
        message:
          'We are experiencing a temporary issue. Please try again in one minute.',
        messageKey: i18nKey(ErrorPrefix.Common, 'rateLimited'),
      })
    },
  }
  return RateLimit(merge(defaultOptions, options))
}
