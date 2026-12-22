import { ObjectId } from 'bson'
import { X_FORMSG_CLIENT_VERSION } from 'formsg-shared/constants'
import { createRequest } from 'node-mocks-http'

import {
  createReqMeta,
  maskRefererHeaders,
  maskSecretQueryParams,
  maskSecretQueryValues,
} from 'src/app/utils/request'

const MOCK_KEY = 'aHf3OiQ64U6Sj%2FkSUlmJRsG0OsJdIayGrv0vjCxHk5Y%3D'
const MOCK_TOKEN = 'abcdefghijklmnopqrstuvwxyz0123456789ABCDEFG'

describe('request', () => {
  describe('maskSecretQueryParams', () => {
    it('should mask a key on its own', () => {
      expect(
        maskSecretQueryParams(`/formId/edit/submissionId?key=${MOCK_KEY}`),
      ).toBe('/formId/edit/submissionId?key=REDACTED')
    })

    it('should mask both key and token', () => {
      expect(
        maskSecretQueryParams(
          `/formId/edit/submissionId?key=${MOCK_KEY}&token=${MOCK_TOKEN}`,
        ),
      ).toBe('/formId/edit/submissionId?key=REDACTED&token=REDACTED')
    })

    it('should mask stepToken and keep the other params', () => {
      expect(
        maskSecretQueryParams(
          `/api/v3/forms/f/submissions/s?stepToken=${MOCK_TOKEN}&other=1`,
        ),
      ).toBe('/api/v3/forms/f/submissions/s?stepToken=REDACTED&other=1')
    })

    it('should mask the oauth code', () => {
      expect(
        maskSecretQueryParams(
          '/api/v3/singpass/login?state=abc&code=ZXhjaGFuZ2Vjb2Rl',
        ),
      ).toBe('/api/v3/singpass/login?state=abc&code=REDACTED')
    })

    it('should mask secrets in an absolute url', () => {
      expect(
        maskSecretQueryParams(
          `https://form.gov.sg/f/edit/s?key=${MOCK_KEY}&token=${MOCK_TOKEN}#top`,
        ),
      ).toBe('https://form.gov.sg/f/edit/s?key=REDACTED&token=REDACTED#top')
    })

    it('should stop at whitespace in an access log line', () => {
      expect(
        maskSecretQueryParams(
          `GET /f/edit/s?key=${MOCK_KEY}&token=${MOCK_TOKEN} 200 12ms`,
        ),
      ).toBe('GET /f/edit/s?key=REDACTED&token=REDACTED 200 12ms')
    })

    it('should leave a url without secrets unchanged', () => {
      const url = '/api/v3/forms/f?lang=en&keyword=search&tokenised=1'

      expect(maskSecretQueryParams(url)).toBe(url)
    })
  })

  describe('maskSecretQueryValues', () => {
    it('should mask secret keys in a parsed query', () => {
      expect(
        maskSecretQueryValues({
          key: MOCK_KEY,
          token: MOCK_TOKEN,
          stepToken: MOCK_TOKEN,
          code: 'ZXhjaGFuZ2Vjb2Rl',
          other: '1',
        }),
      ).toEqual({
        key: 'REDACTED',
        token: 'REDACTED',
        stepToken: 'REDACTED',
        code: 'REDACTED',
        other: '1',
      })
    })

    it('should return a query without secrets as is', () => {
      const query = { other: '1' }

      expect(maskSecretQueryValues(query)).toEqual(query)
    })
  })

  describe('maskRefererHeaders', () => {
    it('should mask the key when a token follows it', () => {
      const headers = {
        referer: `https://form.gov.sg/f/edit/s?key=${MOCK_KEY}&token=${MOCK_TOKEN}`,
        host: 'form.gov.sg',
      }

      const masked = maskRefererHeaders(headers)

      expect(masked).toEqual({
        referer: 'https://form.gov.sg/f/edit/s?key=REDACTED&token=REDACTED',
        host: 'form.gov.sg',
      })
      expect(headers.referer).toContain(MOCK_KEY)
    })

    it('should return headers without a referer as is', () => {
      const headers = { host: 'form.gov.sg' }

      expect(maskRefererHeaders(headers)).toBe(headers)
    })

    it('should mask the mrf key in the referer of the request meta', () => {
      // Arrange
      const mockObjectId = new ObjectId()
      const mockSubmissionId = new ObjectId()
      const req = createRequest({
        url: '/mockEndpoint',
        headers: {
          referer: `https://form.gov.sg/${mockObjectId}/edit/${mockSubmissionId}?key=${MOCK_KEY}`,
          'cf-ray': 'cf-ray',
          'x-request-id': 'x-request-id',
        },
        baseUrl: '/mockBaseUrl',
        path: '/mockPath',
      })

      // Act
      const filteredReq = createReqMeta(req)

      // Assert
      expect(filteredReq).toEqual(
        expect.objectContaining({
          headers: expect.objectContaining({
            referer: expect.not.stringContaining(MOCK_KEY),
          }),
        }),
      )
      expect(filteredReq).toEqual(
        expect.objectContaining({
          headers: expect.objectContaining({
            referer: expect.stringContaining(mockObjectId.toHexString()),
          }),
        }),
      )
      expect(filteredReq).toEqual(
        expect.objectContaining({
          headers: expect.objectContaining({
            referer: expect.stringContaining(mockSubmissionId.toHexString()),
          }),
        }),
      )
    })
  })

  describe('createReqMeta', () => {
    it('should include the client version sent by the frontend', () => {
      // Arrange
      const req = createRequest({
        url: '/mockEndpoint',
        headers: { [X_FORMSG_CLIENT_VERSION]: '9.35.0' },
      })

      // Act
      const reqMeta = createReqMeta(req)

      // Assert
      expect(reqMeta.clientVersion).toBe('9.35.0')
    })

    it('should mask the step link token in the logged url', () => {
      const req = createRequest({
        url: `/api/v3/forms/f/submissions/s?stepToken=${MOCK_TOKEN}&other=1`,
      })

      const reqMeta = createReqMeta(req)

      expect(reqMeta.urlWithQueryParams).toBe(
        '/api/v3/forms/f/submissions/s?stepToken=REDACTED&other=1',
      )
    })
  })
})
