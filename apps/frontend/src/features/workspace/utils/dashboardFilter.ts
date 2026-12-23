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

/** The filter options to offer; "Archived forms" only once the archive experience is on. */
export const getFilterOptions = (includeArchived: boolean): FilterOption[] =>
  includeArchived
    ? [...FILTER_OPTIONS, FilterOption.ArchivedForms]
    : FILTER_OPTIONS

/**
 * Resolves the label shown for a filter option. Only the "Legacy" option is
 * translated; every other option renders its enum value as before (the value
 * doubles as the menu/URL key, which must stay stable).
 */
export const getFilterOptionLabel = (
  option: FilterOption,
  t: TFunction,
): string => {
  switch (option) {
    case FilterOption.LegacyForms:
      return t('features.workspace.search.legacyFilterLabel')
    case FilterOption.ArchivedForms:
      return t('features.workspace.search.archivedFilterLabel')
    default:
      return option
  }
}
