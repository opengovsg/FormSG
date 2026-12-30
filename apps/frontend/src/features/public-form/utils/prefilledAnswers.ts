import { isEqual } from 'lodash'

import {
  BasicField,
  FormFieldDto,
  PublicFormViewDto,
  TablesFilledIn,
} from 'formsg-shared/types'

import { FormFieldValue, FormFieldValues } from '~templates/Field'

import { DraftSubmission } from '../PublicFormContext'

/** An answer from Tables in the shape that the field's input holds. */
export const toFieldValue = (
  { fieldType }: Pick<FormFieldDto, 'fieldType'>,
  answer: string | string[],
): FormFieldValue => {
  switch (fieldType) {
    case BasicField.Checkbox:
      return { value: [answer].flat() }
    case BasicField.Radio:
      return { value: String(answer) }
    default:
      return String(answer)
  }
}

/** Whether the form starts with this answer from Tables, and no other. */
export const isFilledFromTables = (
  field: Pick<FormFieldDto, '_id' | 'fieldType'>,
  prefilledAnswers: PublicFormViewDto['prefilledAnswers'],
  initialValues: FormFieldValues,
): boolean => {
  const answer = prefilledAnswers?.[field._id]
  return (
    answer !== undefined &&
    isEqual(initialValues[field._id], toFieldValue(field, answer))
  )
}

/**
 * What to give back with the response, so that Tables can tell an answer that
 * the respondent removed from one that they never saw.
 *
 * @param draft the questions that they saw an answer in before they left
 */
export const getFilledIn = ({
  formFields,
  prefilledAnswers,
  prefilledRecord,
  initialValues,
  draftResponses,
  draft,
}: Pick<PublicFormViewDto, 'prefilledAnswers' | 'prefilledRecord'> & {
  formFields: Pick<FormFieldDto, '_id' | 'fieldType'>[]
  initialValues: FormFieldValues
  draftResponses: FormFieldValues
  draft?: DraftSubmission['fromTables']
}): TablesFilledIn | undefined => {
  if (!prefilledRecord) return
  const { record, person } = prefilledRecord
  const seenBefore = draft?.person === person ? draft.questionIds : []
  const seen = formFields.filter(
    (field) =>
      isFilledFromTables(field, prefilledAnswers, initialValues) ||
      (field._id in draftResponses && seenBefore.includes(field._id)),
  )
  return { record, questionIds: seen.map(({ _id }) => _id) }
}
