import { featureFlags } from 'formsg-shared/constants'
import { StatusCodes } from 'http-status-codes'
import { verify } from 'jsonwebtoken'
import { errAsync, okAsync } from 'neverthrow'

import { IMcpVarsSchema } from '../../../types'
import { mcpConfig } from '../../config/features/mcp.config'
import { createLoggerWithLabel } from '../../config/logger'
import { createReqMeta } from '../../utils/request'
import { ApplicationError } from '../core/core.errors'
import { ControllerHandler } from '../core/core.types'
import { getEnabledFlags } from '../feature-flags/feature-flags.service'
import * as UserService from '../user/user.service'

const logger = createLoggerWithLabel(module)

export const MCP_AUTHORIZATION_HEADER = 'X-MCP-Authorization'

const MCP_DISABLED_MESSAGE = 'MCP access is not enabled'
const MCP_INVALID_MESSAGE = 'Invalid MCP authorization'

class McpDisabledError extends ApplicationError {
  constructor() {
    super('The mcp feature flag is off')
  }
}

/**
 * Authenticates calls from the formsg-mcp server. The MCP server verifies the
 * end user via one.gov.sg OAuth, then calls this API with a short-lived RS256
 * service JWT on the dedicated X-MCP-Authorization header, carrying the
 * user's email as `sub`. A verified token resolves to an existing admin and
 * is set as `req.session.user`, exactly as `authenticateApiKey` does, so every
 * downstream guard (`withUserAuthentication`, permission checks, admin action
 * logging) applies unchanged. Trust comes from the verified signature, never
 * from the header's presence. Unknown emails are rejected rather than
 * auto-provisioned: MCP callers must already be FormSG admins.
 *
 * Requests without the header pass straight through to the normal
 * session-cookie path.
 */
export const createMcpAuthMiddleware = (
  config: IMcpVarsSchema,
): ControllerHandler => {
  return (req, res, next) => {
    const header = req.get(MCP_AUTHORIZATION_HEADER)
    if (!header) {
      return next()
    }

    const logMeta = { action: 'mcpAuthMiddleware', ...createReqMeta(req) }

    if (!config.jwtPublicKey) {
      logger.warn({
        message: 'MCP call received but MCP_JWT_PUBLIC_KEY is not set',
        meta: logMeta,
      })
      return res
        .status(StatusCodes.UNAUTHORIZED)
        .json({ message: MCP_DISABLED_MESSAGE })
    }

    const token = header.match(/^Bearer (\S+)$/)?.[1]
    if (!token) {
      return res
        .status(StatusCodes.UNAUTHORIZED)
        .json({ message: MCP_INVALID_MESSAGE })
    }

    let email: string | undefined
    try {
      const payload = verify(token, config.jwtPublicKey, {
        algorithms: ['RS256'],
        issuer: config.jwtIssuer,
        audience: config.jwtAudience,
      })
      if (typeof payload !== 'string' && typeof payload.sub === 'string') {
        email = payload.sub.toLowerCase()
      }
    } catch (error) {
      logger.warn({
        message: 'MCP service JWT verification failed',
        meta: logMeta,
        error,
      })
      return res
        .status(StatusCodes.UNAUTHORIZED)
        .json({ message: MCP_INVALID_MESSAGE })
    }
    if (!email) {
      logger.warn({
        message: 'MCP service JWT has no sub claim',
        meta: logMeta,
      })
      return res
        .status(StatusCodes.UNAUTHORIZED)
        .json({ message: MCP_INVALID_MESSAGE })
    }

    // Kill switch, checked after signature verification so an unauthenticated
    // caller cannot probe whether MCP is enabled. Fails closed on DB errors
    // (getEnabledFlags already logs them).
    return getEnabledFlags()
      .map((flags) => flags.includes(featureFlags.mcp))
      .orElse(() => okAsync(false))
      .andThen((isEnabled) =>
        isEnabled
          ? UserService.findUserByEmail(email)
          : errAsync(new McpDisabledError()),
      )
      .match(
        (user) => {
          req.session.user = { _id: user._id }
          return next()
        },
        (error) => {
          const disabled = error instanceof McpDisabledError
          logger.warn({
            message: disabled
              ? 'MCP call received but the mcp feature flag is off'
              : 'MCP call for an email with no FormSG user',
            meta: logMeta,
            error,
          })
          res.status(StatusCodes.UNAUTHORIZED).json({
            message: disabled ? MCP_DISABLED_MESSAGE : MCP_INVALID_MESSAGE,
          })
        },
      )
  }
}

export const mcpAuthMiddleware = createMcpAuthMiddleware(mcpConfig)
