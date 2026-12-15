import {
  findFileNameClash,
  findInvalidFileNameReason,
  formatAttachmentAnswer,
} from '../multi-attachment'

describe('formatAttachmentAnswer', () => {
  it.each([
    [{ answer: 'a.pdf;b.jpg', answerArray: ['a.pdf', 'b.jpg'] }, 'a.pdf;b.jpg'],
    [{ answer: 'a.pdf' }, 'a.pdf'],
    [{}, ''],
  ])('formats %j as %j', (response, expected) => {
    expect(formatAttachmentAnswer(response)).toBe(expected)
  })
})

describe('findFileNameClash', () => {
  it.each([
    [['a.pdf', 'b.pdf'], undefined],
    [['a.pdf', 'a.pdf'], 'a.pdf'],
    [['A.pdf', 'a.pdf'], 'a.pdf'],
    [['caf\u00e9.pdf', 'cafe\u0301.pdf'], 'cafe\u0301.pdf'],
    [['a:b.pdf', 'ab.pdf'], 'ab.pdf'],
    [['a.pdf', ''], ''],
    [['Invoice 1\\2.pdf', 'other.pdf'], undefined],
  ])('finds the clash in %j', (names, expected) => {
    expect(findFileNameClash(names)?.name).toBe(expected)
  })
})

describe('findInvalidFileNameReason', () => {
  it.each([
    [['a.pdf', 'caf\u00e9.pdf'], undefined],
    [['a.pdf', 'run.exe\u0000.pdf'], 'filename_contains_control_character'],
    [['a'.repeat(196) + '.pdf'], undefined],
    [['a'.repeat(197) + '.pdf'], 'filename_exceeds_byte_limit'],
    [['\u4e00'.repeat(67) + '.pdf'], 'filename_exceeds_byte_limit'],
  ])('finds the invalid name in %j', (names, expected) => {
    expect(findInvalidFileNameReason(names)).toBe(expected)
  })
})
