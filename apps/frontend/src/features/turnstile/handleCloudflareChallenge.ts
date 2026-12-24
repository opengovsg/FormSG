import { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios'

import { ApiService } from '~services/ApiService'

import TurnstileChallengeService from './TurnstileChallengeService'

const UNSUCCESSFUL_CHALLENGE_MESSAGE =
  'Your verification was unsuccessful due to security reasons. Please try again.'

type ReplayableRequestConfig = AxiosRequestConfig & {
  isChallengeReplay?: boolean
}

export const checkIsCloudflareChallengeError = (response: AxiosResponse) => {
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
 * @throws if the challenge is failed, closed, or cannot load
 */
const waitForChallenge = () =>
  new Promise<void>((resolve, reject) => {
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
