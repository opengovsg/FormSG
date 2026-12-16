import { datadogLogs } from '@datadog/browser-logs'
import { decode as decodeBase64 } from '@stablelib/base64'
import JSZip from 'jszip'

import { getAttachmentDownloadPrefix } from 'formsg-shared/utils/attachment'
import { sanitizeFilename } from 'formsg-shared/utils/filename'

import { waitForMs } from '~utils/waitForMs'

import {
  AttachmentsDownloadMap,
  DecryptedAttachmentFile,
  DecryptionCtx,
  FailedAttachmentFile,
} from '../types'

type EncryptedFile = Parameters<
  DecryptionCtx['formsgSdk']['crypto']['decryptFile']
>[1]

export const ATTACHMENT_RETRY_DELAYS_MS = [1000, 2000, 4000]

const downloadEncryptedAttachment = async (
  url: string,
  attempt?: number,
): Promise<EncryptedFile> => {
  const response = await fetch(url)
  if (!response.ok) {
    datadogLogs.logger.error('Attachment download failed on client', {
      meta: {
        action: 'downloadAndDecryptAttachment',
        status: response.status,
        text: await response.text(),
        pathname: window.location.pathname,
        version: import.meta.env.VITE_APP_VERSION,
        ...(attempt === undefined ? {} : { attempt }),
      },
    })
    throw new Error(
      `This attachment could not be downloaded. Please refresh and try again.`,
    )
  }
  const data = await response.json()
  data.encryptedFile.binary = decodeBase64(data.encryptedFile.binary)
  return data.encryptedFile
}

const decryptAttachment = async (
  ctx: DecryptionCtx,
  encryptedFile: EncryptedFile,
  secretKey: string,
) =>
  // RATIONALE: For casting to Uint8Array<ArrayBuffer>, after TS update, Uint8Array can be SharedArrayBuffer, which is not compatible with Blob.
  // Hence, until we update the SDK return type, we cast to Uint8Array<ArrayBuffer> to ensure compatibility.
  (await ctx.formsgSdk.crypto.decryptFile(
    secretKey,
    encryptedFile,
  )) as Uint8Array<ArrayBuffer> | null

export const downloadAndDecryptAttachment = async (
  ctx: DecryptionCtx,
  url: string,
  secretKey: string,
) => decryptAttachment(ctx, await downloadEncryptedAttachment(url), secretKey)

const toNamedAttachments = (attachmentDownloadUrls: AttachmentsDownloadMap) =>
  Array.from(attachmentDownloadUrls).flatMap(([questionNum, entry]) => {
    const prefix = getAttachmentDownloadPrefix(questionNum)
    const files = 'files' in entry ? entry.files : [entry]
    return files.map(({ url, filename }) => ({
      url,
      filename: sanitizeFilename(`${prefix}${filename}`),
    }))
  })

const downloadAndDecryptAttachments = async (
  ctx: DecryptionCtx,
  attachmentDownloadUrls: AttachmentsDownloadMap,
  secretKey: string,
): Promise<DecryptedAttachmentFile[]> => {
  const files = toNamedAttachments(attachmentDownloadUrls)
  const decryptedFiles = await Promise.all(
    files.map(async ({ url, filename }) => ({
      filename,
      content: await downloadAndDecryptAttachment(ctx, url, secretKey),
    })),
  )
  return decryptedFiles.flatMap(({ filename, content }) =>
    content ? [{ filename, content }] : [],
  )
}

export const downloadAndDecryptAttachmentFiles = async (
  ctx: DecryptionCtx,
  attachmentDownloadUrls: AttachmentsDownloadMap,
  secretKey: string,
  retryDelaysMs = ATTACHMENT_RETRY_DELAYS_MS,
): Promise<{
  files: DecryptedAttachmentFile[]
  failed: FailedAttachmentFile[]
}> => {
  const downloadWithRetries = async (url: string) => {
    for (let attempt = 0; ; attempt++) {
      try {
        return await downloadEncryptedAttachment(url, attempt)
      } catch (error) {
        if (attempt >= retryDelaysMs.length) throw error
        await waitForMs(retryDelaysMs[attempt])
      }
    }
  }
  const results = await Promise.all(
    toNamedAttachments(attachmentDownloadUrls).map(
      async ({
        url,
        filename,
      }): Promise<DecryptedAttachmentFile | FailedAttachmentFile> => {
        let encryptedFile: EncryptedFile
        try {
          encryptedFile = await downloadWithRetries(url)
        } catch {
          return { filename, reason: 'download' }
        }
        const content = await decryptAttachment(
          ctx,
          encryptedFile,
          secretKey,
        ).catch(() => null)
        return content ? { filename, content } : { filename, reason: 'decrypt' }
      },
    ),
  )
  return {
    files: results.filter(
      (result): result is DecryptedAttachmentFile => 'content' in result,
    ),
    failed: results.filter(
      (result): result is FailedAttachmentFile => 'reason' in result,
    ),
  }
}

export const downloadAndDecryptAttachmentsAsZip = async (
  ctx: DecryptionCtx,
  attachmentDownloadUrls: AttachmentsDownloadMap,
  secretKey: string,
) => {
  const zip = new JSZip()
  const files = await downloadAndDecryptAttachments(
    ctx,
    attachmentDownloadUrls,
    secretKey,
  )
  for (const { filename, content } of files) {
    zip.file(filename, content)
  }

  return {
    blob: await zip.generateAsync({ type: 'blob' }),
    fileCount: files.length,
  }
}
