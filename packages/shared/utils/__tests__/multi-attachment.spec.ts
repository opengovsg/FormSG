import { MAX_ATTACHMENT_NAME_BYTES } from '../../constants/attachment'
import {
  findFileNameClash,
  findInvalidFileNameReason,
  formatAttachmentAnswer,
  getAttachmentDownloadPrefix,
  getMultiAttachmentZipName,
  toSafeZipEntryName,
} from '../multi-attachment'

describe('formatAttachmentAnswer', () => {
  it.each([
    [
      { answer: 'Question 2.zip', answerArray: ['a.pdf', 'b.jpg'] },
      'a.pdf;b.jpg',
    ],
    [{ answer: 'a.pdf' }, 'a.pdf'],
    [{}, ''],
  ])('formats %j as %j', (response, expected) => {
    expect(formatAttachmentAnswer(response)).toBe(expected)
  })
})

describe('getMultiAttachmentZipName', () => {
  const byteLength = (value: string) => new TextEncoder().encode(value).length

  it.each([
    ['Supporting documents', 'Question 3 - Supporting documents.zip'],
    [' Payslips: Jan/Feb? ', 'Question 3 - Payslips_ Jan_Feb_.zip'],
    [' / ', 'Question 3 - _.zip'],
    ['   ', 'Question 3.zip'],
    [undefined, 'Question 3.zip'],
  ])('names the zip for title %j as %j', (title, expected) => {
    expect(getMultiAttachmentZipName(3, title)).toBe(expected)
  })

  it.each([
    ['English', 'a'],
    ['Chinese', '你'],
    ['emoji', '😀'],
  ])('keeps a long %s title within 100 bytes', (_, character) => {
    const name = getMultiAttachmentZipName(3, character.repeat(100))
    expect(byteLength(name)).toBeLessThanOrEqual(100)
    expect(name).toMatch(new RegExp(`^Question 3 - ${character}+\\.zip$`, 'u'))
  })

  it('fills the budget exactly with single-byte characters', () => {
    const titleBytes = 100 - byteLength('Question 3 - .zip')
    expect(getMultiAttachmentZipName(3, 'a'.repeat(100))).toBe(
      `Question 3 - ${'a'.repeat(titleBytes)}.zip`,
    )
  })
})

describe('toSafeZipEntryName', () => {
  it('removes characters that would break a zip entry name', () => {
    expect(toSafeZipEntryName('Tan / Wei: "Ming"?.csv')).toBe(
      'Tan  Wei Ming.csv',
    )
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

describe('MAX_ATTACHMENT_NAME_BYTES', () => {
  it('fits a downloaded file name in the 255 bytes file systems allow', () => {
    const longestPrefix = getAttachmentDownloadPrefix(Number.MAX_SAFE_INTEGER)

    expect(longestPrefix.length + MAX_ATTACHMENT_NAME_BYTES).toBeLessThan(255)
  })
})
