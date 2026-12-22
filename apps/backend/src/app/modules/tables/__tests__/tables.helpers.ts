import { GrowthBook } from '@growthbook/growthbook'
import { once } from 'events'
import express, { Express, RequestHandler } from 'express'
import { featureFlags } from 'formsg-shared/constants'
import http, { IncomingHttpHeaders } from 'http'
import { AddressInfo } from 'net'
import { inspect } from 'util'
import winston from 'winston'

import { tablesConfig } from 'src/app/config/features/tables.config'

export type Received = {
  headers: IncomingHttpHeaders
  rawBody: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body: any
}

/** How Tables says that a connection does not exist. */
export const answerDisconnected: RequestHandler = (_req, res) => {
  res.status(404).set('X-Tables-Connection', 'none').end()
}

/** A local server in the place of Tables. */
export const startFakeTables = async () => {
  const received: Received[] = []
  let answer: RequestHandler = (_req, res) => res.status(204).end()
  const app = express()
  app.use(express.text({ type: '*/*' }))
  app.use((req, res, next) => {
    received.push({
      headers: req.headers,
      rawBody: req.body,
      body: JSON.parse(req.body),
    })
    return answer(req, res, next)
  })
  const server = http.createServer(app).listen(0, '127.0.0.1')
  await once(server, 'listening')
  const { port } = server.address() as AddressInfo
  return {
    url: `http://127.0.0.1:${port}/api/formsg/responses`,
    received,
    answerWith: (handler: RequestHandler) => {
      answer = handler
    },
    reset: () => {
      received.length = 0
      answer = (_req, res) => res.status(204).end()
    },
    stop: async () => {
      server.closeAllConnections()
      server.close()
      await once(server, 'close')
    },
  }
}

export const setTablesUrl = (url: string) => {
  tablesConfig.responsesUrl = url
}

export const withFlag = (app: Express, isOn: () => boolean): Express =>
  express()
    .use((req, _res, next) => {
      req.growthbook = new GrowthBook({
        features: {
          [featureFlags.tablesIntegration]: { defaultValue: isOn() },
        },
      })
      next()
    })
    .use(app)

/** Everything that any logger is given, before it is formatted or left out. */
export const captureLogs = () => {
  const lines: string[] = []
  const transport = new winston.transports.Stream({
    stream: process.stdout,
    log: (info: object, next: () => void) => {
      lines.push(inspect(info, { depth: null, showHidden: true }))
      next()
    },
  } as never)
  transport.setMaxListeners(0)
  const loggers = [...winston.loggers.loggers.values()]
  loggers.forEach((logger) => logger.add(transport))
  return {
    lines,
    stop: () => loggers.forEach((logger) => logger.remove(transport)),
  }
}

export const waitUntil = async <T>(
  check: () => T | Promise<T>,
): Promise<NonNullable<T>> => {
  const end = Date.now() + 5000
  for (;;) {
    const value = await check()
    if (value) return value
    // eslint-disable-next-line typesafe/no-throw-sync-func
    if (Date.now() > end) throw new Error('Waited too long')
    await new Promise((resolve) => setTimeout(resolve, 20))
  }
}
