import { describe, expect, it } from 'vitest'

import { sanitizeFilename } from './sanitizeFilename'

describe('sanitizeFilename', () => {
  it.each([
    ['Tan / Wei: "Ming"?.csv', 'Tan  Wei Ming.csv'],
    ['con.smith@example.org', '_con.smith@example.org'],
    ['CON?.pdf', '_CON.pdf'],
    ['receipt\u0000\u0085.pdf', 'receipt.pdf'],
    ['report.pdf. ', 'report.pdf'],
    ['..', '_'],
    ['/', '_'],
    ['report.pdf', 'report.pdf'],
  ])('sanitizes %j to %j', (input, expected) => {
    expect(sanitizeFilename(input)).toBe(expected)
  })
})
