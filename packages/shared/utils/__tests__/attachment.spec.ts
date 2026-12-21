import { MAX_ATTACHMENTS_PER_FIELD } from '../../constants/attachment'
import {
  findFileNameClash,
  findInvalidFileNameReason,
  formatAttachmentAnswer,
  formatAttachmentAnswerV4,
  getOrderedAttachmentFiles,
  getAttachmentFilenames,
  parseAttachmentId,
} from '../attachment'

describe('formatAttachmentAnswer', () => {
  it.each([
    [{ answer: 'a.pdf;b.jpg', answerArray: ['a.pdf', 'b.jpg'] }, 'a.pdf;b.jpg'],
    [{ answer: 'a.pdf' }, 'a.pdf'],
    [{}, ''],
  ])('formats %j as %j', (response, expected) => {
    expect(formatAttachmentAnswer(response)).toBe(expected)
  })
})

describe('V4 attachment answers', () => {
  const files = {
    second: {
      order: 1,
      value: { filename: 'b.jpg', hasBeenScanned: true, md5Hash: 'def456' },
    },
    first: {
      order: 0,
      value: { filename: 'a.pdf', hasBeenScanned: true, md5Hash: 'abc123' },
    },
  }

  it('reads the files of a multi-file answer by order, with their IDs', () => {
    expect(getOrderedAttachmentFiles(files)?.map(({ id }) => id)).toEqual([
      'first',
      'second',
    ])
    expect(getAttachmentFilenames(files)).toEqual(['a.pdf', 'b.jpg'])
    expect(formatAttachmentAnswerV4(files)).toBe('a.pdf;b.jpg')
  })

  it('reads the files while the server still holds their names and content', () => {
    expect(
      getAttachmentFilenames({
        ...files,
        filename: 'a.pdf;b.jpg',
        content: [],
      }),
    ).toEqual(['a.pdf', 'b.jpg'])
  })

  it.each([
    { value: 'a.pdf', hasBeenScanned: true },
    { first: { order: 0, value: {} } },
    { first: { value: { filename: 'a.pdf' } } },
    undefined,
  ])('lists no names for %j', (answer) => {
    expect(getAttachmentFilenames(answer)).toBeUndefined()
  })

  it('shows a single-file answer as its filename', () => {
    expect(formatAttachmentAnswerV4({ value: 'a.pdf' })).toBe('a.pdf')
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

describe('parseAttachmentId', () => {
  it('distinguishes whole attachments from individual files', () => {
    const fileId = '6b23c3d63639a7a25df81b4a'
    expect(parseAttachmentId('field')).toEqual({ fieldId: 'field' })
    expect(parseAttachmentId(`field:${fileId}`)).toEqual({
      fieldId: 'field',
      fileId,
    })
    expect(parseAttachmentId('field:0')).toEqual({ fieldId: 'field', index: 0 })
    expect(parseAttachmentId(`field:${MAX_ATTACHMENTS_PER_FIELD}`)).toEqual({
      fieldId: 'field',
      index: MAX_ATTACHMENTS_PER_FIELD,
    })
  })

  it.each([':0', 'field:', 'field:00', 'field:-1', 'field:1:2', 'field:1.5'])(
    'rejects %s',
    (id) => {
      expect(parseAttachmentId(id)).toBeUndefined()
    },
  )
})
