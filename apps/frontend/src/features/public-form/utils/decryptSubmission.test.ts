import { PublicMultirespondentSubmissionDto } from 'formsg-shared/types/submission'

import formsgSdk from '~utils/formSdk'

import {
  decryptSubmission,
  SubmissionDecryptionError,
} from './decryptSubmission'

describe('decryptSubmission', () => {
  it('throws SubmissionDecryptionError when the secret key does not match', () => {
    const formKeypair = formsgSdk.cryptoV3.generate()
    const { encryptedContent } = formsgSdk.cryptoV3.encrypt(
      [],
      formKeypair.publicKey,
    )
    const otherKeypair = formsgSdk.cryptoV3.generate()

    expect(() =>
      decryptSubmission({
        submission: {
          encryptedContent,
          version: 3,
        } as PublicMultirespondentSubmissionDto,
        secretKey: otherKeypair.secretKey,
      }),
    ).toThrow(SubmissionDecryptionError)
  })
})
