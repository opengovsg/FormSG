import { FormMetadata, FormOrigin, FormResponseMode } from 'formsg-shared/types'

export const buildFormClientMetadata = ({
  isPaperTrackingSetUpPageEnabled,
  formOrigin,
  formResponseMode,
}: {
  isPaperTrackingSetUpPageEnabled: boolean
  formOrigin: FormOrigin | undefined
  formResponseMode: FormResponseMode
}): Pick<FormMetadata, 'formOrigins'> | undefined => {
  // Legacy (storage mode) set-up skips the origin question.
  const isLegacySetup = formResponseMode === FormResponseMode.Encrypt

  if (!isPaperTrackingSetUpPageEnabled || isLegacySetup || !formOrigin) {
    return undefined
  }

  return { formOrigins: { value: [formOrigin] } }
}
