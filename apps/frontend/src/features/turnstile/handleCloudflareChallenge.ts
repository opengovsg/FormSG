import { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios'

import { ApiService } from '~services/ApiService'

import TurnstileChallengeService from './TurnstileChallengeService'

const UNSUCCESSFUL_CHALLENGE_MESSAGE =
  'Your verification was unsuccessful due to security reasons. Please try again.'

type ReplayableRequestConfig = AxiosRequestConfig & {
  isChallengeReplay?: boolean
}

export const checkIsCloudflareChallengeError = (
  response: Pick<AxiosResponse, 'status' | 'headers'>,
) => {
  return (
    response &&
    response.status === 403 &&
    response.headers['server'] === 'cloudflare' &&
    response.headers['cf-mitigated'] &&
    response.headers['cf-ray']
  )
}

/**
 * Waits for the user to pass the challenge popup, which is shared by every
 * request waiting at the same time.
 *
 * @param signal stops the wait when aborted
 * @throws if the challenge is failed, closed, cannot load, or is aborted
 */
const waitForChallenge = (signal?: AbortSignal | null) =>
  new Promise<void>((resolve, reject) => {
    const rejectAborted = () => reject(signal?.reason)
    if (signal?.aborted) {
      rejectAborted()
      return
    }
    signal?.addEventListener('abort', rejectAborted, { once: true })

    TurnstileChallengeService.issueChallenge({
      onSuccess: () => resolve(),
      onError: () => reject(new Error(UNSUCCESSFUL_CHALLENGE_MESSAGE)),
      onClose: () =>
        reject(
          new Error(
            'You must complete the security verification to continue. Please try again.',
          ),
        ),
      onLoadingError: () =>
        reject(
          new Error(
            'The security verification failed to load. Please try again.',
          ),
        ),
    })
  })

export const handleCloudflareChallengeError = async (error: AxiosError) => {
  const originalRequestConfig: ReplayableRequestConfig | undefined =
    error.config
  if (!originalRequestConfig) {
    throw new Error('Something went wrong. Please try again.')
  }
  // A popup can pass without user interaction, so replaying more than once
  // could loop forever.
  if (originalRequestConfig.isChallengeReplay) {
    throw new Error(UNSUCCESSFUL_CHALLENGE_MESSAGE)
  }

  await waitForChallenge()
  const requestConfigToReplay: ReplayableRequestConfig = {
    ...originalRequestConfig,
    isChallengeReplay: true,
  }
  return ApiService.request(requestConfigToReplay)
}

/**
 * Native `fetch` for responses axios cannot handle, such as streams. A
 * challenged request is sent again once the user passes the challenge.
 *
 * @throws if the challenge is not passed, or the retry is challenged again
 */
export const fetchWithCloudflareChallenge = async (
  url: string,
  init: RequestInit,
): Promise<Response> => {
  const isChallenged = ({ status, headers }: Response) =>
    checkIsCloudflareChallengeError({
      status,
      headers: Object.fromEntries(headers),
    })

  const response = await fetch(url, init)
  if (!isChallenged(response)) return response

  await waitForChallenge(init.signal)
  const retriedResponse = await fetch(url, init)
  if (isChallenged(retriedResponse)) {
    throw new Error(UNSUCCESSFUL_CHALLENGE_MESSAGE)
  }
  return retriedResponse
}
