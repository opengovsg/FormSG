import {
  getAttachmentPresignedPostData,
  uploadAttachmentToQuarantine,
} from '../PublicFormService'

import { attachmentUploadError, MISSING_KEY_ERROR } from './attachmentUploads'

export const uploadAttachments = async (
  formId: string,
  uploads: Map<string, File>,
) => {
  const keys = new Map<string, string>()
  if (!uploads.size) return keys
  const posts = await getAttachmentPresignedPostData({
    formId,
    attachmentSizes: Array.from(uploads, ([id, file]) => ({
      id,
      size: file.size,
    })),
  })
  await Promise.all(
    posts.map(async ({ id, presignedPostData }) => {
      const file = uploads.get(id)
      if (!file) throw attachmentUploadError('Field is not attachment')
      const result = await uploadAttachmentToQuarantine(presignedPostData, file)
      if (result.status < 200 || result.status > 299)
        throw attachmentUploadError(
          `Attachment upload failed - ${result.statusText}`,
        )
      const key = presignedPostData.fields.key
      if (!key) throw attachmentUploadError(MISSING_KEY_ERROR)
      keys.set(id, key)
    }),
  )
  return keys
}
