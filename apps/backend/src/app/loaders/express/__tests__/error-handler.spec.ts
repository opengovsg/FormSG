import express from 'express'
import supertest, { Session } from 'supertest-session'

import { createLoggerWithLabel } from '../../../config/logger'
import { errorHandlerMiddlewares } from '../error-handler'
import parserMiddlewares from '../parser'

jest.mock('../../../config/logger', () => {
  const logger = {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  }
  return { createLoggerWithLabel: () => logger }
})

const mockLogger = createLoggerWithLabel(module) as unknown as {
  error: jest.Mock
}

describe('error-handler.loader', () => {
  let request: Session
  describe('body-parser errors', () => {
    // Test preparation
    const app = express()
    app
      .use(parserMiddlewares())
      .post('/', (_req, res) => {
        res.sendStatus(200)
      })
      .use(errorHandlerMiddlewares())

    beforeEach(() => {
      request = supertest(app)
    })

    it('should catch invalid json bodies', async () => {
      // Arrange + Act
      const response = await request
        .post('/')
        .send('{"invalid json"}')
        .type('json')

      // Assert
      expect(response.status).toEqual(400)
      expect(response.text).toContain('"message":"Expected \':\'')
    })
  })

  describe('errors after the response is sent', () => {
    const app = express()
    app
      .get('/', (_req, res) => {
        res.sendStatus(200)
        throw new Error('after send')
      })
      .use(errorHandlerMiddlewares())

    beforeEach(() => {
      request = supertest(app)
      mockLogger.error.mockClear()
    })

    it('should log the error and keep the sent response', async () => {
      const response = await request.get('/')

      expect(response.status).toEqual(200)
      expect(mockLogger.error).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Error after response was sent',
          error: expect.objectContaining({ message: 'after send' }),
        }),
      )
    })
  })
})
