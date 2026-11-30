import { FormFieldDto } from 'formsg-shared/types/field'
import { isMyInfoDataField } from 'formsg-shared/utils/login-identity'

import {
  extractPreviewValue,
  hasExistingFieldValue,
} from '~features/myinfo/utils'

/** Compare against this login's server prefill, never a restored or prior-step answer. */
export const matchesCurrentMyinfoValue = (
  field: FormFieldDto,
  answer: unknown,
): boolean => {
  if (
    !isMyInfoDataField(field) ||
    !hasExistingFieldValue(field) ||
    !field.fieldValue.trim()
  ) {
    return false
  }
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
