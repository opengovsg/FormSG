import { renderHook } from '@testing-library/react'

import { useResultsSortLimit } from './useResultsSortLimit'

let flagValue: unknown

vi.mock('@growthbook/growthbook-react', () => ({
  useFeatureValue: (_key: string, fallback: unknown) => flagValue ?? fallback,
}))

describe('useResultsSortLimit', () => {
  it.each([
    [undefined, 1000],
    [5000, 5000],
    [0, 0],
    [-1, 1000],
    [10.5, 1000],
    ['2000', 1000],
  ])('reads %p as a sort limit of %p', (value, expected) => {
    flagValue = value
    const { result } = renderHook(() => useResultsSortLimit())
    expect(result.current).toBe(expected)
  })
})
