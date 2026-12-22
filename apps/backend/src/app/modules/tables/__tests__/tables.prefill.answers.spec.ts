import { generateDefaultField } from '__tests__/unit/backend/helpers/generate-form-data'
import {
  BasicField,
  DateSelectedValidation,
  FormFieldDto,
  InvalidDaysOptions,
  NumberSelectedValidation,
  TextSelectedValidation,
} from 'formsg-shared/types'

import { toPrefilledAnswers } from '../tables.prefill.answers'

const fill = (
  fieldType: BasicField,
  value: string | string[],
  more: object = {},
) => {
  const field = generateDefaultField(fieldType, more) as unknown as FormFieldDto
  return toPrefilledAnswers([field], { [field._id]: value })?.[field._id]
}

describe('toPrefilledAnswers', () => {
  const FIELD_OPTIONS = { fieldOptions: ['First aid', 'Usher ', 'Others: x'] }

  it.each([
    [BasicField.ShortText, 'Mei Lin ', 'Mei Lin', {}],
    [
      BasicField.LongText,
      'One\nTwo',
      'One\nTwo',
      { ValidationOptions: { selectedValidation: null } },
    ],
    [BasicField.ShortText, ['A', 'B'], 'A, B', {}],
    [BasicField.Number, '0042', '0042', {}],
    [BasicField.Decimal, '1250.50', '1250.50', {}],
    [BasicField.Date, '2027-01-05', '05/01/2027', {}],
    [BasicField.Date, '5 Jan 2027', '05/01/2027', {}],
    [BasicField.Date, '05 Jan 2027', '05/01/2027', {}],
    [BasicField.Dropdown, 'First aid', 'First aid', FIELD_OPTIONS],
    [BasicField.Radio, 'First aid', 'First aid', FIELD_OPTIONS],
    [BasicField.Radio, ['First aid'], 'First aid', FIELD_OPTIONS],
    // The option as the question has it.
    [BasicField.Radio, 'Usher', 'Usher ', FIELD_OPTIONS],
    [BasicField.Checkbox, 'Usher', ['Usher '], FIELD_OPTIONS],
    [
      BasicField.Checkbox,
      ['Usher', 'First aid'],
      ['Usher ', 'First aid'],
      FIELD_OPTIONS,
    ],
  ])('should fill in a %s with %j', (fieldType, value, expected, more) => {
    expect(fill(fieldType, value, more)).toEqual(expected)
  })

  const othersRadioButton = { ...FIELD_OPTIONS, othersRadioButton: true }
  const range = (customMin: number, customMax: number) => ({
    ValidationOptions: {
      selectedValidation: NumberSelectedValidation.Range,
      RangeValidationOptions: { customMin, customMax },
      LengthValidationOptions: {},
    },
  })
  const counted = (customMin: number, customMax: number) => ({
    ...FIELD_OPTIONS,
    validateByValue: true,
    ValidationOptions: { customMin, customMax },
  })
  it.each([
    ['a blank', BasicField.ShortText, '  ', {}],
    [
      'text that is too long',
      BasicField.ShortText,
      'abcdef',
      {
        ValidationOptions: {
          selectedValidation: TextSelectedValidation.Maximum,
          customVal: 5,
        },
      },
    ],
    ['a word for a number', BasicField.Number, 'ten', {}],
    ['a decimal for a whole number', BasicField.Number, '1.5', {}],
    ['a number out of range', BasicField.Number, '11', range(1, 10)],
    [
      'a decimal out of range',
      BasicField.Decimal,
      '10.5',
      { ValidationOptions: { customMin: 1, customMax: 10 } },
    ],
    ['a word for a date', BasicField.Date, 'soon', {}],
    ['a day that does not exist', BasicField.Date, '2027-02-30', {}],
    [
      'a date that is too early',
      BasicField.Date,
      '2020-01-01',
      {
        dateValidation: {
          selectedDateValidation: DateSelectedValidation.NoPast,
        },
      },
    ],
    [
      'a day of the week that is not allowed',
      BasicField.Date,
      '2027-01-04',
      { invalidDays: [InvalidDaysOptions.Monday] },
    ],
    ['an option that is gone', BasicField.Dropdown, 'Driver', FIELD_OPTIONS],
    ['an option that is gone', BasicField.Radio, 'Driver', FIELD_OPTIONS],
    ['an unknown option', BasicField.Radio, 'Driver', othersRadioButton],
    ['others', BasicField.Radio, 'Others: a driver', othersRadioButton],
    ['others', BasicField.Checkbox, ['Others: a driver'], othersRadioButton],
    ['two options', BasicField.Radio, ['First aid', 'Usher'], FIELD_OPTIONS],
    [
      'one option of several that is gone',
      BasicField.Checkbox,
      ['Usher', 'Driver'],
      FIELD_OPTIONS,
    ],
    ['the same twice', BasicField.Checkbox, ['Usher', 'Usher'], FIELD_OPTIONS],
    ['no options', BasicField.Checkbox, [], FIELD_OPTIONS],
    ['too few', BasicField.Checkbox, ['Usher'], counted(2, 3)],
    ['too many', BasicField.Checkbox, ['Usher', 'First aid'], counted(1, 1)],
  ])('should leave out %s in a %s', (_what, fieldType, value, more) => {
    expect(fill(fieldType, value, more)).toBeUndefined()
  })

  it('should leave out only the field that does not fit', () => {
    const [name, age] = [BasicField.ShortText, BasicField.Number].map(
      (type) => generateDefaultField(type) as unknown as FormFieldDto,
    )

    expect(
      toPrefilledAnswers([name, age], {
        [name._id]: 'Mei',
        [age._id]: 'ten',
        unknown: 'Not a question',
      }),
    ).toEqual({ [name._id]: 'Mei' })
  })
})
