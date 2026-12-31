import expressWinston from 'express-winston'
import get from 'lodash/get'
import winston from 'winston'

import config from '../../config/config'
import { customFormat } from '../../config/logger'
import {
  getClientVersion,
  getRequestIp,
  getTrace,
  LOAD_TEST_BYPASS_HEADER,
  maskRefererHeaders,
  maskSecretQueryParams,
  maskSecretQueryValues,
} from '../../utils/request'

const LOGGER_LABEL = 'network'

const maskSecretsInMessage = winston.format((info) => {
  if (typeof info.message === 'string') {
    info.message = maskSecretQueryParams(info.message)
  }
  return info
})

type LogMeta = {
  clientIp: string
  userId: string
  contentLength?: string
  transactionId?: string
  trace?: string
  clientVersion?: string
  reactMigration?: {
    // TODO (#5826): Toggle to use fetch for submissions instead of axios. Remove once network error is resolved
    useFetchForSubmissions?: boolean
  }
}

const loggingMiddleware = () => {
  const expressLogger = expressWinston.logger({
    transports: [new winston.transports.Console()],
    format: winston.format.combine(
      winston.format.label({ label: LOGGER_LABEL }),
      winston.format.timestamp(),
      maskSecretsInMessage(),
      config.isDevOrTest
        ? winston.format.combine(winston.format.colorize(), customFormat)
        : winston.format.json(),
    ),
    expressFormat: true,
    // Set dynamic log level according to status codes
    level: function (req, res) {
      let level = ''
      if (res.statusCode >= 100) {
        level = 'info'
      }
      if (res.statusCode >= 400) {
        level = 'warn'
      }
      if (res.statusCode >= 500) {
        level = 'error'
      }
      return level
    },
    dynamicMeta: (req, res) => {
      const meta: LogMeta = {
        userId: get(req, 'session.user._id', ''),
        // Don't use ...createReqMeta(req) here because
        // headers and url are already in meta;
        // dynamicMeta is for additional information
        clientIp: getRequestIp(req),
        trace: getTrace(req),
      }

      const contentLength = res.get('content-length')
      const transactionId = req.params.transactionId
      const clientVersion = getClientVersion(req)

      if (contentLength) {
        meta.contentLength = contentLength
      }

      if (transactionId) {
        meta.transactionId = transactionId
      }

      if (clientVersion) {
        meta.clientVersion = clientVersion
      }

      // Temporary: cookies are blacklisted, but we to track the state of the rollout for this particular request
      meta.reactMigration = {
        // TODO (#5826): Toggle to use fetch for submissions instead of axios. Remove once network error is resolved
        useFetchForSubmissions: config.reactMigration.useFetchForSubmissions,
      }

      return meta
    },
    requestFilter: (req, propName) => {
      const value = get(req, propName)
      switch (propName) {
        case 'url':
        case 'originalUrl':
          return maskSecretQueryParams(value)
        case 'query':
          return maskSecretQueryValues(value)
        case 'headers':
          return maskRefererHeaders(value)
        default:
          return value
      }
    },
    headerBlacklist: ['cookie', 'authorization', LOAD_TEST_BYPASS_HEADER],
    ignoredRoutes: ['/'],
    skip: (req, res) => {
      // Skip if it's ELB-HealthChecker to avoid polluting logs
      const userAgent = req.get('user-agent') || ''
      if (userAgent.startsWith('ELB-HealthChecker')) return true

      const contentType = res.get('content-type') || ''
      // Do not skip if it's a server error starting with 5
      if (String(res.statusCode).startsWith('5')) return false

      // Skip if the returned response is not json or not text/html
      return !(
        contentType.startsWith('application/json') ||
        contentType.startsWith('text/html') ||
        contentType.startsWith('text/plain')
      )
    },
  })

  return expressLogger
}

export default loggingMiddleware
