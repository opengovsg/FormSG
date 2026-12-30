import { afterEach, describe, expect, it, vi } from 'vitest'

describe('initial brand choice', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.resetModules()
    sessionStorage.removeItem('formsg.brand-review')
    history.replaceState(null, '', '/')
  })

  it.each([true, false, undefined, 'true', 1, null])(
    'uses only the injected boolean for %p',
    async (value) => {
      vi.stubEnv('VITE_BRAND_REFRESH', 'true')
      vi.stubGlobal('__ENV__', { brandRefresh: value })
      history.replaceState(null, '', '/?brand=new')
      sessionStorage.setItem('formsg.brand-review', 'new')
      const { env } = await import('./env')
      expect(env.brandRefresh).toBe(value === true)
      vi.stubGlobal('__ENV__', { brandRefresh: value !== true })
      history.pushState(null, '', '/login?brand=old')
      expect((await import('./env')).env.brandRefresh).toBe(value === true)
    },
  )

  it.each([
    [true, 'true', true],
    [true, 'false', false],
    [false, 'true', false],
  ] as const)(
    'allows opt-in only without injection in dev (%s, %s)',
    async (dev, optIn, expected) => {
      vi.stubGlobal('__ENV__', undefined)
      vi.stubEnv('DEV', dev)
      vi.stubEnv('VITE_BRAND_REFRESH', optIn)
      expect((await import('./env')).env.brandRefresh).toBe(expected)
    },
  )
})
