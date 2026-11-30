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

  it('leaves login identity fields untagged even when the login filled them', () => {
    const field = {
      fieldType: BasicField.Nric,
      myInfo: { attr: MyInfoAttribute.UinFin },
      fieldValue: 'S1234567D',
    } as FormFieldDto
    expect(matchesCurrentMyinfoValue(field, 'S1234567D')).toBe(false)
  })
})
