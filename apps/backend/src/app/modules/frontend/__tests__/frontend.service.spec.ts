import { GrowthBook } from '@growthbook/growthbook'
import { featureFlags } from 'formsg-shared/constants/feature-flags'

import { getFrontendRuntimeEnv, injectFrontendEnv } from '../frontend.service'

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
      const html = injectFrontendEnv({
        html: `<link href="./favicon.svg"><link href="/manifest.json">
          <meta property="og:image" content="/static/images/__OG_IMAGE__">
          <meta name="twitter:image" content="/static/images/__OG_IMAGE__">
          <!-- __ENV_INJECTION__ -->`,
        growthbook,
        nonce: 'test',
      })
      expect(html).toContain(
        value === true ? '/brand/favicon.svg' : './favicon.svg',
      )
      expect(html).toContain(
        value === true ? '/brand/manifest.json' : '/manifest.json',
      )
      const imagePath = value === true ? '/brand' : '/static/images'
      expect(html.split(`content="${imagePath}/__OG_IMAGE__"`)).toHaveLength(3)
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
