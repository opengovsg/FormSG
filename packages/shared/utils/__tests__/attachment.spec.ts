import {
  formatAttachmentAnswer,
  formatAttachmentAnswerV4,
  getOrderedAttachmentFiles,
  getAttachmentFilenames,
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
