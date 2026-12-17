import {
  formatAttachmentAnswer,
  formatAttachmentAnswerV4,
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
  const files = [
    { filename: 'a.pdf', hasBeenScanned: true, md5Hash: 'abc123' },
    { filename: 'b.jpg', hasBeenScanned: true, md5Hash: 'def456' },
  ]

  it('reads the names of a multi-file answer in order', () => {
    expect(getAttachmentFilenames({ value: files })).toEqual(['a.pdf', 'b.jpg'])
    expect(formatAttachmentAnswerV4({ value: files })).toBe('a.pdf;b.jpg')
  })

  it.each([{ value: 'a.pdf' }, { value: [{}] }, undefined])(
    'lists no names for %j',
    (answer) => {
      expect(getAttachmentFilenames(answer)).toBeUndefined()
    },
  )

  it('shows a single-file answer as its filename', () => {
    expect(formatAttachmentAnswerV4({ value: 'a.pdf' })).toBe('a.pdf')
  })
})
