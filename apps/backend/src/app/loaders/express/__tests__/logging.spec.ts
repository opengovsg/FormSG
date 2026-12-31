import express from 'express'
import request from 'supertest'
import { MESSAGE } from 'triple-beam'
import winston from 'winston'

import loggingMiddleware from '../logging'

const FORM_ID = '6543210fedcba9876543210f'
const SUBMISSION_ID = '0123456789abcdef01234567'
const SECRET_KEY = 'SECRET1aHf3OiQ64U6SjkSUlmJRsG0OsJdIayGrv0vjCxHk5Y'
const SECRET_TOKEN = 'SECRET2abcdefghijklmnopqrstuvwxyz0123456789ABCDEFG'
const SECRET_STEP_TOKEN = 'SECRET3zyxwvutsrqponmlkjihgfedcba9876543210ZYXWVU'

type CapturedLog = Record<string | symbol, unknown>

describe('loggingMiddleware', () => {
  const captured: CapturedLog[] = []

  const app = express()
    .use(loggingMiddleware())
    .get('*', (_req, res) => res.json({ ok: true }))

  beforeAll(() => {
    jest
      .spyOn(winston.transports.Console.prototype, 'log')
      .mockImplementation((...args: unknown[]) => {
        const [info, next] = args as [CapturedLog, (() => void) | undefined]
        captured.push(info)
        next?.()
      })
  })

  beforeEach(() => {
    captured.length = 0
  })

  afterAll(() => {
    jest.restoreAllMocks()
  })

  const serialise = (log: CapturedLog) =>
    `${String(log[MESSAGE])}\n${JSON.stringify(log)}`

  const flushLogs = () => new Promise((resolve) => setImmediate(resolve))

  it('should redact the mrf key and token from the url, query and referer', async () => {
    const path = `/${FORM_ID}/edit/${SUBMISSION_ID}?key=${SECRET_KEY}&token=${SECRET_TOKEN}`

    await request(app)
      .get(path)
      .set('Referer', `https://form.gov.sg${path}`)
      .expect(200)
    await flushLogs()

    expect(captured).toHaveLength(1)
    const entry = serialise(captured[0])
    expect(entry).not.toContain(SECRET_KEY)
    expect(entry).not.toContain(SECRET_TOKEN)
    expect(entry).toContain(`/${FORM_ID}/edit/${SUBMISSION_ID}`)
    expect(entry).toContain('key=REDACTED&token=REDACTED')
    expect(captured[0]).toMatchObject({
      message: expect.stringMatching(
        new RegExp(
          `^GET /${FORM_ID}/edit/${SUBMISSION_ID}\\?key=REDACTED&token=REDACTED 200 \\d+ms$`,
        ),
      ),
      meta: {
        req: {
          url: `/${FORM_ID}/edit/${SUBMISSION_ID}?key=REDACTED&token=REDACTED`,
          originalUrl: `/${FORM_ID}/edit/${SUBMISSION_ID}?key=REDACTED&token=REDACTED`,
          query: { key: 'REDACTED', token: 'REDACTED' },
          headers: {
            referer: `https://form.gov.sg/${FORM_ID}/edit/${SUBMISSION_ID}?key=REDACTED&token=REDACTED`,
          },
        },
      },
    })
  })

  it('should redact the step token from the submission url and query', async () => {
    await request(app)
      .get(
        `/api/v3/forms/${FORM_ID}/submissions/${SUBMISSION_ID}?stepToken=${SECRET_STEP_TOKEN}`,
      )
      .expect(200)
    await flushLogs()

    expect(captured).toHaveLength(1)
    const entry = serialise(captured[0])
    expect(entry).not.toContain(SECRET_STEP_TOKEN)
    expect(entry).toContain(
      `/api/v3/forms/${FORM_ID}/submissions/${SUBMISSION_ID}?stepToken=REDACTED`,
    )
    expect(captured[0]).toMatchObject({
      meta: { req: { query: { stepToken: 'REDACTED' } } },
    })
  })

  it('should not alter the headers on the request itself', async () => {
    const referer = `https://form.gov.sg/${FORM_ID}/edit/${SUBMISSION_ID}?key=${SECRET_KEY}`
    let seenReferer: string | undefined
    const probe = express()
      .use(loggingMiddleware())
      .get('*', (req, res) => {
        res.on('finish', () => {
          seenReferer = req.headers.referer
        })
        res.json({ ok: true })
      })

    await request(probe).get('/x').set('Referer', referer).expect(200)

    expect(seenReferer).toBe(referer)
  })
})
