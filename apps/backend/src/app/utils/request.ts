import { Request } from 'express'
import { X_FORMSG_CLIENT_VERSION } from 'formsg-shared/constants'

export const LOAD_TEST_BYPASS_HEADER = 'x-load-test-key'

type ReqMeta = {
  ip: ReturnType<typeof getRequestIp>
  trace: ReturnType<typeof getTrace>
  clientVersion: ReturnType<typeof getClientVersion>
  url: string
  urlWithQueryParams: string
  headers: Request['headers']
}

/**
 * Typing for a request that is loosely typed.
 * Should be used solely in `utils/request.ts` as the types are not being used
 * to generate request metas.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type LooseRequest = Request<any, any, any, any>

export const getRequestIp = <R extends LooseRequest>(req: R): string => {
  // Resolved from X-Forwarded-For per the `trust proxy` setting
  return req.ip
}

export const getTrace = <R extends LooseRequest>(
  req: R,
): string | undefined => {
  return req.get('cf-ray') ?? req.id // trace using cloudflare cf-ray header, with x-request-id header as backup
}

export const getClientVersion = <R extends LooseRequest>(
  req: R,
): string | undefined => {
  return req.get(X_FORMSG_CLIENT_VERSION)
}

const SECRET_QUERY_PARAMS = ['key', 'token', 'stepToken', 'code'] as const
const REDACTED = 'REDACTED'

const SECRET_QUERY_PARAM_REGEX = new RegExp(
  `([?&](?:${SECRET_QUERY_PARAMS.join('|')})=)[^&#\\s]*`,
  'gi',
)

export const maskSecretQueryParams = (url: string): string =>
  typeof url === 'string'
    ? url.replace(SECRET_QUERY_PARAM_REGEX, `$1${REDACTED}`)
    : url

export const maskSecretQueryValues = <T>(query: T): T => {
  if (!query || typeof query !== 'object') {
    return query
  }
  const masked = { ...query } as Record<string, unknown>
  for (const param of SECRET_QUERY_PARAMS) {
    if (param in masked) {
      masked[param] = REDACTED
    }
  }
  return masked as T
}

export const maskRefererHeaders = (
  headers: ReqMeta['headers'],
): ReqMeta['headers'] => {
  if (typeof headers?.referer !== 'string') {
    return headers
  }
  return { ...headers, referer: maskSecretQueryParams(headers.referer) }
}

const redactLoadTestKey = (headers: ReqMeta['headers']): ReqMeta['headers'] =>
  headers?.[LOAD_TEST_BYPASS_HEADER]
    ? { ...headers, [LOAD_TEST_BYPASS_HEADER]: '[redacted]' }
    : headers

export const createReqMeta = <R extends LooseRequest>(req: R): ReqMeta => {
  return {
    ip: getRequestIp(req),
    trace: getTrace(req), // trace using cloudflare cf-ray header, with x-request-id header as backup
    clientVersion: getClientVersion(req),
    url: req.baseUrl + req.path,
    urlWithQueryParams: maskSecretQueryParams(req.originalUrl),
    headers: redactLoadTestKey(maskRefererHeaders(req.headers)),
  }
}
