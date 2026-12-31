import nacl from 'tweetnacl'
import { decodeBase64, encodeBase64 } from 'tweetnacl-util'

import {
  decryptWithSecretKey,
  encryptToPublicKey,
  getPublicKeyFingerprint,
} from '../crypto'

const keyPair = () => {
  const kp = nacl.box.keyPair()
  return {
    publicKey: encodeBase64(kp.publicKey),
    secretKey: encodeBase64(kp.secretKey),
  }
}

describe('encryptToPublicKey', () => {
  it('round trips through the matching secret key', () => {
    const { publicKey, secretKey } = keyPair()

    const encrypted = encryptToPublicKey('Please fix the dates 日付', publicKey)

    expect(encrypted).not.toContain('Please fix the dates')
    expect(decryptWithSecretKey(secretKey, encrypted)).toBe(
      'Please fix the dates 日付',
    )
  })

  it('uses the same format as encryptedSubmissionSecretKey', () => {
    const { publicKey } = keyPair()

    expect(encryptToPublicKey('x', publicKey)).toMatch(
      /^[A-Za-z0-9+/]{43}=;[A-Za-z0-9+/]{32}:[A-Za-z0-9+/=]+$/,
    )
  })
})

describe('decryptWithSecretKey', () => {
  it('returns null for the wrong secret key', () => {
    const encrypted = encryptToPublicKey('secret', keyPair().publicKey)

    expect(decryptWithSecretKey(keyPair().secretKey, encrypted)).toBeNull()
  })

  it('returns null for plaintext', () => {
    expect(
      decryptWithSecretKey(keyPair().secretKey, 'Please fix the dates'),
    ).toBeNull()
  })
})

describe('getPublicKeyFingerprint', () => {
  it('can be recomputed from the secret key alone', () => {
    const { publicKey, secretKey } = keyPair()
    const derivedPublicKey = nacl.box.keyPair.fromSecretKey(
      decodeBase64(secretKey),
    ).publicKey

    expect(getPublicKeyFingerprint(publicKey)).toEqual(
      encodeBase64(nacl.hash(derivedPublicKey)),
    )
  })

  it('does not contain the public key', () => {
    const { publicKey } = keyPair()

    expect(getPublicKeyFingerprint(publicKey)).not.toContain(publicKey)
  })

  it('differs between keys', () => {
    expect(getPublicKeyFingerprint(keyPair().publicKey)).not.toEqual(
      getPublicKeyFingerprint(keyPair().publicKey),
    )
  })

  it('returns undefined for a value that is not a public key', () => {
    expect(getPublicKeyFingerprint('')).toBeUndefined()
    expect(getPublicKeyFingerprint('not base64!')).toBeUndefined()
    expect(
      getPublicKeyFingerprint(encodeBase64(new Uint8Array(16))),
    ).toBeUndefined()
  })
})
