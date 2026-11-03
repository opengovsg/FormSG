import expressHandler from '__tests__/unit/backend/helpers/jest-express'
import { generateKeyPairSync } from 'crypto'
import { featureFlags } from 'formsg-shared/constants'
import { sign } from 'jsonwebtoken'
import { errAsync, okAsync } from 'neverthrow'

import { IUserSchema } from 'src/types'

import * as FeatureFlagService from '../../feature-flags/feature-flags.service'
import { MissingUserError } from '../../user/user.errors'
import * as UserService from '../../user/user.service'
import {
  createMcpAuthMiddleware,
  MCP_AUTHORIZATION_HEADER,
} from '../mcp-auth.middleware'

const { privateKey, publicKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
})
const config = {
  jwtPublicKey: publicKey,
  jwtIssuer: 'formsg-mcp',
  jwtAudience: 'formsg',
}
const middleware = createMcpAuthMiddleware(config)

const signToken = (
  payload: Record<string, unknown>,
  overrides: { issuer?: string; audience?: string } = {},
) =>
  sign(payload, privateKey, {
    algorithm: 'RS256',
    issuer: overrides.issuer ?? config.jwtIssuer,
    audience: overrides.audience ?? config.jwtAudience,
    expiresIn: '1m',
  })

const mockRequestWithHeader = (header?: string) =>
  expressHandler.mockRequest({
    others: {
      get: (name: string) =>
        name === MCP_AUTHORIZATION_HEADER ? header : undefined,
    },
  })

describe('mcp-auth.middleware', () => {
  const MOCK_USER = { _id: 'mock-user-id' } as unknown as IUserSchema

  beforeEach(() => {
    jest.restoreAllMocks()
    jest
      .spyOn(FeatureFlagService, 'getEnabledFlags')
      .mockReturnValue(okAsync([featureFlags.mcp]))
    jest
      .spyOn(UserService, 'findUserByEmail')
      .mockReturnValue(okAsync(MOCK_USER))
  })

  it('passes through without the MCP header', async () => {
    const req = mockRequestWithHeader(undefined)
    const res = expressHandler.mockResponse()
    const next = jest.fn()

    await middleware(req, res, next)

    expect(next).toHaveBeenCalled()
    expect(req.session.user).toBeUndefined()
  })

  it('sets the session user for a valid service JWT', async () => {
    const req = mockRequestWithHeader(
      `Bearer ${signToken({ sub: 'Ada@Example.gov.sg' })}`,
    )
    const res = expressHandler.mockResponse()
    const next = jest.fn()

    await middleware(req, res, next)

    expect(UserService.findUserByEmail).toHaveBeenCalledWith(
      'ada@example.gov.sg',
    )
    expect(req.session.user).toEqual({ _id: MOCK_USER._id })
    expect(next).toHaveBeenCalled()
  })

  it.each([
    ['a malformed header', 'Token abc'],
    ['a tampered token', `Bearer ${signToken({ sub: 'a@b.gov.sg' })}x`],
    [
      'the wrong issuer',
      `Bearer ${signToken({ sub: 'a@b.gov.sg' }, { issuer: 'other' })}`,
    ],
    [
      'the wrong audience',
      `Bearer ${signToken({ sub: 'a@b.gov.sg' }, { audience: 'other' })}`,
    ],
    ['a token without sub', `Bearer ${signToken({ client_id: 'formsg-mcp' })}`],
  ])('returns 401 for %s', async (_label, header) => {
    const req = mockRequestWithHeader(header)
    const res = expressHandler.mockResponse()
    const next = jest.fn()

    await middleware(req, res, next)

    expect(next).not.toHaveBeenCalled()
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Invalid MCP authorization',
    })
    expect(UserService.findUserByEmail).not.toHaveBeenCalled()
  })

  it('returns 401 when the mcp feature flag is off', async () => {
    jest
      .spyOn(FeatureFlagService, 'getEnabledFlags')
      .mockReturnValue(okAsync([]))
    const req = mockRequestWithHeader(
      `Bearer ${signToken({ sub: 'ada@example.gov.sg' })}`,
    )
    const res = expressHandler.mockResponse()
    const next = jest.fn()

    await middleware(req, res, next)

    expect(next).not.toHaveBeenCalled()
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({
      message: 'MCP access is not enabled',
    })
    expect(UserService.findUserByEmail).not.toHaveBeenCalled()
  })

  it('returns 401 for an email with no FormSG user', async () => {
    jest
      .spyOn(UserService, 'findUserByEmail')
      .mockReturnValue(errAsync(new MissingUserError()))
    const req = mockRequestWithHeader(
      `Bearer ${signToken({ sub: 'nobody@example.gov.sg' })}`,
    )
    const res = expressHandler.mockResponse()
    const next = jest.fn()

    await middleware(req, res, next)

    expect(next).not.toHaveBeenCalled()
    expect(res.status).toHaveBeenCalledWith(401)
    expect(req.session.user).toBeUndefined()
  })

  it('returns 401 without verifying when no public key is configured', async () => {
    const disabled = createMcpAuthMiddleware({ ...config, jwtPublicKey: '' })
    const req = mockRequestWithHeader(
      `Bearer ${signToken({ sub: 'ada@example.gov.sg' })}`,
    )
    const res = expressHandler.mockResponse()
    const next = jest.fn()

    await disabled(req, res, next)

    expect(next).not.toHaveBeenCalled()
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({
      message: 'MCP access is not enabled',
    })
    expect(FeatureFlagService.getEnabledFlags).not.toHaveBeenCalled()
  })
})
