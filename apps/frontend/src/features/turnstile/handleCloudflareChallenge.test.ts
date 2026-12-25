import { AxiosError } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'

import i18n from '~/i18n/i18n'

import { handleCloudflareChallengeError } from './handleCloudflareChallenge'
import TurnstileChallengeService from './TurnstileChallengeService'

type Callbacks = Parameters<typeof TurnstileChallengeService.issueChallenge>[1]

const failChallengeWith = (callback: keyof Callbacks) => {
  vi.spyOn(TurnstileChallengeService, 'issueChallenge').mockImplementation(
    async (_config, callbacks) => {
      callbacks[callback](null)
    },
  )
  return handleCloudflareChallengeError({ config: {} } as AxiosError)
}

describe('handleCloudflareChallengeError', () => {
  afterEach(async () => {
    vi.restoreAllMocks()
    await i18n.changeLanguage('en-SG')
  })

  it.each([
    [
      'onError' as const,
      'Your verification was unsuccessful due to security reasons. Please try again.',
    ],
    [
      'onClose' as const,
      'You must complete the security verification to continue. Please try again.',
    ],
    [
      'onLoadingError' as const,
      'The security verification failed to load. Please try again.',
    ],
  ])('rejects with the %s message', async (callback, message) => {
    await expect(failChallengeWith(callback)).rejects.toThrow(message)
  })

  it('uses the language selected when the error is created', async () => {
    i18n.addResource(
      'zh-SG',
      'translation',
      'features.turnstile.errors.closed',
      'translated',
    )
    await i18n.changeLanguage('zh-SG')

    await expect(failChallengeWith('onClose')).rejects.toThrow('translated')
  })
})
