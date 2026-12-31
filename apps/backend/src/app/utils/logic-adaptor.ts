import {
  FieldResponsesV3,
  FormDto,
  PreventSubmitLogicDto,
} from 'formsg-shared/types'
import { isNonEmpty } from 'formsg-shared/utils/isNonEmpty'
import {
  FieldIdSet,
  getLogicUnitPreventingSubmit as sharedGetLogicUnitPreventingSubmit,
  getVisibleFieldIds as sharedGetVisibleFieldIds,
  type LogicFieldResponse,
} from 'formsg-shared/utils/logic'
import { err, ok, Result } from 'neverthrow'

import { FieldResponse, IFormDocument } from '../../types'
import { ProcessingError } from '../modules/submission/submission.errors'

import { isLogicableField, isNotLogicableField } from './typeguards'

export { FieldIdSet } from 'formsg-shared/utils/logic'

export const getVisibleFieldIds = (
  submission: FieldResponse[],
  form: IFormDocument,
): Result<FieldIdSet, ProcessingError> => {
  return ok(sharedGetVisibleFieldIds(submission, form as unknown as FormDto))
}

export const getLogicUnitPreventingSubmit = (
  submission: FieldResponse[],
  form: IFormDocument,
  visibleFieldIds: FieldIdSet,
): Result<PreventSubmitLogicDto | undefined, ProcessingError> => {
  return ok(
    sharedGetLogicUnitPreventingSubmit(
      submission,
      form as unknown as FormDto,
      visibleFieldIds,
    ),
  )
}

export const getVisibleFieldIdsV3 = (
  submission: FieldResponsesV3,
  form: Pick<FormDto, '_id' | 'form_fields' | 'form_logics'>,
): Result<FieldIdSet, ProcessingError> =>
  // Convert submission into a form understood by the shared function
  fieldResponsesV3ToLogicFieldResponseTransformer(submission, form.form_fields)
    // Call the shared logic evaluator
    .map((responseData) =>
      sharedGetVisibleFieldIds(responseData, form as unknown as FormDto),
    )

export const getLogicUnitPreventingSubmitV3 = (
  submission: FieldResponsesV3,
  form: Pick<FormDto, '_id' | 'form_fields' | 'form_logics'>,
  visibleFieldIds: FieldIdSet,
): Result<PreventSubmitLogicDto | undefined, ProcessingError> =>
  fieldResponsesV3ToLogicFieldResponseTransformer(
    submission,
    form.form_fields,
  ).map((responseData) =>
    sharedGetLogicUnitPreventingSubmit(responseData, form, visibleFieldIds),
  )

// Transformer functions
const fieldResponsesV3ToLogicFieldResponseTransformer = (
  submission: FieldResponsesV3,
  form_fields: FormDto['form_fields'],
): Result<LogicFieldResponse[], ProcessingError> =>
  Result.combine(
    form_fields.map((ff) => {
      const response = submission[ff._id]
      const input = response?.answer
      if (!input) return ok(null)
      // Logic reads the answer as the form field's type, before field
      // validation compares the two types.
      if (response.fieldType !== ff.fieldType) {
        return err(
          new ProcessingError('Response field type does not match form field'),
        )
      }
      const fieldTypeAndInput = {
        fieldType: ff.fieldType,
        input,
      }
      // Type narrowing to help the typechecker along with complex if-else types
      // Unfortunately, this requires the runtime check where isNotLogicableField
      // is defined as !isLogicableField, allowing the final "else" case to be
      // an unreachable code path.
      if (isNotLogicableField(fieldTypeAndInput)) {
        return ok({ _id: ff._id, fieldType: fieldTypeAndInput.fieldType })
      } else if (isLogicableField(fieldTypeAndInput)) {
        return ok({ _id: ff._id, ...fieldTypeAndInput })
      } else {
        // Unreachable branch
        return err(new ProcessingError())
      }
    }),
  ).map((responseData) => responseData.filter(isNonEmpty))
