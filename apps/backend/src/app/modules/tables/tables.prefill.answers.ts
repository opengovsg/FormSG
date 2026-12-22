import {
  BasicField,
  FormFieldDto,
  TablesPrefilledAnswers,
} from 'formsg-shared/types'
import { isRight } from 'fp-ts/lib/Either'
import moment from 'moment-timezone'

import {
  constructCheckboxFieldValidator,
  constructSingleAnswerValidator,
} from '../../utils/field-validation/answerValidator.factory'
import {
  ProcessedCheckboxResponse,
  ProcessedSingleAnswerResponse,
} from '../submission/submission.types'

/** The second is how a date reads that a form sent to a text column. */
const DATE_FORMATS = ['YYYY-MM-DD', 'D MMM YYYY', 'DD MMM YYYY']

/** The options with these names. None if one is missing, "Others" included. */
const findOptions = (names: string[], options: string[]) => {
  const found = names.map((name) =>
    options.find((option) => option.trim() === name.trim()),
  )
  return found.every((option) => option !== undefined) ? found : []
}

const isValidAnswer = (field: FormFieldDto, answer: string) =>
  isRight(
    constructSingleAnswerValidator(field as never)({
      answer,
      fieldType: field.fieldType,
    } as ProcessedSingleAnswerResponse),
  )

/**
 * The answer that a value from Tables gives to a question, checked against the
 * question as it is now. Nothing if it does not fit.
 */
const toAnswer = (
  field: FormFieldDto,
  value: string | string[],
): string | string[] | undefined => {
  const values = [value].flat()
  switch (field.fieldType) {
    case BasicField.Checkbox: {
      const answerArray = findOptions(values, field.fieldOptions)
      const isValid = constructCheckboxFieldValidator(field as never)({
        answerArray,
        fieldType: field.fieldType,
      } as ProcessedCheckboxResponse)
      return isRight(isValid) ? answerArray : undefined
    }
    case BasicField.Dropdown:
    case BasicField.Radio: {
      const [option] =
        values.length === 1 ? findOptions(values, field.fieldOptions) : []
      return option !== undefined && isValidAnswer(field, option)
        ? option
        : undefined
    }
    case BasicField.Date: {
      const date = moment(values.join(), DATE_FORMATS, true)
      return date.isValid() && isValidAnswer(field, date.format('DD MMM YYYY'))
        ? date.format('DD/MM/YYYY')
        : undefined
    }
    default: {
      const text = values.join(', ').trim()
      return isValidAnswer(field, text) ? text : undefined
    }
  }
}

/** The answers among these values that fit, or nothing if there are none. */
export const toPrefilledAnswers = (
  fields: FormFieldDto[],
  values: Record<string, string | string[]>,
): TablesPrefilledAnswers | undefined => {
  const answers = fields.flatMap((field): [string, string | string[]][] => {
    const value = values[field._id]
    const answer = value === undefined ? undefined : toAnswer(field, value)
    return answer === undefined ? [] : [[field._id, answer]]
  })
  return answers.length ? Object.fromEntries(answers) : undefined
}
