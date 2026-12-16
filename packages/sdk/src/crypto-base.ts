import axios from 'axios'
import nacl from 'tweetnacl'

import {
  areAttachmentFieldIdsValid,
  convertEncryptedAttachmentToFileContent,
  generateKeypair,
} from './util/crypto'
import { decodeBase64, encodeBase64 } from './util/encoding'
import { AttachmentDecryptionError } from './errors'
import {
  DecryptedAttachments,
  DecryptedFile,
  EncryptedAttachmentContent,
  EncryptedAttachmentRecords,
  EncryptedFileContent,
} from './types'

// Caps parallel downloads so a webhook with many files doesn't open them all at once.
const MAX_CONCURRENT_DOWNLOADS = 4

export default class CryptoBase {
  protected decryptAttachments = async (
    secretKey: string,
    urls: EncryptedAttachmentRecords | undefined,
    filenames: Record<string, string | string[]>
  ): Promise<DecryptedAttachments | null> => {
    // An answered multi-file question must come with its URLs.
    for (const [id, names] of Object.entries(filenames)) {
      if (Array.isArray(names) && names.length && !urls?.[id]) return null
    }
    if (!urls) return {}
    // Every URL must belong to an attachment question in the answers.
    if (!areAttachmentFieldIdsValid(Object.keys(urls), filenames)) return null
    const attachments: DecryptedAttachments = {}
    const downloads: Array<() => Promise<void>> = []
    // Pair URL i with filename i. Single-file questions are a list of one.
    for (const [id, value] of Object.entries(urls)) {
      const names = filenames[id]
      if (Array.isArray(value) !== Array.isArray(names)) return null
      const links = Array.isArray(value) ? value : [value]
      const labels = Array.isArray(names) ? names : [names]
      if (!links.length || links.length !== labels.length) return null
      const files: DecryptedFile[] = []
      if (Array.isArray(value)) attachments[id] = files
      for (let index = 0; index < links.length; index++) {
        const url = links[index]
        const filename = labels[index]
        if (
          typeof url !== 'string' ||
          !url ||
          typeof filename !== 'string' ||
          !filename
        )
          return null
        // Each job writes into its own slot, so answer order survives out-of-order downloads.
        downloads.push(async () => {
          const { data } = await axios.get<EncryptedAttachmentContent>(url, {
            responseType: 'json',
          })
          const content = await this.decryptFile(
            secretKey,
            convertEncryptedAttachmentToFileContent(data)
          )
          if (!content) throw new AttachmentDecryptionError()
          const file = { filename, content }
          if (Array.isArray(value)) files[index] = file
          else attachments[id] = file
        })
      }
    }
    // Workers share one queue and stop after the first failure, which returns null, never partial results.
    let failed = false
    try {
      let next = 0
      const worker = async () => {
        while (!failed && next < downloads.length) await downloads[next++]()
      }
      await Promise.all(
        Array.from({ length: MAX_CONCURRENT_DOWNLOADS }, worker)
      )
      return attachments
    } catch {
      failed = true
      return null
    }
  }

  /**
   * Generates a new keypair for encryption.
   * @returns The generated keypair.
   */
  generate = generateKeypair

  /**
   * Encrypt given binary file with a unique keypair for each submission.
   * @param binary The file to encrypt, should be a blob that is converted to Uint8Array binary
   * @param publicKey The base-64 encoded public key
   * @returns Promise holding the encrypted file
   * @throws error if any of the encrypt methods fail
   */
  encryptFile = async (
    binary: Uint8Array,
    publicKey: string
  ): Promise<EncryptedFileContent> => {
    const fileKeypair = this.generate()
    const nonce = nacl.randomBytes(24)
    return {
      //! NOTE: submissionPublicKey here is a misnomer as a new keypair is generated per file.
      // The naming is only retained for backward-compatibility purposes.
      submissionPublicKey: fileKeypair.publicKey,
      nonce: encodeBase64(nonce),
      binary: nacl.box(
        binary,
        nonce,
        decodeBase64(publicKey),
        decodeBase64(fileKeypair.secretKey)
      ),
    }
  }

  /**
   * Decrypt the given encrypted file content.
   * @param secretKey Secret key as a base-64 string
   * @param encrypted Object returned from encryptFile function
   * @param encrypted.submissionPublicKey The file's public key as a base-64 string
   * @param encrypted.nonce The nonce as a base-64 string
   * @param encrypted.blob The encrypted file as a Blob object
   */
  decryptFile = async (
    secretKey: string,
    {
      submissionPublicKey: filePublicKey,
      nonce,
      binary: encryptedBinary,
    }: EncryptedFileContent
  ): Promise<Uint8Array | null> => {
    return nacl.box.open(
      encryptedBinary,
      decodeBase64(nonce),
      decodeBase64(filePublicKey),
      decodeBase64(secretKey)
    )
  }
}
