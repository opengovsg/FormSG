import express from 'express'
import { IncomingMessage, ServerResponse } from 'http'
import { Socket } from 'net'

import config from 'src/app/config/config'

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
    const csp = res.getHeader('Content-Security-Policy')
    expect(res.locals.nonce).toBeTruthy()
    const scripts = String(csp)
      .split(';')
      .find((part) => part.trim().startsWith('script-src '))
    expect(scripts).toContain(`'nonce-${res.locals.nonce}'`)
    expect(csp).toContain('upgrade-insecure-requests')
  })

  it('sets 400 days of HSTS only over HTTPS', async () => {
    const secure = await responseFor('https')
    const insecure = await responseFor('http')
    expect(secure.getHeader('Strict-Transport-Security')).toMatch(
      /^max-age=34560000(;|$)/,
    )
    expect(insecure.getHeader('Strict-Transport-Security')).toBeUndefined()
  })

  it('leaves HTTP resources accessible in development', async () => {
    config.isDevOrTest = true
    const res = await responseFor('http')
    expect(res.getHeader('Content-Security-Policy')).not.toContain(
      'upgrade-insecure-requests',
    )
  })
})
