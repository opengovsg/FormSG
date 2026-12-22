import { FormAuthType, WorkflowType } from 'formsg-shared/types'
import { Schema } from 'mongoose'
import validator from 'validator'

import {
  IWorkflowStepConditionalSchema,
  IWorkflowStepDynamicSchema,
  IWorkflowStepHybridSchema,
  IWorkflowStepSchema,
  IWorkflowStepStaticSchema,
} from '../../types'
import { transformEmails } from '../modules/form/form.utils'

/** Shared by the form's `esrvcId` and a later step's `auth.esrvc_id`. */
export const ESRVC_ID_SCHEMA = {
  type: String,
  validate: [/^\S*$/i, 'e-service ID must not contain any empty spaces.'] as [
    RegExp,
    string,
  ],
}

const WorkflowStepSchema = new Schema<IWorkflowStepSchema>(
  {
    workflow_type: {
      type: String,
      enum: Object.values(WorkflowType),
      default: WorkflowType.Static,
      required: true,
    },
    edit: {
      type: [{ type: Schema.Types.ObjectId }],
      required: true,
    },
    approval_field: {
      type: Schema.Types.ObjectId,
    },
    is_approval_enabled: {
      type: Boolean,
      required: false,
    },
    step_name: {
      type: String,
      required: false,
    },
    // Login for steps after Step 1. Step 1 keeps the form-level authType and
    // esrvcId, so workflow[0] never carries auth. Absent means no login.
    auth: {
      type: new Schema(
        {
          auth_type: {
            type: String,
            enum: [FormAuthType.MyInfo, FormAuthType.CP],
            required: true,
          },
          esrvc_id: ESRVC_ID_SCHEMA,
        },
        { _id: false },
      ),
      required: false,
      default: undefined,
    },
  },
  {
    discriminatorKey: 'workflow_type',
  },
)

const EMAILS_SCHEMA = {
  type: [
    {
      type: String,
      trim: true,
    },
  ],
  set: transformEmails,
  validate: {
    validator: (v: string[]) => {
      if (!Array.isArray(v)) return false
      return v.every((email) => validator.isEmail(email))
    },
    message: 'Please provide valid email addresses',
  },
  default: [],
  required: true,
}

export const WorkflowStepStaticSchema = new Schema<IWorkflowStepStaticSchema>({
  emails: EMAILS_SCHEMA,
})

export const WorkflowStepDynamicSchema = new Schema<IWorkflowStepDynamicSchema>(
  {
    field: {
      type: Schema.Types.ObjectId,
      required: false,
    },
  },
)

export const WorkflowStepConditionalSchema =
  new Schema<IWorkflowStepConditionalSchema>({
    conditional_field: {
      type: Schema.Types.ObjectId,
      required: false,
    },
  })

export const WorkflowStepHybridSchema = new Schema<IWorkflowStepHybridSchema>({
  emails: EMAILS_SCHEMA,
  email_fields: {
    type: [{ type: Schema.Types.ObjectId }],
    default: [],
  },
  dropdown_fields: {
    type: [{ type: Schema.Types.ObjectId }],
    default: [],
  },
})

export default WorkflowStepSchema
