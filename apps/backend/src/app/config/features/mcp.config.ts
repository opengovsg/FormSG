import convict, { Schema } from 'convict'

import { IMcpVarsSchema } from '../../../types'

/**
 * Service-to-service auth from the formsg-mcp server (see
 * modules/auth/mcp-auth.middleware.ts). The MCP server signs a short-lived
 * RS256 JWT with the private half of a keypair provisioned in formsg-infra;
 * this is the public half plus the expected claims.
 */
const mcpSchema: Schema<IMcpVarsSchema> = {
  jwtPublicKey: {
    doc: 'SPKI PEM public key used to verify formsg-mcp service JWTs. Empty disables MCP access.',
    format: String,
    default: '',
    env: 'MCP_JWT_PUBLIC_KEY',
  },
  jwtIssuer: {
    doc: 'Expected `iss` claim of formsg-mcp service JWTs',
    format: String,
    default: 'formsg-mcp',
    env: 'MCP_JWT_ISSUER',
  },
  jwtAudience: {
    doc: 'Expected `aud` claim of formsg-mcp service JWTs',
    format: String,
    default: 'formsg',
    env: 'MCP_JWT_AUDIENCE',
  },
}

export const mcpConfig = convict(mcpSchema)
  .validate({ allowed: 'strict' })
  .getProperties()
