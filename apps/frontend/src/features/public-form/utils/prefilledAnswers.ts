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

/**
 * What to give back with the response, so that Tables can tell an answer that
 * the respondent removed from one that they never saw.
 *
 * @param draft the questions that they saw an answer in before they left
 */
export const getFilledIn = ({
  formFields,
  prefilledAnswers = {},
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
    ({ _id, fieldType }) =>
      (_id in prefilledAnswers &&
        isEqual(
          initialValues[_id],
          toFieldValue({ fieldType }, prefilledAnswers[_id]),
        )) ||
      (_id in draftResponses && seenBefore.includes(_id)),
  )
  return { record, questionIds: seen.map(({ _id }) => _id) }
}
