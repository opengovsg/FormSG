import { useFeatureIsOn } from '@growthbook/growthbook-react'

import { featureFlags } from 'formsg-shared/constants'
import {
  FormArchiveMetadata,
  FormArchiveStatus,
} from 'formsg-shared/types/form/form'

type HasArchiveMetadata = { archiveMetadata?: FormArchiveMetadata }

export const isFormArchivePending = (
  form: HasArchiveMetadata | null | undefined,
): boolean => form?.archiveMetadata?.status === FormArchiveStatus.Pending

export const useIsInactiveFormArchiveEnabled = (): boolean =>
  useFeatureIsOn(featureFlags.inactiveFormArchive)

/**
 * True when the form has been flagged as inactive and the archive experience
 * is switched on for the current admin.
 */
export const useIsFormArchivePending = (
  form: HasArchiveMetadata | null | undefined,
): boolean => {
  const isEnabled = useIsInactiveFormArchiveEnabled()
  return isEnabled && isFormArchivePending(form)
}
