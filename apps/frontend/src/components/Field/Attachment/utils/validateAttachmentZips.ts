import {
  createZipBudget,
  getFileExtension,
  getInvalidFileExtensionsInZip,
  MAX_ZIP_ENTRY_COUNT,
  MAX_ZIP_UNZIPPED_BYTES,
} from 'formsg-shared/utils/file-validation'

export const validateAttachmentZips = async (files: File[]) => {
  const budget = createZipBudget()
  try {
    for (const file of files) {
      if (getFileExtension(file.name) !== '.zip') continue
      const invalid = await getInvalidFileExtensionsInZip(file, budget)
      if (invalid.length)
        return { error: 'zipFileInvalidType', extensions: invalid } as const
    }
  } catch {
    if (
      budget.entryCount > MAX_ZIP_ENTRY_COUNT ||
      budget.unzippedBytes > MAX_ZIP_UNZIPPED_BYTES
    ) {
      return { error: 'zipLimitExceeded' } as const
    }
    return { error: 'zipParsing' } as const
  }
}
