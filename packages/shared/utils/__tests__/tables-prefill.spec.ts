import { BasicField, MyInfoAttribute } from '../../types/field'
import { FormAuthType } from '../../types/form'
import { getTablesFillableFields, usesSingpassLogin } from '../tables-prefill'

const field = (fieldType: BasicField, more: object = {}) => ({
  _id: fieldType + JSON.stringify(more),
  fieldType,
  ...more,
})

describe('getTablesFillableFields', () => {
  it('should leave out fields that are verified or that a login fills', () => {
    const fillable = [
      field(BasicField.ShortText),
      field(BasicField.LongText),
      field(BasicField.Number),
      field(BasicField.Decimal),
      field(BasicField.Date),
      field(BasicField.Dropdown),
      field(BasicField.Radio),
      field(BasicField.Checkbox),
    ]
    const others = [
      field(BasicField.Email),
      field(BasicField.Mobile),
      field(BasicField.Nric),
      field(BasicField.Attachment),
      field(BasicField.ShortText, { myInfo: { attr: MyInfoAttribute.Name } }),
      field(BasicField.Date, { myInfo: { attr: MyInfoAttribute.DateOfBirth } }),
    ]

    expect(getTablesFillableFields([...others, ...fillable])).toEqual(fillable)
  })

  it('should leave out fields of later steps', () => {
    const [name, note] = [
      field(BasicField.ShortText),
      field(BasicField.LongText),
    ]

    expect(
      getTablesFillableFields(
        [name, note],
        [{ edit: [name._id] }, { edit: [note._id] }],
      ),
    ).toEqual([name])
  })
})

describe('usesSingpassLogin', () => {
  it('should hold only for logins of a person', () => {
    expect(Object.values(FormAuthType).filter(usesSingpassLogin)).toEqual([
      FormAuthType.SP,
      FormAuthType.MyInfo,
    ])
  })
})
