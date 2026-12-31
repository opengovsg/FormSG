import { useTranslation } from 'react-i18next'

import { FormResponseMode } from 'formsg-shared/types'

/**
 * Resolves the badge label shown for a form's response mode.
 *
 * Storage mode (Encrypt) forms are labelled "Legacy" and Multi-respondent
 * forms carry no badge at all. Every other mode keeps its existing label.
 *
 * @returns the badge label, or `null` when no badge should be shown.
 */
export const useResponseModeBadgeLabel = (
  responseMode?: FormResponseMode,
): string | null => {
  const { t } = useTranslation()

  if (!responseMode) return null
  if (responseMode === FormResponseMode.Multirespondent) return null
  if (responseMode === FormResponseMode.Encrypt)
    return t('features.adminForm.meta.legacyResponseModeText')

  return t(`features.adminForm.meta.responseModeText.${responseMode}`)
}
