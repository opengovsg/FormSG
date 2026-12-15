import crypto from 'crypto'

import type { AttachmentContent } from '../../../types/api'

export const attachmentBytes = (content: AttachmentContent) =>
  Buffer.isBuffer(content)
    ? content.byteLength
    : content.reduce((sum, file) => sum + file.content.byteLength, 0)

export const attachmentHash = (content: AttachmentContent) => {
  const hash = crypto.createHash('md5')
  if (Buffer.isBuffer(content)) return hash.update(content).digest('hex')
  for (const file of content) {
    hash.update(JSON.stringify([file.filename, file.content.byteLength]))
    hash.update(file.content)
  }
  return hash.digest('hex')
}
