import { BasicField } from '../types/field'
import { FormAuthType } from '../types/form'

import { isLoginField, LoginIdentityCandidate } from './login-identity'
import { getStepFields, StepLoginStep } from './step-login'

/**
 * Email and mobile fields are not among them, because a filled in answer must
 * not pass for a verified one.
 */
const FILLABLE_FIELD_TYPES: ReadonlySet<BasicField> = new Set([
  BasicField.ShortText,
  BasicField.LongText,
  BasicField.Number,
  BasicField.Decimal,
  BasicField.Date,
  BasicField.Dropdown,
  BasicField.Radio,
  BasicField.Checkbox,
])

/**
 * The questions that can start with an answer from Tables. Fields that the login
 * fills are left to it. Only the first respondent of a workflow gets them.
 */
export const getTablesFillableFields = <
  F extends LoginIdentityCandidate & { _id?: unknown },
>(
  formFields: readonly F[],
  workflow?: readonly Pick<StepLoginStep, 'edit'>[] | null,
): F[] =>
  getStepFields(formFields, workflow, 0).filter(
    (field) =>
      FILLABLE_FIELD_TYPES.has(field.fieldType as BasicField) &&
      !isLoginField(field),
  )

/**
 * Whether respondents log in as themselves with Singpass. With Corppass they
 * act for a company, so its values are not theirs to see.
 */
export const usesSingpassLogin = (authType: FormAuthType): boolean =>
  authType === FormAuthType.SP || authType === FormAuthType.MyInfo
