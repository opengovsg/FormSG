import express, {
  ErrorRequestHandler,
  NextFunction,
  RequestHandler,
} from 'express'
import Layer from 'express/lib/router/layer'
import { okAsync } from 'neverthrow'
import supertest from 'supertest'

import { forwardAsyncRejections } from '../async-errors'
import { genericErrorHandlerMiddleware } from '../error-handler'

const GENERIC_ERROR_MESSAGE =
  'Apologies, something odd happened. Please try again later!'

const createApp = (...handlers: RequestHandler[]) => {
  const app = express()
  app.get('/', ...handlers)
  app.use(genericErrorHandlerMiddleware)
  return app
}

type Dispatch = (this: Layer, ...args: unknown[]) => unknown

const tracedErrors: unknown[] = []

const traceDispatch = (dispatch: Dispatch): Dispatch =>
  function (...args) {
    const next = args[args.length - 1] as NextFunction
    args[args.length - 1] = (error?: unknown) => {
      if (error) tracedErrors.push(error)
      next(error)
    }
    return dispatch.apply(this, args)
  }

describe('forwardAsyncRejections', () => {
  let patchedHandleRequest: Layer['handle_request']

  beforeAll(() => {
    Layer.prototype.handle_request = traceDispatch(
      Layer.prototype.handle_request as Dispatch,
    ) as Layer['handle_request']
    Layer.prototype.handle_error = traceDispatch(
      Layer.prototype.handle_error as Dispatch,
    ) as Layer['handle_error']
    forwardAsyncRejections()
    patchedHandleRequest = Layer.prototype.handle_request
    forwardAsyncRejections()
  })

  beforeEach(() => {
    tracedErrors.length = 0
  })

  it('should return 500 when an async handler rejects', async () => {
    const app = createApp(async () => {
      await Promise.resolve()
      throw new TypeError(
        "Cannot read properties of undefined (reading 'fieldType')",
      )
    })

    const response = await supertest(app).get('/')

    expect(response.status).toEqual(500)
    expect(response.body).toEqual({ message: GENERIC_ERROR_MESSAGE })
  })

  it('should return 500 when an async handler rejects without a reason', async () => {
    const app = createApp(() => Promise.reject())

    const response = await supertest(app).get('/')

    expect(response.status).toEqual(500)
    expect(response.body).toEqual({ message: GENERIC_ERROR_MESSAGE })
  })

  it('should return 500 when an async error handler rejects', async () => {
    const app = express()
    app.get('/', () => {
      throw new Error('first')
    })
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    app.use((async (_err, _req, _res, _next) => {
      await Promise.resolve()
      throw new Error('second')
    }) as ErrorRequestHandler)
    app.use(genericErrorHandlerMiddleware)

    const response = await supertest(app).get('/')

    expect(response.status).toEqual(500)
    expect(response.body).toEqual({ message: GENERIC_ERROR_MESSAGE })
  })

  it('should still forward synchronous throws', async () => {
    const app = createApp(() => {
      throw new Error('sync')
    })

    const response = await supertest(app).get('/')

    expect(response.status).toEqual(500)
  })

  it('should leave resolved async handlers untouched', async () => {
    const app = createApp(async (_req, res) => {
      await Promise.resolve()
      res.status(200).json({ ok: true })
    })

    const response = await supertest(app).get('/')

    expect(response.status).toEqual(200)
    expect(response.body).toEqual({ ok: true })
  })

  it('should pass control to the next handler when an async middleware calls next', async () => {
    const app = createApp(
      async (_req, _res, next) => {
        await Promise.resolve()
        next()
      },
      (_req, res) => {
        res.sendStatus(204)
      },
    )

    const response = await supertest(app).get('/')

    expect(response.status).toEqual(204)
  })

  it('should pass the rejection through an existing dispatch wrapper', async () => {
    const error = new Error('traced')
    const app = createApp(async () => {
      await Promise.resolve()
      throw error
    })

    const response = await supertest(app).get('/')

    expect(response.status).toEqual(500)
    expect(tracedErrors).toContain(error)
  })

  it('should forward a throw inside a ResultAsync chain returned by a non-async handler', async () => {
    const error = new TypeError('recipients.some is not a function')
    const onUnhandledRejection = jest.fn()
    process.on('unhandledRejection', onUnhandledRejection)
    const app = createApp(() =>
      okAsync(1).andThen(() => {
        throw error
      }),
    )

    try {
      const response = await supertest(app).get('/')
      await new Promise(setImmediate)

      expect(response.status).toEqual(500)
      expect(response.body).toEqual({ message: GENERIC_ERROR_MESSAGE })
      expect(tracedErrors).toContain(error)
      expect(onUnhandledRejection).not.toHaveBeenCalled()
    } finally {
      process.off('unhandledRejection', onUnhandledRejection)
    }
  })

  it('should not wrap dispatch again when applied twice', () => {
    expect(Layer.prototype.handle_request).toBe(patchedHandleRequest)
  })
})
