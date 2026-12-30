import express from 'express'
import { IncomingMessage, ServerResponse } from 'http'
import { Socket } from 'net'

import config from 'src/app/config/config'

import { CSP_CORE_DIRECTIVES } from '../constants'
import helmetMiddlewares from '../helmet'

describe('helmetMiddlewares', () => {
  const isDevOrTest = config.isDevOrTest

  afterEach(() => {
    config.isDevOrTest = isDevOrTest
  })

  const responseFor = (protocol: 'http' | 'https') => {
    const req = new IncomingMessage(new Socket())
    req.url = '/'
    req.method = 'GET'
    req.headers['x-forwarded-proto'] = protocol
    const res = new ServerResponse(req)
    const app = express().set('trust proxy', 1).use(helmetMiddlewares())
    return new Promise<express.Response>((resolve) => {
      app.get('/', (_req, response) => resolve(response))
      app(req, res)
    })
  }

  const expectCorePolicy = (res: express.Response) => {
    const directives = String(res.getHeader('Content-Security-Policy'))
      .split(';')
      .map((part) => part.trim().split(/\s+/))
    const sources = (name: string) =>
      directives.find(([directive]) => directive === name)?.slice(1)

    expect(sources('default-src')).toEqual(["'self'"])
    expect(sources('object-src')).toEqual(["'none'"])
    expect(res.locals.nonce).toBeTruthy()
    expect(sources('script-src')).toContain(`'nonce-${res.locals.nonce}'`)
    expect(sources('frame-ancestors')).toContain('*')
    expect(sources('frame-src')).toContain('https://js.stripe.com/')
    expect(sources('connect-src')).toContain(config.aws.attachmentBucketUrl)
    expect(sources('img-src')).toContain('blob:')
    expect(sources('worker-src')).toContain('blob:')
    expect(sources('style-src')).toContain('https://www.gstatic.com/charts/')
    expect(sources('font-src')).toContain('https://fonts.gstatic.com/')

    // Fails when helmet.ts drops, loosens or adds a source or directive.
    const coreDirectives = Object.entries(CSP_CORE_DIRECTIVES).map(
      ([name, values]) => [
        name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`),
        ...values.map((value) =>
          typeof value === 'function' ? `'nonce-${res.locals.nonce}'` : value,
        ),
      ],
    )
    const helmetDefaults = [
      ['default-src', "'self'"],
      ['base-uri', "'self'"],
      ['form-action', "'self'"],
      ['object-src', "'none'"],
      ['script-src-attr', "'none'"],
    ]
    expect(
      directives
        .filter(([name]) => name !== 'upgrade-insecure-requests')
        .sort(),
    ).toEqual([...coreDirectives, ...helmetDefaults].sort())
  }

  it('sets security headers and includes the response nonce in the script policy', async () => {
    config.isDevOrTest = false
    const res = await responseFor('https')
    expect(res.getHeader('X-Powered-By')).toBeUndefined()
    expect(res.getHeader('X-Content-Type-Options')).toBe('nosniff')
    expect(res.getHeader('X-DNS-Prefetch-Control')).toBe('off')
    expect(res.getHeader('X-Download-Options')).toBe('noopen')
    expect(res.getHeader('X-XSS-Protection')).toBe('0')
    expect(res.getHeader('Referrer-Policy')).toBe(
      'strict-origin-when-cross-origin',
    )
    expectCorePolicy(res)
    expect(res.getHeader('Content-Security-Policy')).toContain(
      'upgrade-insecure-requests',
    )
  })

  it('sets 400 days of HSTS only over HTTPS', async () => {
    const secure = await responseFor('https')
    const insecure = await responseFor('http')
    expect(secure.getHeader('Strict-Transport-Security')).toBe(
      'max-age=34560000; includeSubDomains',
    )
    expect(insecure.getHeader('Strict-Transport-Security')).toBeUndefined()
  })

  it('leaves HTTP resources accessible in development', async () => {
    config.isDevOrTest = true
    const res = await responseFor('http')
    expectCorePolicy(res)
    expect(res.getHeader('Content-Security-Policy')).not.toContain(
      'upgrade-insecure-requests',
    )
  })
})
