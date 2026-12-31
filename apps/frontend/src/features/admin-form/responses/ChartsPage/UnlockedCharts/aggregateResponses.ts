import { removeStopwords } from 'stopword'

import { BasicField, FormFieldDto } from 'formsg-shared/types'

import { DecryptedSubmission } from '../../AdminSubmissionsService'

import { FIELD_TO_CHART } from './components/FormChart'
import { WordCloudProps } from './components/WordCloud'

export type FieldAggregate =
  | { kind: 'counts'; counts: [string, number][] }
  | { kind: 'words'; words: WordCloudProps['words'] }

const isWordCloudField = (fieldType: BasicField) =>
  fieldType === BasicField.ShortText || fieldType === BasicField.LongText

const increment = (counts: Map<string, number>, key: string) =>
  counts.set(key, (counts.get(key) || 0) + 1)

const countWords = (counts: Map<string, number>, answer: string) =>
  removeStopwords(answer.split(' ')).forEach((word) =>
    increment(counts, word.replace(/\W|_/g, '').toLowerCase()),
  )

export const aggregateResponses = (
  formFields: FormFieldDto[],
  data: DecryptedSubmission[],
): Map<string, FieldAggregate> => {
  const fieldsById = new Map<
    string,
    { isWords: boolean; counts: Map<string, number> }
  >()
  formFields.forEach((formField) => {
    const isWords = isWordCloudField(formField.fieldType)
    if (!isWords && !FIELD_TO_CHART.get(formField.fieldType)) return
    const counts = new Map<string, number>()
    if (formField.fieldType === BasicField.Rating) {
      for (let i = 1; i <= formField.ratingOptions.steps; i += 1) {
        counts.set(String(i), 0)
      }
    }
    fieldsById.set(formField._id, { isWords, counts })
  })

  data.forEach(({ responses }) => {
    responses.forEach((response) => {
      const field = fieldsById.get(response._id)
      if (!field) return
      if (field.isWords) {
        if (response.answer) countWords(field.counts, response.answer)
        return
      }
      if (response.answer) {
        increment(field.counts, response.answer)
      } else if (response.answerArray) {
        response.answerArray.forEach((answer) => {
          if (typeof answer === 'string') increment(field.counts, answer)
        })
      }
    })
  })

  return new Map(
    Array.from(fieldsById, ([id, { isWords, counts }]) => [
      id,
      isWords
        ? {
            kind: 'words',
            words: Array.from(counts, ([text, value]) => ({ text, value })),
          }
        : { kind: 'counts', counts: Array.from(counts) },
    ]),
  )
}
