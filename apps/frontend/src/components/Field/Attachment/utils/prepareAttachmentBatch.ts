import { canCompressImage } from './canCompressImage'
import { totalFileSize } from './totalFileSize'

type PreparationError = { kind: 'error'; errorMessage: string }
export type PreparedFile = { kind: 'ok'; file: File } | PreparationError

type PreparedBatch =
  | { kind: 'ok'; files: File[] }
  | PreparationError
  | { kind: 'tooLarge' }

export const prepareAttachmentBatch = async (
  files: File[],
  acceptedFiles: File[],
  maxTotalSize: number | undefined,
  prepareFile: (file: File, compressTo?: number) => Promise<PreparedFile>,
): Promise<PreparedBatch> => {
  // Reserve fixed bytes up front without changing the order of the selection.
  const fixedFiles = acceptedFiles.filter((file) => !canCompressImage(file))
  let remaining = maxTotalSize
    ? Math.max(
        0,
        maxTotalSize - totalFileSize(files) - totalFileSize(fixedFiles),
      )
    : undefined

  const nextFiles = [...files]
  for (const file of acceptedFiles) {
    const result = await prepareFile(file, remaining)
    if (result.kind === 'error') return result
    nextFiles.push(result.file)
    if (remaining !== undefined && canCompressImage(file)) {
      remaining = Math.max(0, remaining - result.file.size)
    }
  }

  // Compression targets are best effort. Only accept the actual combined size.
  if (maxTotalSize && totalFileSize(nextFiles) > maxTotalSize) {
    return { kind: 'tooLarge' }
  }
  return { kind: 'ok', files: nextFiles }
}
