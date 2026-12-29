import { StatusCodes } from 'http-status-codes'
import { isUndefined, mapValues, omitBy } from 'lodash'

import {
  API_BASE_URL,
  getClientVersionHeader,
  getTranslatedBackendMessage,
  HttpError,
} from '~services/ApiService'

import { ADMIN_FORM_ENDPOINT } from '~features/admin-form/common/AdminViewFormService'
import { fetchWithCloudflareChallenge } from '~features/turnstile/handleCloudflareChallenge'

import { ndjsonStream } from './utils/ndjsonStream'

export type EncryptedResponsesStreamParams = {
  startDate?: string
  endDate?: string
  downloadAttachments: boolean
  isSortByLatest?: boolean
  limit?: number
  before?: string
}

const generateDownloadUrl = (
  formId: string,
  params: EncryptedResponsesStreamParams,
) => {
  if (!params.startDate || !params.endDate) {
    delete params.startDate
    delete params.endDate
  }

  // Stringify all values in params.
  const uriEncodedParams = new URLSearchParams(
    mapValues(omitBy(params, isUndefined), String),
  )
  return `${API_BASE_URL}${ADMIN_FORM_ENDPOINT}/${formId}/submissions/download?${uriEncodedParams}`
}

const toDownloadError = async (response: Response): Promise<HttpError> => {
  const { status, statusText } = response
  if (status === StatusCodes.TOO_MANY_REQUESTS) {
    return new HttpError('Please try again later.', status)
  }
  const body: unknown = await response.json().catch(() => undefined)
  return new HttpError(
    getTranslatedBackendMessage(body) ?? (statusText || `Error: ${status}`),
    status,
  )
}

export const getEncryptedResponsesStream = async (
  formId: string,
  params: EncryptedResponsesStreamParams,
  abortController?: AbortController,
) => {
  // Unable to use axios for streams, and thus using native fetch instead.
  const url = generateDownloadUrl(formId, params)
  const response = await fetchWithCloudflareChallenge(url, {
    signal: abortController?.signal,
    headers: getClientVersionHeader(url),
  })
  if (!response.ok) throw await toDownloadError(response)
  return ndjsonStream(response.body)
}
