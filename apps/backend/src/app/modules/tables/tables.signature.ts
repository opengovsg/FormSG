import { createHash, createPrivateKey, sign } from 'crypto'

/**
 * The webhook signature header, with a signature that also covers the body.
 * Uses the same key and algorithm as the webhook signatures of the SDK.
 * @param params.body the exact bytes that are sent
 * @param params.secretKey 64-byte Ed25519 secret key in base64
 */
export const createTablesSignatureHeader = ({
  url,
  submissionId,
  formId,
  time,
  body,
  secretKey,
}: {
  url: string
  submissionId: string
  formId: string
  time: number
  body: Buffer
  secretKey: string
}): string => {
  const digest = createHash('sha256').update(body).digest('hex')
  const signed = ['v2', url, submissionId, formId, time, digest].join('.')
  // The first half of the secret key is the seed, the second the public key.
  const key = Buffer.from(secretKey, 'base64')
  const signature = sign(
    null,
    Buffer.from(signed),
    createPrivateKey({
      key: {
        kty: 'OKP',
        crv: 'Ed25519',
        d: key.subarray(0, 32).toString('base64url'),
        x: key.subarray(32).toString('base64url'),
      },
      format: 'jwk',
    }),
  ).toString('base64')
  return `t=${time},s=${submissionId},f=${formId},v2=${signature}`
}
