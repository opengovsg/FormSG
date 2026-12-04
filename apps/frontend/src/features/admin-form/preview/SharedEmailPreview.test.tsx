import { renderHook } from '@testing-library/react'

import { EmailPreviewOption } from './emailPreviewCatalog'
import { useSharedEmailPreview } from './SharedEmailPreview'

vi.mock('../common/queries', () => ({ useAdminForm: () => ({}) }))
vi.mock('../settings/queries', () => ({ useAdminFormSettings: () => ({}) }))

it('follows URL changes while mounted and falls back to the snapshot then the first email', () => {
  const snapshot: EmailPreviewOption[] = ['first', 'second', 'third'].map(
    (value) => ({
      value,
      label: value,
      props: { kind: 'confirmation', formTitle: 'Workshop' },
    }),
  )
  const { result, rerender } = renderHook(
    ({ urlSelection, snapshotSelection }) =>
      useSharedEmailPreview({
        enabled: true,
        snapshot,
        urlSelection,
        snapshotSelection,
      }),
    { initialProps: { urlSelection: 'third', snapshotSelection: 'second' } },
  )
  expect(result.current.selected?.value).toBe('third')
  rerender({ urlSelection: 'first', snapshotSelection: 'second' })
  expect(result.current.selected?.value).toBe('first')
  rerender({ urlSelection: 'missing', snapshotSelection: 'second' })
  expect(result.current.selected?.value).toBe('second')
  rerender({ urlSelection: 'missing', snapshotSelection: 'removed' })
  expect(result.current.selected?.value).toBe('first')
})
