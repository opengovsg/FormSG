import {
  BasicField,
  FormFieldDto,
  MyInfoChildData,
} from 'formsg-shared/types/field'
import { isMyInfoDataField } from 'formsg-shared/utils/login-identity'

import { extractPreviewValue } from './extractPreviewValue'
import { hasExistingFieldValue } from './hasExistingFieldValue'

/** Compare against this login's server prefill, never a restored or prior-step answer. */
export const matchesCurrentMyinfoValue = (
  field: FormFieldDto,
  answer: unknown,
  childRecords?: MyInfoChildData,
): boolean => {
  if (!isMyInfoDataField(field)) return false

  // Child answers point to a record in this visit's separate Myinfo result.
  // Its index distinguishes children with the same name.
  if (field.fieldType === BasicField.Children) {
    if (
      !answer ||
      typeof answer !== 'object' ||
      !('child' in answer) ||
      !Array.isArray(answer.child) ||
      !('childRecordIndices' in answer) ||
      !Array.isArray(answer.childRecordIndices)
    )
      return false
    const indices = answer.childRecordIndices
    return (
      answer.child.length > 0 &&
      answer.child.every((row, i) => {
        const idx = indices[i]
        return (
          Array.isArray(row) &&
          !!row[0] &&
          typeof idx === 'number' &&
          childRecords?.childname?.[idx] === row[0]
        )
      })
    )
  }

  if (!hasExistingFieldValue(field) || !field.fieldValue.trim()) return false
  if (
    field.fieldType === BasicField.Dropdown &&
    !field.fieldOptions.includes(field.fieldValue)
  )
    return false
  const expected = extractPreviewValue(field)
  if (typeof expected === 'string') return expected === answer

  // Mobile fields keep the displayed number alongside optional OTP metadata.
  return (
    !!answer &&
    typeof answer === 'object' &&
    'value' in answer &&
    answer.value === expected.value
  )
}
