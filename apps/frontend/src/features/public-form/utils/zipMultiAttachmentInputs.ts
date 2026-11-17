import { downloadZip } from 'client-zip'

import { FormFieldDto } from 'formsg-shared/types'
import { isMultiAttachmentField } from 'formsg-shared/utils/multi-attachment'

export type PreviousMultiAttachments = Record<string, File[]>

const toZipFile = (zip: Blob | Uint8Array<ArrayBuffer>) =>
  new File([zip], 'attachments.zip', { type: 'application/zip' })

const storedZipIfFilesUnchanged = (
  previousZip: Uint8Array<ArrayBuffer> | undefined,
  previousFiles: File[] | undefined,
  files: File[],
) =>
  previousZip &&
  previousFiles?.length === files.length &&
  previousFiles.every((file, i) => file === files[i])
    ? toZipFile(previousZip)
    : undefined

export const zipMultiAttachmentInputs = async <
  T extends Record<string, unknown>,
>(
  formFields: FormFieldDto[],
  formInputs: T,
  previousAttachments: Record<string, Uint8Array<ArrayBuffer>> = {},
  previousMultiAttachments: PreviousMultiAttachments = {},
): Promise<T> => {
  const zippedInputs: Record<string, unknown> = { ...formInputs }
  for (const field of formFields) {
    if (!isMultiAttachmentField(field)) continue
    const files = formInputs[field._id]
    if (!Array.isArray(files)) continue
    if (!files.length) {
      zippedInputs[field._id] = undefined
      continue
    }
    zippedInputs[field._id] =
      storedZipIfFilesUnchanged(
        previousAttachments[field._id],
        previousMultiAttachments[field._id],
        files as File[],
      ) ?? toZipFile(await downloadZip(files as File[]).blob())
  }
  return zippedInputs as T
}
