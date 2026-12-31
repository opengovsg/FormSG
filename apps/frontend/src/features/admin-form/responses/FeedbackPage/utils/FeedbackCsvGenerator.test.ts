import { DateString, FormId } from 'formsg-shared/types'

import { FeedbackCsvGenerator } from './FeedbackCsvGenerator'

describe('FeedbackCsvGenerator', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it.each([
    ['2024-03-01T16:05:00.000Z', '02 Mar 2024 12:05:00 AM'],
    [undefined, '01 Apr 2024 03:30:00 PM'],
  ])(
    'exports the Singapore creation time or defaults to now for created=%s',
    (created, expected) => {
      vi.useFakeTimers().setSystemTime(new Date('2024-04-01T07:30:00.000Z'))
      const csv = new FeedbackCsvGenerator(1, ['Date', 'Comment', 'Rating'])
      csv.addLineFromFeedback({
        formId: 'formId' as FormId,
        submissionId: 'submissionId',
        rating: 5,
        comment: 'great!',
        created: created as DateString | undefined,
        lastModified: '2024-03-05T10:00:00.000Z' as DateString,
      })

      expect(csv.records.join('')).toBe(
        `\uFEFFDate,Comment,Rating\r\n${expected},great!,5\r\n`,
      )
    },
  )
})
