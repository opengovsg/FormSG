import { compareQuestions, diffWords } from './compareVersions'

describe('diffWords', () => {
  it.each([
    ['Full name', 'Full name', [{ text: 'Full name' }]],
    [
      'Bank account number',
      'Bank account number (DBS only)',
      [
        { text: 'Bank account number' },
        { text: ' (DBS only)', change: 'added' },
      ],
    ],
    [
      'Date of birth',
      'Date of arrival',
      [
        { text: 'Date of ' },
        { text: 'birth', change: 'removed' },
        { text: 'arrival', change: 'added' },
      ],
    ],
    [
      'Project description',
      'Describe your project',
      [
        { text: 'Project description', change: 'removed' },
        { text: 'Describe your project', change: 'added' },
      ],
    ],
  ])('compares %j with %j', (before, after, expected) => {
    expect(diffWords(before, after)).toEqual(expected)
  })
})

describe('compareQuestions', () => {
  it('keeps removed questions in their old place', () => {
    const q = (_id: string, title: string) => ({ _id, title })
    const rows = compareQuestions(
      [q('a', 'Name'), q('b', 'NRIC'), q('c', 'Bank')],
      [q('a', 'Name'), q('c', 'Bank account'), q('d', 'Email')],
    )
    expect(rows.map((r) => [r.question._id, r.status])).toEqual([
      ['a', 'unchanged'],
      ['b', 'removed'],
      ['c', 'edited'],
      ['d', 'added'],
    ])
  })

  it('marks a moved field and leaves the fields around it unchanged', () => {
    const q = (_id: string) => ({ _id, title: _id })
    const rows = compareQuestions(
      [q('a'), q('b'), q('c'), q('d')],
      [q('a'), q('d'), q('b'), q('c')],
    )
    expect(rows.map((r) => [r.question._id, r.status])).toEqual([
      ['a', 'unchanged'],
      ['d', 'moved'],
      ['b', 'unchanged'],
      ['c', 'unchanged'],
    ])
  })
})
