import crypto from 'crypto'

import type { AttachmentContent } from '../../../types/api'

export const attachmentBytes = (content: AttachmentContent) =>
  Buffer.isBuffer(content)
    ? content.byteLength
    : content.reduce((sum, file) => sum + file.content.byteLength, 0)

export const attachmentHash = (content: Buffer) =>
  crypto.createHash('md5').update(content).digest('hex')
