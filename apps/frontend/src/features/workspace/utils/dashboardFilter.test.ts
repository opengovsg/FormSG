import { FilterOption } from '../types'

import {
  FILTER_OPTIONS,
  getFilterOptionLabel,
  getFilterOptions,
} from './dashboardFilter'

const t = ((key: string) =>
  ({
    'features.workspace.search.legacyFilterLabel': 'Legacy forms',
    'features.workspace.search.archivedFilterLabel': 'Archived forms',
  })[key] ?? key) as never

describe('dashboardFilter', () => {
  it('offers Archived forms after Legacy forms only when the archive flag is on', () => {
    expect(getFilterOptions(false)).toEqual(FILTER_OPTIONS)
    expect(getFilterOptions(true)).toEqual([
      ...FILTER_OPTIONS,
      FilterOption.ArchivedForms,
    ])
    expect(getFilterOptions(true).at(-2)).toBe(FilterOption.LegacyForms)
  })

  it('labels Legacy and Archived through i18n and leaves the rest as enum values', () => {
    expect(getFilterOptionLabel(FilterOption.LegacyForms, t)).toBe(
      'Legacy forms',
    )
    expect(getFilterOptionLabel(FilterOption.ArchivedForms, t)).toBe(
      'Archived forms',
    )
    expect(getFilterOptionLabel(FilterOption.OpenForms, t)).toBe('Open forms')
  })
})
