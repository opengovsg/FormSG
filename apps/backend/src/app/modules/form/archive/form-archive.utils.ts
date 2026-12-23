import { GrowthBook } from '@growthbook/growthbook'
import { featureFlags } from 'formsg-shared/constants'
import { FormArchiveStatus } from 'formsg-shared/types'

type HasArchiveMetadata = {
  archiveMetadata?: { status: string } | null
}

export const isFormArchivePending = (
  form: HasArchiveMetadata | null | undefined,
): boolean => form?.archiveMetadata?.status === FormArchiveStatus.Pending

export const isInactiveFormArchiveEnabledFor = (
  growthbook: GrowthBook | undefined,
  { adminEmail, formId }: { adminEmail?: string; formId: string },
): boolean => {
  if (!growthbook) return false
  void growthbook.setAttributes({
    ...growthbook.getAttributes(),
    formId,
    adminEmail,
  })
  return growthbook.isOn(featureFlags.inactiveFormArchive)
}
