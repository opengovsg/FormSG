import { renderHook } from '@testing-library/react'

import { useResultsPageSize } from './useResultsPageSize'

let flagValue: unknown

vi.mock('@growthbook/growthbook-react', () => ({
  useFeatureValue: (_key: string, fallback: unknown) => flagValue ?? fallback,
}))

describe('useResultsPageSize', () => {
  it.each([
    [undefined, 50],
    [20, 20],
    [0, 50],
    [-5, 50],
    [12.5, 50],
    ['30', 50],
  ])('reads %p as a page size of %p', (value, expected) => {
    flagValue = value
    const { result } = renderHook(() => useResultsPageSize())
    expect(result.current).toBe(expected)
  })
})
