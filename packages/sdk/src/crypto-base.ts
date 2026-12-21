import axios from 'axios'
import nacl from 'tweetnacl'

import {
  areAttachmentFieldIdsValid,
  AttachmentFilenames,
  convertEncryptedAttachmentToFileContent,
  generateKeypair,
} from './util/crypto'
import { decodeBase64, encodeBase64 } from './util/encoding'
import { AttachmentDecryptionError } from './errors'
import {
  DecryptedFile,
  EncryptedAttachmentContent,
  EncryptedFileContent,
} from './types'

type KeyedStrings = string | string[] | Record<string, string>
type DecryptedFiles =
  | DecryptedFile
  | DecryptedFile[]
  | Record<string, DecryptedFile>

const shapeOf = (strings: unknown) => {
  if (typeof strings === 'string') return 'single'
  if (Array.isArray(strings)) return 'list'
  if (typeof strings === 'object' && strings !== null) return 'record'
  return undefined
}

const toKeyedRecord = (
  strings: KeyedStrings | AttachmentFilenames[string]
): Record<string, string | undefined> =>
  typeof strings === 'string' ? { '': strings } : { ...(strings as object) }

// Caps parallel downloads so a webhook with many files doesn't open them all at once.
const MAX_CONCURRENT_DOWNLOADS = 4

export default class CryptoBase {
  protected decryptAttachments = async <
    T extends Record<string, DecryptedFiles>,
  >(
    secretKey: string,
    urls: Record<string, KeyedStrings> | undefined,
    filenames: AttachmentFilenames
  ): Promise<T | null> => {
    if (!urls) return {} as T
    // Every URL must belong to an attachment question in the answers.
    if (!areAttachmentFieldIdsValid(Object.keys(urls), filenames)) return null
    const attachments: Record<string, DecryptedFiles> = {}
    const downloads: Array<() => Promise<void>> = []
    for (const [id, value] of Object.entries(urls)) {
      const shape = shapeOf(value)
      if (!shape || shape !== shapeOf(filenames[id])) return null
      const links = toKeyedRecord(value)
      const labels = toKeyedRecord(filenames[id])
      const keys = Object.keys(links)
      if (!keys.length || keys.length !== Object.keys(labels).length)
        return null
      const files: Record<string, DecryptedFile> | DecryptedFile[] =
        shape === 'list' ? [] : {}
      if (shape !== 'single') attachments[id] = files
      for (const key of keys) {
        const url = links[key]
        const filename = labels[key]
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
          if (shape === 'single') attachments[id] = file
          else (files as Record<string, DecryptedFile>)[key] = file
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
      return attachments as T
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
