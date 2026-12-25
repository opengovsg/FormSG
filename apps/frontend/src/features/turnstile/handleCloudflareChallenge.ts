import { AxiosError, AxiosResponse } from 'axios'
import i18next from 'i18next'

import { ApiService } from '~services/ApiService'

import TurnstileChallengeService from './TurnstileChallengeService'

export const checkIsCloudflareChallengeError = (response: AxiosResponse) => {
  return (
    response &&
    response.status === 403 &&
    response.headers['server'] === 'cloudflare' &&
    response.headers['cf-mitigated'] &&
    response.headers['cf-ray']
  )
}

export const handleCloudflareChallengeError = async (
  error: AxiosError | null,
) => {
  const originalRequestConfigToReplay = error ? { ...error.config } : null

  if (originalRequestConfigToReplay) {
    return await new Promise((resolve, reject) => {
      TurnstileChallengeService.issueChallenge(originalRequestConfigToReplay, {
        onSuccess: () => {
          if (originalRequestConfigToReplay) {
            return ApiService.request(originalRequestConfigToReplay)
              .then((response) => {
                resolve(response)
              })
              .catch((error) => {
                reject(error)
              })
          } else {
            reject(new Error(i18next.t('features.turnstile.errors.generic')))
          }
        },
        onError: () => {
          reject(new Error(i18next.t('features.turnstile.errors.unsuccessful')))
        },
        onClose: () => {
          reject(new Error(i18next.t('features.turnstile.errors.closed')))
        },
        onLoadingError: () => {
          reject(
            new Error(i18next.t('features.turnstile.errors.loadingFailed')),
          )
        },
      })
    })
  }
  return new Error(i18next.t('features.turnstile.errors.generic'))
}
