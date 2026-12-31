import { sanitizeFilename, toFilenamePart } from '../filename'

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

describe('toFilenamePart', () => {
  it.each([
    [' Tan/Ah:Kow*?  "Jr" <ok>|\\ ', 100, 'Tan_Ah_Kow__ _Jr_ _ok___'],
    ['receipt\u0000\u0085', 100, 'receipt__'],
    ['a'.repeat(10), 4, 'aaaa'],
    ['你好世界', 7, '你好'],
    ['aaa😀', 6, 'aaa'],
    ['aaa b', 4, 'aaa'],
    ['Tan', 0, ''],
    ['Tan', -5, ''],
  ])('turns %j within %d bytes into %j', (text, maxBytes, expected) => {
    expect(toFilenamePart(text, maxBytes)).toBe(expected)
  })
})
