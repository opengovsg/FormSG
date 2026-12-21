import { celebrate, Joi, Segments } from 'celebrate'
import express from 'express'
import supertest, { Session } from 'supertest-session'

import { createLoggerWithLabel } from '../../../config/logger'
import { attachErrorI18n } from '../../../utils/i18n'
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

  describe('Celebrate errors', () => {
    const app = express()
    app
      .use(express.json())
      .post(
        '/',
        celebrate({
          [Segments.BODY]: Joi.object({
            name: Joi.string().required(),
            buttonLink: attachErrorI18n(
              Joi.string()
                .uri({ scheme: ['http', 'https'] })
                .message(
                  'Enter a full URL (starting with http:// or https://).',
                ),
              'features.adminForm.backendErrors.endPage.invalidUrl',
            ),
          }),
        }),
        (_req, res) => res.sendStatus(200),
      )
      .use(errorHandlerMiddlewares())

    beforeEach(() => {
      request = supertest(app)
    })

    it('adds i18n metadata while retaining the Celebrate payload', async () => {
      const response = await request
        .post('/')
        .send({ name: 'Form name', buttonLink: 'not-a-url' })
        .type('json')

      expect(response.status).toEqual(400)
      expect(response.body).toMatchObject({
        message: 'Enter a full URL (starting with http:// or https://).',
        messageKey: 'features.adminForm.backendErrors.endPage.invalidUrl',
        validation: {
          body: {
            message: 'Enter a full URL (starting with http:// or https://).',
          },
        },
      })
    })

    it('retains the vanilla Celebrate payload without i18n metadata', async () => {
      const response = await request
        .post('/')
        .send({ buttonLink: 'https://example.com' })
        .type('json')

      expect(response.status).toEqual(400)
      expect(response.body).toEqual({
        statusCode: 400,
        error: 'Bad Request',
        message: 'Validation failed',
        validation: {
          body: {
            source: 'body',
            keys: ['name'],
            message: '"name" is required',
          },
        },
      })
    })
  })
})
