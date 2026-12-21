import { AttachmentSize } from 'formsg-shared/types'
import { validateAllowedFileTypes } from 'formsg-shared/utils/file-validation'
import { Schema } from 'mongoose'

import { IAttachmentFieldSchema } from '../../../types/field'

const createAttachmentFieldSchema = () => {
  const AttachmentFieldSchema = new Schema<IAttachmentFieldSchema>({
    attachmentSize: {
      type: String,
      required: true,
      enum: Object.values(AttachmentSize),
    },
    allowedFileTypes: {
      type: [String],
      default: undefined,
      validate: {
        validator: validateAllowedFileTypes,
        message: 'Some allowed file types are repeated or not supported.',
      },
    },
  })

  return AttachmentFieldSchema
}

export default createAttachmentFieldSchema
