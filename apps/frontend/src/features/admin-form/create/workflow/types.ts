import {
  FirstStepLoginInput,
  FormFieldDto,
  FormWorkflowStepAuth,
  FormWorkflowStepBase,
  FormWorkflowStepDynamic,
  FormWorkflowStepHybrid,
  FormWorkflowStepStatic,
  WorkflowType,
} from 'formsg-shared/types'

import type { StepOneLoginRestrictionsDraft } from '../../settings/components/AuthSettingsSection/StepOneLoginRestrictions'

export enum AdminEditWorkflowState {
  CreatingStep,
  EditingStep,
  EditingEmailCard,
}

export type FieldLoginHandoff =
  | { kind: 'manualSetup' }
  | { kind: 'newStep' }
  | { kind: 'existingStep'; stepId: string }

export type CreateOrEditData =
  | { state: AdminEditWorkflowState.CreatingStep; openLogin?: boolean }
  | {
      state: AdminEditWorkflowState.EditingStep
      stepNumber: number
      openLogin?: boolean
    }
  | { state: AdminEditWorkflowState.EditingEmailCard }

export enum GuidedWrapUp {
  None = 'none',
  EmailSaved = 'email-saved',
  StatusTracking = 'status-tracking',
  Done = 'done',
}

export type EditStepInputs = Omit<FormWorkflowStepBase, 'auth'> & {
  _id: string
  workflow_type: WorkflowType
  emails?: FormWorkflowStepStatic['emails']
  field?: FormWorkflowStepDynamic['field']
  approval_field?: FormFieldDto['_id']
  conditional_field?: FormFieldDto['_id']
  email_fields?: FormWorkflowStepHybrid['email_fields']
  dropdown_fields?: FormWorkflowStepHybrid['dropdown_fields']
  step_name: FormWorkflowStepStatic['step_name']
  // Steps 2+ only. Null or undefined means no login.
  auth?: FormWorkflowStepAuth | null
  // Step 1 only. Set once the admin changes Step 1's login in the editor, so
  // an untouched step leaves the form-level login alone.
  first_step_login?: FirstStepLoginInput
  // Exact field definitions confirmed for deletion on the next step save.
  delete_auth_field_ids?: string[]
  expected_last_modified?: string
  first_step_restrictions_parsing?: boolean
  first_step_restrictions?: {
    baselineIsSingleSubmission: boolean
    value: StepOneLoginRestrictionsDraft
  }
}
