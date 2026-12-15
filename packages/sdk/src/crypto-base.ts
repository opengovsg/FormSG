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

export default class CryptoBase {
  protected decryptAttachments = async (
    secretKey: string,
    urls: EncryptedAttachmentRecords | undefined,
    filenames: Record<string, string | string[]>
  ): Promise<DecryptedAttachments | null> => {
    if (!urls) return {}
    if (!areAttachmentFieldIdsValid(Object.keys(urls), filenames)) return null
    for (const [id, names] of Object.entries(filenames)) {
      if (Array.isArray(names) && names.length && !urls[id]) return null
    }
    const attachments: DecryptedAttachments = {}
    const downloads: Array<() => Promise<void>> = []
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
    try {
      const batchSize = 4
      for (let start = 0; start < downloads.length; start += batchSize) {
        await Promise.all(
          downloads
            .slice(start, start + batchSize)
            .map((download) => download())
        )
      }
      return attachments
    } catch {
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
