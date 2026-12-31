import { BasicField, FormFieldDto } from 'formsg-shared/types'

import { DecryptedSubmission } from '../../AdminSubmissionsService'

import { aggregateResponses } from './aggregateResponses'

const field = (
  _id: string,
  fieldType: BasicField,
  extra: Record<string, unknown> = {},
) => ({ _id, fieldType, title: _id, ...extra }) as unknown as FormFieldDto

const submission = (
  ...responses: { _id: string; answer?: string; answerArray?: unknown[] }[]
) =>
  ({
    responses: responses.map((response) => ({
      question: response._id,
      fieldType: 'textfield',
      ...response,
    })),
  }) as unknown as DecryptedSubmission

describe('aggregateResponses', () => {
  it('counts single answers, multi answers and every rating step', () => {
    const result = aggregateResponses(
      [
        field('radio', BasicField.Radio),
        field('checkbox', BasicField.Checkbox),
        field('rating', BasicField.Rating, {
          ratingOptions: { steps: 3, shape: 'Star' },
        }),
      ],
      [
        submission(
          { _id: 'radio', answer: 'Yes' },
          { _id: 'checkbox', answerArray: ['A', 'B'] },
          { _id: 'rating', answer: '3' },
        ),
        submission(
          { _id: 'radio', answer: 'Yes' },
          { _id: 'checkbox', answerArray: ['A'] },
        ),
      ],
    )

    expect(result.get('radio')).toEqual({
      kind: 'counts',
      counts: [['Yes', 2]],
    })
    expect(result.get('checkbox')).toEqual({
      kind: 'counts',
      counts: [
        ['A', 2],
        ['B', 1],
      ],
    })
    expect(result.get('rating')).toEqual({
      kind: 'counts',
      counts: [
        ['1', 0],
        ['2', 0],
        ['3', 1],
      ],
    })
  })

  it('counts lowercased words without stopwords or punctuation for text fields', () => {
    const result = aggregateResponses(
      [field('text', BasicField.ShortText)],
      [
        submission({ _id: 'text', answer: 'The Cat!' }),
        submission({ _id: 'text', answer: 'a cat' }),
      ],
    )

    expect(result.get('text')).toEqual({
      kind: 'words',
      words: [{ text: 'cat', value: 2 }],
    })
  })

  it('skips fields charts cannot show', () => {
    const result = aggregateResponses(
      [field('email', BasicField.Email)],
      [submission({ _id: 'email', answer: 'a@b.com' })],
    )

    expect(result.has('email')).toBe(false)
  })
})
