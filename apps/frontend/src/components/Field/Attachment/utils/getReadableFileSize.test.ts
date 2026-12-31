import { describe, expect, it } from 'vitest'

import { getFileSizeInUnitOf } from './getReadableFileSize'

describe('getFileSizeInUnitOf', () => {
  it.each([
    [100_000, 250_000, 100],
    [1_500_000, 20_000_000, 1.5],
    [2, 1_000_000, 0],
    [0, 0, 0],
  ])('gives %d bytes against %d as %d', (bytes, reference, expected) => {
    expect(getFileSizeInUnitOf(bytes, reference)).toBe(expected)
  })
})
