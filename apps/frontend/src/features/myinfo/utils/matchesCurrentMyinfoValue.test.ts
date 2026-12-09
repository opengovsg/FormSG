import {
  BasicField,
  FormFieldDto,
  MyInfoAttribute,
} from 'formsg-shared/types/field'

import { matchesCurrentMyinfoValue } from './matchesCurrentMyinfoValue'

describe('matchesCurrentMyinfoValue', () => {
  it('compares the displayed mobile number and ignores OTP metadata', () => {
    const field = {
      fieldType: BasicField.Mobile,
      myInfo: { attr: MyInfoAttribute.MobileNo },
      fieldValue: '+6591234567',
    } as FormFieldDto
    expect(
      matchesCurrentMyinfoValue(field, {
        value: '+6591234567',
        signature: 'signed',
      }),
    ).toBe(true)
    expect(matchesCurrentMyinfoValue(field, { value: '+6591234568' })).toBe(
      false,
    )
  })

  it('compares a Myinfo date in the same format as the form input', () => {
    const field = {
      fieldType: BasicField.Date,
      myInfo: { attr: MyInfoAttribute.DateOfBirth },
      fieldValue: '1999-12-31',
    } as FormFieldDto
    expect(matchesCurrentMyinfoValue(field, '31/12/1999')).toBe(true)
  })

  it('omits a dropdown value the control cannot display', () => {
    const field = {
      fieldType: BasicField.Dropdown,
      myInfo: { attr: MyInfoAttribute.Occupation },
      fieldValue: 'Unlisted occupation',
      fieldOptions: ['Accountant'],
    } as FormFieldDto
    expect(matchesCurrentMyinfoValue(field, 'Unlisted occupation')).toBe(false)
  })

  it('tracks a child selected from the current records', () => {
    const field = {
      fieldType: BasicField.Children,
      myInfo: { attr: MyInfoAttribute.ChildrenBirthRecords },
    } as FormFieldDto
    const records = { childname: ['Alex'] }
    const answer = { child: [['Alex']], childRecordIndices: [0] }
    expect(matchesCurrentMyinfoValue(field, answer, records)).toBe(true)
    expect(matchesCurrentMyinfoValue(field, answer)).toBe(false)
    expect(
      matchesCurrentMyinfoValue(field, { ...answer, child: [['']] }, records),
    ).toBe(false)
  })

  it('leaves login identity fields untagged even when the login filled them', () => {
    const field = {
      fieldType: BasicField.Nric,
      myInfo: { attr: MyInfoAttribute.UinFin },
      fieldValue: 'S1234567D',
    } as FormFieldDto
    expect(matchesCurrentMyinfoValue(field, 'S1234567D')).toBe(false)
  })
})
