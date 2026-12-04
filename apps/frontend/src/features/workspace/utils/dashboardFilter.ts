import { TFunction } from 'i18next'

import { FilterOption } from '../types'

// Response-mode distinctions are hidden from admins; the single "Legacy"
// option matches Encrypt (Storage mode) forms.
export const FILTER_OPTIONS: FilterOption[] = [
  FilterOption.AllForms,
  FilterOption.OpenForms,
  FilterOption.ClosedForms,
  FilterOption.LegacyForms,
]

/**
 * Resolves the label shown for a filter option. Only the "Legacy" option is
 * translated; every other option renders its enum value as before (the value
 * doubles as the menu/URL key, which must stay stable).
 */
export const getFilterOptionLabel = (
  option: FilterOption,
  t: TFunction,
): string =>
  option === FilterOption.LegacyForms
    ? t('features.workspace.search.legacyFilterLabel')
    : option
