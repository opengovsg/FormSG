import { BasicField, FormFieldDto } from 'formsg-shared/types'

import { FormFieldValue } from '~templates/Field'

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
