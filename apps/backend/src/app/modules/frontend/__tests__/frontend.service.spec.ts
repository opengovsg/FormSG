import { GrowthBook } from '@growthbook/growthbook'
import { featureFlags } from 'formsg-shared/constants/feature-flags'

import { getEnvScriptHtml, getFrontendRuntimeEnv } from '../frontend.service'

describe('initial brand decision', () => {
  it.each([true, false, 'true', 1, null, undefined])(
    'injects only boolean true for %p',
    (value) => {
      const growthbook = new GrowthBook({
        features:
          value === undefined
            ? {}
            : {
                [featureFlags.brandRefresh]: { defaultValue: value },
              },
      })
      const html = getEnvScriptHtml({ growthbook, nonce: 'test' })
      expect(html).toContain('<script nonce="test">window.__ENV__=')
      expect(html).toContain(`"brandRefresh":${value === true}`)
      growthbook.destroy()
    },
  )

  it('falls back when the client is absent or brand evaluation fails', () => {
    expect(getFrontendRuntimeEnv().brandRefresh).toBe(false)
    const growthbook = new GrowthBook()
    jest
      .spyOn(growthbook, 'getFeatureValue')
      .mockImplementation((key, fallback) => {
        if (key === featureFlags.brandRefresh) throw new Error('unavailable')
        return fallback
      })
    expect(getFrontendRuntimeEnv(growthbook).brandRefresh).toBe(false)
    growthbook.destroy()
  })
})
