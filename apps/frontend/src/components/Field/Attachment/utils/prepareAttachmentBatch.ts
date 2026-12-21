import { canCompressImage } from './canCompressImage'
import { totalFileSize } from './totalFileSize'

type PreparationError = { kind: 'error'; errorMessage: string }
export type PreparedFile = { kind: 'ok'; file: File } | PreparationError

type PreparedBatch =
  | { kind: 'ok'; files: File[] }
  | PreparationError
  | { kind: 'tooLarge' }

const getImageSizeCap = (selection: File[], availableBytes: number) => {
  const imageSizes: number[] = []
  let remaining = availableBytes
  for (const file of selection) {
    if (canCompressImage(file)) imageSizes.push(file.size)
    else remaining -= file.size
  }
  if (!imageSizes.length) return undefined
  if (remaining <= 0) return 0

  // Keep small originals and redistribute their unused share. Once the
  // smallest remaining image exceeds its share, all larger ones do too.
  imageSizes.sort((a, b) => a - b)
  for (const [index, size] of imageSizes.entries()) {
    const share = Math.floor(remaining / (imageSizes.length - index))
    if (size > share) return share
    remaining -= size
  }
  return undefined
}

export const prepareAttachmentBatch = async (
  files: File[],
  acceptedFiles: File[],
  maxTotalSize: number | undefined,
  prepareFile: (file: File, compressTo?: number) => Promise<PreparedFile>,
): Promise<PreparedBatch> => {
  const imageSizeCap = maxTotalSize
    ? getImageSizeCap(acceptedFiles, maxTotalSize - totalFileSize(files))
    : undefined
  if (imageSizeCap === 0) return { kind: 'tooLarge' }

  const nextFiles = [...files]
  for (const file of acceptedFiles) {
    const result = await prepareFile(file, imageSizeCap)
    if (result.kind === 'error') return result
    nextFiles.push(result.file)
  }

  // Compression targets are best effort. Only accept the actual combined size.
  if (maxTotalSize && totalFileSize(nextFiles) > maxTotalSize) {
    return { kind: 'tooLarge' }
  }
  return { kind: 'ok', files: nextFiles }
}
