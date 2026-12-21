import { calculateObjectSize, ObjectId } from 'bson'
import {
  ADMIN_FORM_META_FIELDS,
  EMAIL_FORM_SETTINGS_FIELDS,
  EMAIL_PUBLIC_FORM_FIELDS,
  MAX_LOGIN_FIELDS,
  MB,
  MULTIRESPONDENT_FORM_SETTINGS_FIELDS,
  MULTIRESPONDENT_PUBLIC_FORM_FIELDS,
  STORAGE_FORM_SETTINGS_FIELDS,
  STORAGE_PUBLIC_FORM_FIELDS,
  WEBHOOK_SETTINGS_FIELDS,
} from 'formsg-shared/constants'
import {
  AdminDashboardFormMetaDto,
  BasicField,
  EmailFormSettings,
  FormArchiveStatus,
  FormAuthType,
  FormColorTheme,
  FormEndPage,
  FormField,
  FormFieldDto,
  FormLogoState,
  FormPaymentsChannel,
  FormPaymentsField,
  FormPermission,
  FormResponseMode,
  FormSavedView,
  FormSettings,
  FormStartPage,
  FormStatus,
  FormWebhookResponseModeSettings,
  FormWebhookSettings,
  FormWorkflowDto,
  Language,
  LogicConditionState,
  LogicDto,
  LogicType,
  MultirespondentFormSettings,
  PaymentCardBrands,
  PaymentChannel,
  PaymentType,
  PublicMultirespondentFormDto,
  PublicStorageFormDto,
  SavedViewSortDirection,
  StorageFormSettings,
  WorkflowType,
} from 'formsg-shared/types'
import { getPublicKeyFingerprint } from 'formsg-shared/utils/crypto'
import { reorder } from 'formsg-shared/utils/immutable-array-fns'
import { getApplicableIfStates } from 'formsg-shared/utils/logic'
import {
  getLoginIdentityConfigErrors,
  isLoginField,
  isMyInfoDataField,
} from 'formsg-shared/utils/login-identity'
import {
  formUsesAuthType,
  getLoginFieldPublishErrors,
  getResultingLoginErrors,
  hasLaterStepLogin,
} from 'formsg-shared/utils/step-login'
import { stripDropdownFieldOptionsToRecipientsMap } from 'formsg-shared/utils/strip-dropdown-field-optionsToRecipientsMap'
import { stripWorkflowEmails } from 'formsg-shared/utils/strip-workflow-emails'
import { omit, pick } from 'lodash'
import mongoose, {
  ClientSession,
  Mongoose,
  Query,
  Schema,
  SchemaOptions,
  Types,
} from 'mongoose'
import validator from 'validator'
import isEmail from 'validator/lib/isEmail'

import {
  FormFieldSchema,
  FormLogicSchema,
  FormOtpData,
  IEmailFormModel,
  IEmailFormSchema,
  IEncryptedFormDocument,
  IEncryptedFormModel,
  IEncryptedFormSchema,
  IFieldSchema,
  IFormDocument,
  IFormModel,
  IFormSchema,
  ILogicSchema,
  IMultirespondentFormDocument,
  IMultirespondentFormModel,
  IMultirespondentFormSchema,
  IPopulatedForm,
  PickDuplicateForm,
  PublicForm,
} from '../../types'
import { IPopulatedUser, IUserSchema } from '../../types/user'
import { OverrideProps } from '../modules/form/admin-form/admin-form.types'
import { getFormFieldById, transformEmails } from '../modules/form/form.utils'
import { getUniqueMyInfoAttrsForFields } from '../modules/myinfo/myinfo.util'
import { validateWebhookUrl } from '../modules/webhook/webhook.validation'

import { ProductSchema } from './payments/productSchema'
import {
  BaseFieldSchema,
  createAddressFieldSchema,
  createAttachmentFieldSchema,
  createCheckboxFieldSchema,
  createchildrenCompoundFieldSchema,
  createCountryRegionFieldSchema,
  createDateFieldSchema,
  createDecimalFieldSchema,
  createDropdownFieldSchema,
  createEmailFieldSchema,
  createHomenoFieldSchema,
  createImageFieldSchema,
  createLongTextFieldSchema,
  createMobileFieldSchema,
  createNricFieldSchema,
  createNumberFieldSchema,
  createRadioFieldSchema,
  createRatingFieldSchema,
  createSectionFieldSchema,
  createShortTextFieldSchema,
  createStatementFieldSchema,
  createTableFieldSchema,
  createUenFieldSchema,
  createYesNoFieldSchema,
} from './field'
import LogicSchema, {
  PreventSubmitLogicSchema,
  ShowFieldsLogicSchema,
} from './form_logic.server.schema'
import { CustomFormLogoSchema, FormLogoSchema } from './form_logo.server.schema'
import { FORM_WHITELISTED_SUBMITTER_IDS_ID } from './form_whitelist.server.model'
import WorkflowStepSchema, {
  ESRVC_ID_SCHEMA,
  WorkflowStepConditionalSchema,
  WorkflowStepDynamicSchema,
  WorkflowStepHybridSchema,
  WorkflowStepStaticSchema,
} from './form_workflow_step.server.schema'
import {
  getStepLoginAuthenticationConfigGuard,
  saveWithAuthenticationConfigGuard,
} from './form-authentication-config'
import getUserModel from './user.server.model'
import { isPositiveInteger } from './utils'

export const FORM_SCHEMA_ID = 'Form'

const FORM_SCHEMA_COMMON_DUPLICATE_PARAMS = [
  'form_fields',
  'form_logics',
  'startPage',
  'endPage',
  'authType',
  'isSaveDraftEnabled',
  'isEmailJsonDisabled',
  'isSubmitterIdCollectionEnabled',
  'isSingleSubmission',
  'inactiveMessage',
  'responseMode',
  'submissionLimit',
] as const

const formSchemaOptions: SchemaOptions<IFormSchema> = {
  id: false,
  toJSON: {
    getters: true,
  },
  discriminatorKey: 'responseMode',
  read: 'nearest',
  timestamps: {
    createdAt: 'created',
    updatedAt: 'lastModified',
  },
}

export const formPaymentsFieldSchema = {
  enabled: {
    type: Boolean,
    default: false,
  },
  description: {
    type: String,
    trim: true,
    default: '',
  },
  name: {
    type: String,
    trim: true,
    default: '',
  },
  amount_cents: {
    type: Number,
    default: 0,
    validate: {
      validator: isPositiveInteger,
      message: 'amount_cents must be a non-negative integer.',
    },
  },
  products: [ProductSchema],
  products_meta: {
    multi_product: {
      type: Boolean,
      default: false,
    },
  },
  min_amount: {
    type: Number,
    default: 0,
    validate: {
      validator: isPositiveInteger,
      message: 'min_amount must be a non-negative integer.',
    },
  },
  max_amount: {
    type: Number,
    default: 0,
    validate: {
      validator: isPositiveInteger,
      message: 'max_amount must be a non-negative integer.',
    },
  },
  payment_type: {
    type: String,
    enum: Object.values(PaymentType),
    default: PaymentType.Products,
  },
  gst_enabled: {
    type: Boolean,
    default: true,
  },
  global_min_amount_override: {
    type: Number,
    default: 0,
  },
}

export const formPaymentsChannelSchema = {
  channel: {
    type: String,
    enum: Object.values(PaymentChannel),
    default: PaymentChannel.Unconnected,
  },
  target_account_id: {
    type: String,
    default: '',
    validate: [/^\S*$/i, 'target_account_id must not contain whitespace.'],
  },
  publishable_key: {
    type: String,
    default: '',
    validate: [/^\S*$/i, 'publishable_key must not contain whitespace.'],
  },
  payment_methods: {
    type: [String],
    default: [],
  },
  mcc_by_card_brand: Object.fromEntries(
    PaymentCardBrands.map((brand) => [
      brand,
      {
        type: String,
        validate: [
          (value: string | null | undefined) =>
            value == null || /^\d{4}$/.test(value),
          `mcc_by_card_brand.${brand} must be a four-digit merchant category code.`,
        ],
      },
    ]),
  ),
}

export const formBusinessSchema = {
  type: {
    address: { type: String, default: '', trim: true },
    gstRegNo: { type: String, default: '', trim: true },
  },
}

const whitelistedSubmitterIdNestedPath = new Schema(
  {
    isWhitelistEnabled: {
      type: Boolean,
      required: true,
      default: false,
    },
    encryptedWhitelistedSubmitterIds: {
      type: Schema.Types.ObjectId,
      ref: FORM_WHITELISTED_SUBMITTER_IDS_ID,
      required: false,
      default: undefined,
    },
  },
  { _id: false },
)

const SavedViewSchema = new Schema<FormSavedView>({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  filter: {
    startDate: { type: String },
    endDate: { type: String },
    columnFilters: {
      type: [
        {
          _id: false,
          columnId: { type: String, required: true },
          text: { type: String },
          values: { type: [String], default: undefined },
        },
      ],
      default: undefined,
    },
  },
  sort: {
    type: {
      columnId: { type: String, required: true },
      direction: {
        type: String,
        enum: Object.values(SavedViewSortDirection),
        required: true,
      },
    },
    required: false,
    default: undefined,
  },
  columnIds: { type: [String], default: undefined },
})

const EncryptedFormSchema = new Schema<IEncryptedFormSchema>({
  publicKey: {
    type: String,
    required: true,
  },
  emails: {
    type: [
      {
        type: String,
        trim: true,
      },
    ],
    set: transformEmails,
    validate: [
      (v: string[]) => {
        if (!Array.isArray(v)) return false
        if (v.length === 0) return true
        return v.every((email) => validator.isEmail(email))
      },
      'Please provide valid email addresses',
    ],
    // Mongoose v6 only checks if the type is an array, not whether the array
    // is non-empty. We allow this field to not exist for backwards compatibility
    // TODO: Make this required after all forms have been migrated
    required: false,
  },
  whitelistedSubmitterIds: {
    type: whitelistedSubmitterIdNestedPath,
    get: (v: { isWhitelistEnabled: boolean }) => ({
      // remove the ObjectId link to whitelist collection's document by default unless asked for.
      isWhitelistEnabled: v.isWhitelistEnabled,
    }),
    default: () => ({
      isWhitelistEnabled: false,
    }),
  },
  payments_channel: formPaymentsChannelSchema,

  payments_field: formPaymentsFieldSchema,

  business: formBusinessSchema,

  isForceConvertToStorageMode: {
    type: Boolean,
    required: false,
  },
})

const EncryptedFormDocumentSchema =
  EncryptedFormSchema as unknown as Schema<IEncryptedFormDocument>

EncryptedFormDocumentSchema.methods.getWhitelistedSubmitterIds = function () {
  return this.get('whitelistedSubmitterIds', null, {
    getters: false,
  })
}

EncryptedFormDocumentSchema.methods.addPaymentAccountId = function ({
  accountId,
  publishableKey,
}: {
  accountId: FormPaymentsChannel['target_account_id']
  publishableKey: FormPaymentsChannel['publishable_key']
}) {
  if (this.payments_channel?.channel === PaymentChannel.Unconnected) {
    this.payments_channel = {
      // Definitely Stripe for now, may be different later on.
      channel: PaymentChannel.Stripe,
      target_account_id: accountId,
      publishable_key: publishableKey,
      payment_methods: [],
    }
  }
  return this.save()
}

EncryptedFormDocumentSchema.methods.removePaymentAccount = async function () {
  this.payments_channel = {
    channel: PaymentChannel.Unconnected,
    target_account_id: '',
    publishable_key: '',
    payment_methods: [],
  }
  if (this.payments_field) {
    this.payments_field.enabled = false
  }
  return this.save()
}

const EmailFormSchema = new Schema<IEmailFormSchema, IEmailFormModel>({
  emails: {
    type: [
      {
        type: String,
        trim: true,
      },
    ],
    set: transformEmails,
    validate: [
      (v: string[]) => {
        if (!Array.isArray(v)) return false
        if (v.length === 0) return false
        return v.every((email) => validator.isEmail(email))
      },
      'Please provide valid email addresses',
    ],
    // Mongoose v5 only checks if the type is an array, not whether the array
    // is non-empty.
    required: [true, 'Emails field is required'],
  },
  isForceConvertToStorageMode: {
    type: Boolean,
    default: false,
  },
})

EmailFormSchema.methods.replaceWithStorageModeFormWithSameId = async function ({
  publicKey,
}: {
  publicKey: string
}) {
  const session = await mongoose.startSession()
  return session
    .withTransaction(async () => {
      return this.__replaceWithStorageModeFormWithSameId({
        publicKey,
        session,
      })
    })
    .finally(() => session.endSession())
}

EmailFormSchema.methods.__replaceWithStorageModeFormWithSameId =
  async function ({
    publicKey,
    session,
  }: {
    publicKey: string
    session?: ClientSession
  }) {
    const FormModel = mongoose.model(FORM_SCHEMA_ID)
    const emailModeFormData = this.toObject()
    const emailModeFormId = this._id

    await this.deleteOne(session ? { session } : {})

    const replacedStorageModeFormDoc = new FormModel({
      ...emailModeFormData,
      _id: emailModeFormId,
      responseMode: FormResponseMode.Encrypt,
      publicKey,
    })
    await replacedStorageModeFormDoc.save(session ? { session } : {})
    return replacedStorageModeFormDoc
  }

const MultirespondentFormSchema = new Schema<IMultirespondentFormSchema>({
  webhook: {
    webhookFormat: { type: String, enum: ['v1', 'v4'], required: false },
  },
  publicKey: {
    type: String,
    required: true,
  },
  workflow: {
    type: [WorkflowStepSchema],
  },
  emails: {
    type: [
      {
        type: String,
        trim: true,
      },
    ],
    set: transformEmails,
    validate: [
      (v: string[]) => {
        if (!Array.isArray(v)) return false
        if (v.length === 0) return true
        return v.every((email) => validator.isEmail(email))
      },
      'Please provide valid email addresses',
    ],
    required: true,
  },
  stepsToNotify: {
    type: [{ type: String }],
    validate: [
      {
        validator: (v: string[]) => {
          if (!Array.isArray(v)) return false
          if (v.length === 0) return true
          return v.every((fieldId) => ObjectId.isValid(fieldId))
        },
        message: 'Please provide valid form field ids',
      },
    ],
    required: true,
  },
  whitelistedSubmitterIds: {
    type: whitelistedSubmitterIdNestedPath,
    get: (v: { isWhitelistEnabled: boolean }) => ({
      // remove the ObjectId link to whitelist collection's document by default unless asked for.
      isWhitelistEnabled: v.isWhitelistEnabled,
    }),
    default: () => ({
      isWhitelistEnabled: false,
    }),
  },
  stepOneEmailNotificationFieldId: {
    type: String,
    default: '',
  },
  // Read with getCompletionEmailFieldIds. No default, so old forms stay unset.
  stepOneEmailNotificationFieldIds: {
    type: [String],
    default: undefined,
  },
  hasStatusTracker: {
    type: Boolean,
    default: false,
  },
  hasUsedGuidedMode: {
    type: Boolean,
    required: false,
  },

  payments_channel: formPaymentsChannelSchema,

  payments_field: formPaymentsFieldSchema,

  business: formBusinessSchema,
})

MultirespondentFormSchema.methods.addPaymentAccountId = function ({
  accountId,
  publishableKey,
}: {
  accountId: FormPaymentsChannel['target_account_id']
  publishableKey: FormPaymentsChannel['publishable_key']
}) {
  if (this.payments_channel?.channel === PaymentChannel.Unconnected) {
    this.payments_channel = {
      // Definitely Stripe for now, may be different later on.
      channel: PaymentChannel.Stripe,
      target_account_id: accountId,
      publishable_key: publishableKey,
      payment_methods: [],
    }
  }
  return this.save()
}

MultirespondentFormSchema.methods.removePaymentAccount = async function () {
  this.payments_channel = {
    channel: PaymentChannel.Unconnected,
    target_account_id: '',
    publishable_key: '',
    payment_methods: [],
  }
  if (this.payments_field) {
    this.payments_field.enabled = false
  }
  return this.save()
}

MultirespondentFormSchema.methods.getWhitelistedSubmitterIds = function () {
  return this.get('whitelistedSubmitterIds', null, {
    getters: false,
  })
}

MultirespondentFormSchema.methods.getDuplicateParams = function (
  overrideProps: OverrideProps,
) {
  if (!hasLaterStepLogin(this.workflow)) {
    const newForm = pick(this, [
      ...FORM_SCHEMA_COMMON_DUPLICATE_PARAMS,
      'workflow',
    ]) as PickDuplicateForm
    return { ...newForm, ...overrideProps }
  }
  const newForm = pick(this, FORM_SCHEMA_COMMON_DUPLICATE_PARAMS)
  // Later steps keep their login but not their Corppass e-service ID
  const sourceWorkflow: FormWorkflowDto = this.toObject().workflow ?? []
  const workflow = sourceWorkflow.map((step) =>
    step.auth ? { ...step, auth: omit(step.auth, 'esrvc_id') } : step,
  )
  return { ...newForm, workflow, ...overrideProps } as PickDuplicateForm &
    OverrideProps
}

const MultirespondentFormWorkflowPath = MultirespondentFormSchema.path(
  'workflow',
) as Schema.Types.DocumentArray

MultirespondentFormWorkflowPath.discriminator(
  WorkflowType.Static,
  WorkflowStepStaticSchema,
)
MultirespondentFormWorkflowPath.discriminator(
  WorkflowType.Dynamic,
  WorkflowStepDynamicSchema,
)
MultirespondentFormWorkflowPath.discriminator(
  WorkflowType.Conditional,
  WorkflowStepConditionalSchema,
)
MultirespondentFormWorkflowPath.discriminator(
  WorkflowType.Hybrid,
  WorkflowStepHybridSchema,
)

// Payments on multirespondent forms are only supported when the form behaves
// as a single-submission form: no workflow steps, no form-configured email
// notifications, no single-submission enforcement. This document-level guard
// covers every save() path (creation, duplication, instance methods); update
// paths that bypass document validation (findByIdAndUpdate) must enforce the
// same conditions atomically via their query filter.
MultirespondentFormSchema.pre<IMultirespondentFormSchema>(
  'validate',
  function (next) {
    if (!this.payments_field?.enabled) {
      return next()
    }
    if ((this.workflow?.length ?? 0) > 0) {
      this.invalidate(
        'payments_field.enabled',
        'Payments cannot be enabled on a multirespondent form with workflow steps',
      )
      return next()
    }
    if ((this.emails?.length ?? 0) > 0) {
      this.invalidate(
        'payments_field.enabled',
        'Payments cannot be enabled on a multirespondent form with email notifications',
      )
      return next()
    }
    if (this.stepOneEmailNotificationFieldId) {
      this.invalidate(
        'payments_field.enabled',
        'Payments cannot be enabled on a multirespondent form with a respondent email notification',
      )
      return next()
    }
    if (this.isSingleSubmission) {
      this.invalidate(
        'payments_field.enabled',
        'Payments cannot be enabled on a multirespondent form with single submission enforcement',
      )
      return next()
    }
    return next()
  },
)

const compileFormModel = (db: Mongoose): IFormModel => {
  const User = getUserModel(db)

  // Schema
  const FormSchema = new Schema<IFormSchema, IFormModel>(
    {
      title: {
        type: String,
        required: [true, 'Form name cannot be blank'],
        minlength: [4, 'Form name must be at least 4 characters'],
        maxlength: [200, 'Form name can have a maximum of 200 characters'],
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        trim: true,
      },

      form_fields: {
        type: [BaseFieldSchema],
        // Identity fields' logins are checked with the other identity rules
        // in the pre-validate hook.
        validate: [
          {
            validator: function (this: IFormSchema) {
              // Any step's Singpass login may fill Myinfo fields; the
              // pre-validate hook checks each field's owning step.
              return (
                formUsesAuthType(
                  {
                    authType: this.authType ?? FormAuthType.NIL,
                    workflow: this.get('workflow'),
                  },
                  FormAuthType.MyInfo,
                ) || !(this.form_fields ?? []).some(isMyInfoDataField)
              )
            },
            message: 'Myinfo fields need Singpass login.',
          },
          {
            validator: function (this: IFormSchema) {
              return (
                (this.form_fields ?? []).filter(isLoginField).length <=
                MAX_LOGIN_FIELDS
              )
            },
            message: `Forms can have at most ${MAX_LOGIN_FIELDS} Myinfo, NRIC/FIN and UEN fields. Remove a field and try again.`,
          },
        ],
      },
      form_logics: {
        type: [LogicSchema],
        validate: {
          validator(this: IFormSchema, v: ILogicSchema[]) {
            /**
             * A validatable condition is incomplete if there is a possibility
             * that its fieldType is null, which is a sign that a condition's
             * field property references a non-existent form_field.
             */
            type IncompleteValidatableCondition = {
              state: LogicConditionState
              fieldType?: BasicField
            }

            /**
             * A condition object is said to be validatable if it contains the two
             * necessary for validation: fieldType and state
             */
            type ValidatableCondition = IncompleteValidatableCondition & {
              fieldType: BasicField
            }

            const isConditionReferencesExistingField = (
              condition: IncompleteValidatableCondition,
            ): condition is ValidatableCondition => !!condition.fieldType

            const conditions = v.flatMap((logic) => {
              return logic.conditions.map<IncompleteValidatableCondition>(
                (condition) => {
                  const {
                    field,
                    state,
                  }: { field: ObjectId | string; state: LogicConditionState } =
                    condition
                  return {
                    state,
                    fieldType: this.form_fields?.find(
                      (f: IFieldSchema) => String(f._id) === String(field),
                    )?.fieldType,
                  }
                },
              )
            })

            return conditions.every((condition) => {
              /**
               * Form fields can get deleted by form admins, which causes logic
               * conditions to reference invalid fields. Here we bypass validation
               * and allow these conditions to be saved, so we don't make life
               * difficult for form admins.
               */
              if (!isConditionReferencesExistingField(condition)) return true

              const { fieldType, state } = condition
              const applicableIfStates = getApplicableIfStates(fieldType)
              return applicableIfStates.includes(state)
            })
          },
          message: 'Form logic condition validation failed.',
        },
      },

      admin: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: 'Form must have an Admin',
      },

      permissionList: {
        type: [
          new Schema(
            {
              email: {
                type: String,
                trim: true,
                required: true,
                // Set email to lowercase for consistency
                set: (v: string) => v.toLowerCase(),
              },
              write: {
                type: Boolean,
                default: false,
              },
            },
            { _id: false },
          ),
        ],
        validate: {
          validator: (users: FormPermission[]) =>
            users.every((user) => !!user.email && isEmail(user.email)),
          message: 'Failed to update collaborators list.',
        },
      },

      startPage: {
        paragraph: String,
        estTimeTaken: Number,
        colorTheme: {
          type: String,
          enum: Object.values(FormColorTheme),
          default: FormColorTheme.Blue,
        },
        logo: {
          type: FormLogoSchema,
          default: () => ({}),
        },
        paragraphTranslations: {
          type: [
            {
              language: {
                type: String,
                enum: Object.values(Language),
              },
              translation: {
                type: String,
              },
            },
          ],
          default: [],
          _id: false,
        },
      },

      endPage: {
        title: {
          type: String,
          default: 'Thank you for filling out the form.',
        },
        paragraph: String,
        buttonLink: String,
        buttonText: {
          type: String,
          default: 'Submit another response',
        },
        paymentTitle: {
          type: String,
          default: 'Thank you, your payment has been made successfully.',
        },
        paymentParagraph: {
          type: String,
          default: 'Your form has been submitted and payment has been made.',
        },
        titleTranslations: {
          type: [
            {
              language: {
                type: String,
                enum: Object.values(Language),
              },
              translation: {
                type: String,
              },
            },
          ],
          default: [],
          _id: false,
        },
        paragraphTranslations: {
          type: [
            {
              language: {
                type: String,
                enum: Object.values(Language),
              },
              translation: {
                type: String,
              },
            },
          ],
          default: [],
          _id: false,
        },
      },

      isSaveDraftEnabled: {
        type: Boolean,
        default: false,
      },

      hasCaptcha: {
        type: Boolean,
        default: true,
      },

      hasIssueNotification: {
        type: Boolean,
        default: true,
      },

      // No default: Mongoose writes defaults on save(), so old forms would gain a false no admin chose
      isEmailJsonDisabled: {
        type: Boolean,
      },

      savedViews: {
        type: [SavedViewSchema],
        default: [],
      },

      authType: {
        type: String,
        enum: Object.values(FormAuthType),
        default: FormAuthType.NIL,
        set: function (this: IFormSchema, v: FormAuthType) {
          // TODO (#1222): Convert to validator
          // Do not allow authType to be changed if form is published
          if (this.authType !== v && this.status === FormStatus.Public) {
            return this.authType
          } else {
            return v
          }
        },
      },

      isSubmitterIdCollectionEnabled: {
        type: Boolean,
        default: false,
      },

      isSingleSubmission: {
        type: Boolean,
        default: false,
      },

      // This must be before `status` since `status` has setters reliant on
      // whether esrvcId is available, and mongoose@v6 now saves objects with keys
      // in the order the keys are specifified in the schema instead of the object.
      // See https://mongoosejs.com/docs/migrating_to_6.html#schema-defined-document-key-order.
      esrvcId: { ...ESRVC_ID_SCHEMA, required: false },

      status: {
        type: String,
        enum: Object.values(FormStatus),
        default: FormStatus.Private,
        set: function (this: IFormSchema, v: FormStatus) {
          if (
            this.status === FormStatus.Private &&
            v === FormStatus.Public &&
            this.authType !== FormAuthType.NIL &&
            !this.esrvcId
          ) {
            return FormStatus.Private
          }

          return v
        },
      },

      // The subtext of the message shown on the error page if it is deactivated -
      // the header is "{{ title }} is not available."
      inactiveMessage: {
        type: String,
        default:
          'If you require further assistance, please contact the agency that gave you the form link.',
      },

      isListed: {
        type: Boolean,
        default: true,
      },

      webhook: {
        url: {
          type: String,
          default: '',
          validate: {
            validator: async (v: string) => !v || validateWebhookUrl(v),
            message:
              'Webhook must be a valid URL over HTTPS and point to a public IP.',
          },
        },
        isRetryEnabled: {
          type: Boolean,
          default: false,
        },
      },

      /**
       * LEGACY: Was previously used for sending with the correct Twilio.
       * @deprecated Twilio support is removed and replaced with postman-sms.
       * This is retained since DB records may still contain this field for backward compatibility.
       */
      msgSrvcName: {
        // Name of credentials for messaging service, stored in secrets manager
        type: String,
        required: false,
      },

      submissionLimit: {
        type: Number,
        default: null,
        min: 1,
      },

      closeAt: {
        // Instant at which the form stops accepting responses
        type: Date,
        default: null,
      },

      archiveMetadata: {
        type: new Schema(
          {
            status: {
              type: String,
              enum: Object.values(FormArchiveStatus),
              required: true,
            },
            lastModifiedAt: { type: Date, required: true },
          },
          { _id: false },
        ),
        required: false,
      },

      goLinkSuffix: {
        // GoGov link suffix
        type: String,
        required: false,
        default: '',
      },

      metadata: {
        type: Object,
        required: false,
      },
      // boolean value to indicate if form supports multi
      // language
      hasMultiLang: {
        type: Boolean,
        required: false,
        default: false,
      },

      // languages that is supported by form for translations
      supportedLanguages: {
        type: [String],
        enum: Object.values(Language),
        require: false,
      },

      hasRespondentCopy: {
        type: Boolean,
        default: false,
      },

      noSmsLimit: {
        type: Boolean,
        default: false,
        require: false,
      },
    },
    formSchemaOptions,
  )

  // Add discriminators for the various field types.
  const FormFieldPath = FormSchema.path(
    'form_fields',
  ) as Schema.Types.DocumentArray

  const TableFieldSchema = createTableFieldSchema()

  FormFieldPath.discriminator(BasicField.Email, createEmailFieldSchema())
  FormFieldPath.discriminator(BasicField.Rating, createRatingFieldSchema())
  FormFieldPath.discriminator(
    BasicField.Attachment,
    createAttachmentFieldSchema(),
  )
  FormFieldPath.discriminator(BasicField.Dropdown, createDropdownFieldSchema())
  FormFieldPath.discriminator(
    BasicField.CountryRegion,
    createCountryRegionFieldSchema(),
  )
  FormFieldPath.discriminator(
    BasicField.Children,
    createchildrenCompoundFieldSchema(),
  )
  FormFieldPath.discriminator(BasicField.Radio, createRadioFieldSchema())
  FormFieldPath.discriminator(BasicField.Checkbox, createCheckboxFieldSchema())
  FormFieldPath.discriminator(
    BasicField.ShortText,
    createShortTextFieldSchema(),
  )
  FormFieldPath.discriminator(BasicField.HomeNo, createHomenoFieldSchema())
  FormFieldPath.discriminator(BasicField.Mobile, createMobileFieldSchema())
  FormFieldPath.discriminator(BasicField.LongText, createLongTextFieldSchema())
  FormFieldPath.discriminator(BasicField.Number, createNumberFieldSchema())
  FormFieldPath.discriminator(BasicField.Decimal, createDecimalFieldSchema())
  FormFieldPath.discriminator(BasicField.Image, createImageFieldSchema())
  FormFieldPath.discriminator(BasicField.Date, createDateFieldSchema())
  FormFieldPath.discriminator(BasicField.Nric, createNricFieldSchema())
  FormFieldPath.discriminator(BasicField.Uen, createUenFieldSchema())
  FormFieldPath.discriminator(BasicField.YesNo, createYesNoFieldSchema())
  FormFieldPath.discriminator(
    BasicField.Statement,
    createStatementFieldSchema(),
  )
  FormFieldPath.discriminator(BasicField.Address, createAddressFieldSchema())
  FormFieldPath.discriminator(BasicField.Section, createSectionFieldSchema())
  FormFieldPath.discriminator(BasicField.Table, TableFieldSchema)
  const TableColumnPath = TableFieldSchema.path(
    'columns',
  ) as Schema.Types.DocumentArray
  TableColumnPath.discriminator(
    BasicField.ShortText,
    createShortTextFieldSchema(),
  )
  TableColumnPath.discriminator(
    BasicField.Dropdown,
    createDropdownFieldSchema(),
  )

  // Discriminator defines all possible values of startPage.logo
  const StartPageLogoPath = FormSchema.path(
    'startPage.logo',
  ) as Schema.Types.DocumentArray
  StartPageLogoPath.discriminator(FormLogoState.Custom, CustomFormLogoSchema)

  // Discriminator defines different logic types
  const FormLogicPath = FormSchema.path(
    'form_logics',
  ) as Schema.Types.DocumentArray

  FormLogicPath.discriminator(LogicType.ShowFields, ShowFieldsLogicSchema)
  FormLogicPath.discriminator(LogicType.PreventSubmit, PreventSubmitLogicSchema)

  // Methods

  // Method to return myInfo attributes
  FormSchema.method<IFormSchema>(
    'getUniqueMyInfoAttrs',
    function getUniqueMyInfoAttrs() {
      if (this.authType !== FormAuthType.MyInfo) {
        return []
      }
      return getUniqueMyInfoAttrsForFields(this.form_fields ?? [])
    },
  )

  // Return essential form creation parameters with the given properties
  FormSchema.methods.getDuplicateParams = function (
    overrideProps: OverrideProps,
  ) {
    const newForm = pick(
      this,
      FORM_SCHEMA_COMMON_DUPLICATE_PARAMS,
    ) as PickDuplicateForm
    return { ...newForm, ...overrideProps }
  }

  // Archives form.
  FormSchema.methods.archive = function () {
    // Return instantly when form is already archived.
    if (this.status === FormStatus.Archived) {
      return Promise.resolve(this)
    }

    this.status = FormStatus.Archived
    return this.save()
  }

  FormSchema.methods.clearArchive = function () {
    if (!this.archiveMetadata) {
      return Promise.resolve(this)
    }

    this.archiveMetadata = undefined
    return this.save()
  }

  const FormDocumentSchema = FormSchema as unknown as Schema<IFormDocument>

  FormDocumentSchema.methods.getDashboardView = function (
    admin: IPopulatedUser,
  ) {
    return {
      _id: this._id,
      title: this.title,
      status: this.status,
      lastModified: this.lastModified,
      responseMode: this.responseMode,
      archiveMetadata: this.archiveMetadata,
      admin,
    }
  }

  FormDocumentSchema.method<IFormDocument>(
    'getSettings',
    function (): FormSettings {
      switch (this.responseMode) {
        case FormResponseMode.Email:
          return pick(this, EMAIL_FORM_SETTINGS_FIELDS) as EmailFormSettings
        case FormResponseMode.Encrypt:
          return pick(this, STORAGE_FORM_SETTINGS_FIELDS) as StorageFormSettings
        case FormResponseMode.Multirespondent:
          return pick(
            this,
            MULTIRESPONDENT_FORM_SETTINGS_FIELDS,
          ) as MultirespondentFormSettings
      }
    },
  )

  FormDocumentSchema.methods.getWebhookAndResponseModeSettings =
    function (): FormWebhookSettings {
      const formSettings = pick(
        this,
        WEBHOOK_SETTINGS_FIELDS,
      ) as FormWebhookResponseModeSettings
      return formSettings
    }

  EmailFormSchema.method<IFormDocument>(
    'getPublicView',
    function (): PublicForm {
      const emailFormPublicViewFields = pick(
        this.toObject(),
        EMAIL_PUBLIC_FORM_FIELDS,
      ) as PublicForm

      // NOTE: While email mode forms do not allow adding optionsToRecipient mapping for dropdown fields,
      // it is still possible for optionsToRecipientsMap to be defined if the form was duplicated from a multirespondent form.
      const strippedFormFields = stripDropdownFieldOptionsToRecipientsMap(
        emailFormPublicViewFields.form_fields,
      )
      const emailFormPublicView = {
        ...emailFormPublicViewFields,
        form_fields: strippedFormFields,
      } as PublicForm

      const isAdminPopulated = this.populated('admin')
      if (isAdminPopulated) {
        // Override admin id with public view of admin
        emailFormPublicView.admin = this.admin.getPublicView()
      }

      return emailFormPublicView
    },
  )

  EncryptedFormSchema.method<IEncryptedFormDocument>(
    'getPublicView',
    function (): PublicForm {
      const encryptFormPublicViewFields = pick(
        this.toObject(),
        STORAGE_PUBLIC_FORM_FIELDS,
      ) as PublicStorageFormDto
      // NOTE: While encrypt mode forms do not allow adding optionsToRecipient mapping for dropdown fields,
      // it is still possible for optionsToRecipientsMap to be defined if the form was duplicated from a multirespondent form.
      const strippedFormFields = stripDropdownFieldOptionsToRecipientsMap(
        encryptFormPublicViewFields.form_fields,
      )
      const encryptedFormPublicView = {
        ...encryptFormPublicViewFields,
        form_fields: strippedFormFields,
        publicKeyFingerprint: getPublicKeyFingerprint(this.publicKey),
      } as PublicForm

      const isAdminPopulated = this.populated('admin')
      if (isAdminPopulated) {
        // Override admin id with public view of admin
        encryptedFormPublicView.admin = this.admin.getPublicView()
      }

      return encryptedFormPublicView
    },
  )

  MultirespondentFormSchema.method<IMultirespondentFormDocument>(
    'getPublicView',
    function (): PublicForm {
      const mrfPublicViewFields = pick(
        this.toObject(),
        MULTIRESPONDENT_PUBLIC_FORM_FIELDS,
      ) as PublicMultirespondentFormDto

      const strippedFormFields = stripDropdownFieldOptionsToRecipientsMap(
        mrfPublicViewFields.form_fields,
      )
      const strippedWorkflow = stripWorkflowEmails(mrfPublicViewFields.workflow)
      const mrfPublicView = {
        ...mrfPublicViewFields,
        workflow: strippedWorkflow,
        form_fields: strippedFormFields,
        publicKeyFingerprint: getPublicKeyFingerprint(this.publicKey),
      } as PublicForm

      const isAdminPopulated = this.populated('admin')
      if (isAdminPopulated) {
        // Override admin id with public view of admin
        mrfPublicView.admin = this.admin.getPublicView()
      }

      return mrfPublicView
    },
  )

  // Transfer ownership of the form to another user
  FormDocumentSchema.method<IFormDocument>(
    'transferOwner',
    async function transferOwner(
      currentOwner: IUserSchema,
      newOwner: IUserSchema,
    ) {
      // Update form's admin to new owner's id.
      this.admin = newOwner._id

      // Remove new owner from perm list and include previous owner as an editor.
      this.permissionList = this.permissionList.filter(
        (item) => item.email !== newOwner.email,
      )
      this.permissionList.push({ email: currentOwner.email, write: true })

      return this.save()
    },
  )

  // Transfer ownership of multiple forms to another user
  FormSchema.statics.transferAllFormsToNewOwner = async function (
    currentOwner: IUserSchema,
    newOwner: IUserSchema,
  ) {
    return this.updateMany(
      {
        admin: currentOwner._id,
      },
      {
        $set: {
          admin: newOwner._id,
        },
        $addToSet: {
          permissionList: { email: currentOwner.email, write: true },
        },
      },
    ).exec()
  }

  // Add form collaborator
  FormSchema.statics.removeNewOwnerFromPermissionListForAllCurrentOwnerForms =
    async function (currentOwner: IUserSchema, newOwner: IUserSchema) {
      return this.updateMany(
        {
          admin: currentOwner._id,
        },
        {
          $pull: {
            permissionList: {
              email: { $in: [newOwner.email] },
            },
          },
        },
      ).exec()
    }

  FormDocumentSchema.methods.updateFormCollaborators = async function (
    updatedPermissions: FormPermission[],
  ) {
    this.permissionList = updatedPermissions
    return this.save()
  }

  FormDocumentSchema.methods.updateFormFieldById = function (
    this: IFormDocument,
    fieldId: string,
    newField: FormFieldDto,
  ) {
    const checkedConfig = getStepLoginAuthenticationConfigGuard(this)
    const fieldToUpdate = getFormFieldById(this.form_fields, fieldId)
    if (!fieldToUpdate) return Promise.resolve(null)

    if (fieldToUpdate.fieldType !== newField.fieldType) {
      this.invalidate('form_fields', 'Changing form field type is not allowed')
    } else {
      fieldToUpdate.set(newField)
    }

    return saveWithAuthenticationConfigGuard(this, checkedConfig)
  }

  FormDocumentSchema.methods.insertFormField = function (
    this: IFormDocument,
    newField: FormField,
    to?: number,
  ) {
    const checkedConfig = getStepLoginAuthenticationConfigGuard(this)
    const formFields = this.form_fields as Types.DocumentArray<IFieldSchema>
    // Must use undefined check since number can be 0; i.e. falsey.
    if (to !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      formFields.splice(to, 0, newField as any) // Typings are not complete for splice.
    } else {
      formFields.push(newField)
    }
    return saveWithAuthenticationConfigGuard(this, checkedConfig)
  }

  FormDocumentSchema.methods.insertFormFields = function (
    this: IFormDocument,
    newFields: FormField[],
    to?: number,
  ) {
    const checkedConfig = getStepLoginAuthenticationConfigGuard(this)
    const formFields = this.form_fields as Types.DocumentArray<IFieldSchema>
    // Must use undefined check since number can be 0; i.e. falsey.
    if (to !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      formFields.splice(to, 0, ...(newFields as any[])) // Typings are not complete for splice.
    } else {
      formFields.push(...newFields)
    }
    return saveWithAuthenticationConfigGuard(this, checkedConfig)
  }

  FormDocumentSchema.method<IFormDocument>(
    'duplicateFormFieldByIdAndIndex',
    function (fieldId: string, insertionIndex: number) {
      const checkedConfig = getStepLoginAuthenticationConfigGuard(this)
      const fieldToDuplicate = getFormFieldById(this.form_fields, fieldId)
      if (!fieldToDuplicate) return Promise.resolve(null)

      const formFieldsDocumentArray = this
        .form_fields as Types.DocumentArray<IFieldSchema>
      const duplicatedField = formFieldsDocumentArray.create(
        omit(fieldToDuplicate.toObject(), ['_id', 'globalId']),
      ) as FormFieldSchema

      this.form_fields.splice(insertionIndex, 0, duplicatedField)
      return saveWithAuthenticationConfigGuard(this, checkedConfig)
    },
  )

  FormDocumentSchema.method<IFormDocument>(
    'reorderFormFieldById',
    function reorderFormFieldById(
      fieldId: string,
      newPosition: number,
    ): Promise<IFormDocument | null> {
      const checkedConfig = getStepLoginAuthenticationConfigGuard(this)
      const existingFieldPosition = this.form_fields.findIndex(
        (f) => String(f._id) === fieldId,
      )

      if (existingFieldPosition === -1) return Promise.resolve(null)

      // Exist, reorder form fields and save.
      const updatedFormFields = reorder(
        this.form_fields,
        existingFieldPosition,
        newPosition,
      )
      this.form_fields = updatedFormFields
      return saveWithAuthenticationConfigGuard(this, checkedConfig)
    },
  )

  // Statics
  // Method to retrieve data for OTP verification
  FormSchema.statics.getOtpData = async function (formId: string) {
    try {
      const data = await this.findById(formId, 'admin').populate({
        path: 'admin',
        select: 'email',
      })
      return data
        ? ({
            form: data._id,
            formAdmin: {
              email: data.admin.email,
              userId: data.admin._id,
            },
          } as FormOtpData)
        : null
    } catch {
      return null
    }
  }

  // Returns the form with populated admin details
  FormSchema.statics.getFullFormById = async function (
    formId: string,
    fields?: (keyof IPopulatedForm)[],
  ): Promise<IPopulatedForm | null> {
    return this.findById(formId, fields).populate({
      path: 'admin',
      populate: {
        path: 'agency',
      },
    }) as Query<IPopulatedForm, IFormDocument>
  }

  // Deactivate form by ID
  FormSchema.statics.deactivateById = async function (
    formId: string,
  ): Promise<IFormSchema | null> {
    const form = await this.findById(formId)
    if (!form) return null
    if (form.status === FormStatus.Public) {
      form.status = FormStatus.Private
    }
    return form.save()
  }

  FormDocumentSchema.statics.getMetaByUserIdOrEmail = async function (
    userId: IUserSchema['_id'],
    userEmail: IUserSchema['email'],
  ): Promise<AdminDashboardFormMetaDto[]> {
    return (
      this.find()
        // List forms when either the user is an admin or collaborator.
        .or([
          { 'permissionList.email': userEmail.toLowerCase() },
          { admin: userId },
        ])
        // Filter out archived forms.
        .where('status')
        .ne(FormStatus.Archived)
        // Project selected fields.
        // `responseMode` is a discriminator key and is returned regardless,
        // selection is made for explicitness.
        // `_id` is also returned regardless and selection is made for
        // explicitness.
        .select(ADMIN_FORM_META_FIELDS.join(' '))
        .sort('-lastModified')
        .populate({
          path: 'admin',
          populate: {
            path: 'agency',
          },
        })
        .lean()
        .exec()
    )
  }

  // Get all forms owned by the specified user ID.
  FormDocumentSchema.statics.retrieveFormsOwnedByUserId = async function (
    userId: IUserSchema['_id'],
  ): Promise<AdminDashboardFormMetaDto[]> {
    return (
      this.find()
        // List forms when either the user is an admin only.
        .where('admin')
        .eq(userId)
        // Project selected fields.
        // `responseMode` is a discriminator key and is returned regardless,
        // selection is made for explicitness.
        // `_id` is also returned regardless and selection is made for
        // explicitness.
        .select(ADMIN_FORM_META_FIELDS.join(' '))
        .sort('-lastModified')
        .populate({
          path: 'admin',
          populate: {
            path: 'agency',
          },
        })
        .lean()
        .exec()
    )
  }

  // Deletes specified form logic.
  FormSchema.statics.deleteFormLogic = async function (
    formId: string,
    logicId: string,
  ): Promise<IFormSchema | null> {
    return this.findByIdAndUpdate(
      formId,
      {
        $pull: { form_logics: { _id: logicId } },
      },
      {
        new: true,
        runValidators: true,
      },
    ).exec()
  }

  // Creates specified form logic.
  FormSchema.statics.createFormLogic = async function (
    formId: string,
    createLogicBody: LogicDto,
  ): Promise<IFormSchema | null> {
    const form = await this.findById(formId).exec()
    if (!form?.form_logics) return null
    const newLogic = (
      form.form_logics as Types.DocumentArray<FormLogicSchema>
    ).create(createLogicBody)
    form.form_logics.push(newLogic)
    return form.save()
  }

  // Deletes specified form field by id.
  FormSchema.statics.deleteFormFieldById = async function (
    formId: string,
    fieldId: string,
  ): Promise<IFormSchema | null> {
    return this.findByIdAndUpdate(
      formId,
      { $pull: { form_fields: { _id: fieldId } } },
      { new: true, runValidators: true },
    ).exec()
  }

  FormSchema.statics.deleteFormFieldsByIds = async function (
    formId: string,
    fieldIds: string[],
  ): Promise<IFormSchema | null> {
    return this.findByIdAndUpdate(
      formId,
      { $pull: { form_fields: { _id: { $in: fieldIds } } } },
      { new: true, runValidators: true },
    ).exec()
  }

  // Updates specified form logic.
  FormSchema.statics.updateFormLogic = async function (
    formId: string,
    logicId: string,
    updatedLogic: LogicDto,
  ): Promise<IFormSchema | null> {
    let form = await this.findById(formId).exec()
    if (!form?.form_logics) return null
    const index = form.form_logics.findIndex(
      (logic) => String(logic._id) === logicId,
    )
    form = form.set(`form_logics.${index}`, updatedLogic, {
      new: true,
    })
    return form.save()
  }

  FormSchema.statics.updateEndPageById = async function (
    formId: string,
    newEndPage: FormEndPage,
  ) {
    return this.findByIdAndUpdate(
      formId,
      { endPage: newEndPage },
      { new: true, runValidators: true },
    ).exec()
  }

  FormSchema.statics.updateStartPageById = async function (
    formId: string,
    newStartPage: FormStartPage,
  ) {
    return this.findByIdAndUpdate(
      formId,
      { startPage: newStartPage },
      { new: true, runValidators: true },
    ).exec()
  }

  FormSchema.statics.updatePaymentsById = async function (
    formId: string,
    newPayments: FormPaymentsField,
  ) {
    // Enabling payments re-asserts the notification and single-submission
    // guards atomically in the query, closing the race against concurrent
    // settings updates. `workflow` and `stepOneEmailNotificationFieldId` are
    // multirespondent-only fields (they match vacuously on storage mode);
    // `emails` exists on both modes and must be empty to enable payments in
    // either. Empty arrays are matched via `field.0` non-existence rather
    // than `$size` so legacy storage-mode documents missing `emails`
    // entirely also pass. A miss (null) when enabling therefore means
    // "preconditions not met", not necessarily "form missing".
    const filter = newPayments.enabled
      ? {
          _id: formId,
          'workflow.0': { $exists: false },
          'emails.0': { $exists: false },
          stepOneEmailNotificationFieldId: { $in: [null, ''] },
          isSingleSubmission: { $ne: true },
        }
      : { _id: formId }

    return this.findOneAndUpdate(
      filter,
      { payments_field: newPayments },
      { new: true, runValidators: true },
    ).exec()
  }

  FormSchema.statics.updatePaymentsProductById = async function (
    formId: string,
    newProducts: FormPaymentsField['products'],
  ) {
    return this.findByIdAndUpdate(
      formId,
      { 'payments_field.products': newProducts },
      { new: true, runValidators: true },
    ).exec()
  }

  FormSchema.statics.getGoLinkSuffix = async function (formId: string) {
    return this.findById(formId, 'goLinkSuffix').exec()
  }

  FormSchema.statics.setGoLinkSuffix = async function (
    formId: string,
    linkSuffix: string,
  ) {
    return this.findByIdAndUpdate(
      formId,
      { goLinkSuffix: linkSuffix },
      { new: true, runValidators: true },
    ).exec()
  }

  FormSchema.statics.archiveForms = async function (
    formIds: IFormSchema['_id'][],
    session?: ClientSession,
  ) {
    return await this.updateMany(
      { _id: { $in: formIds } },
      { status: FormStatus.Archived },
      { session },
    ).read('primary')
  }

  // Hooks
  FormSchema.pre<IFormSchema>('validate', function (next) {
    // Reject save if form document is too large
    if (calculateObjectSize(this) > 10 * MB) {
      const err = new Error('Form size exceeded.')
      err.name = 'FormSizeError'
      return next(err)
    }

    // Webhooks only allowed if encrypt mode
    if (
      this.responseMode !== FormResponseMode.Encrypt &&
      this.responseMode !== FormResponseMode.Multirespondent &&
      (this.webhook?.url?.length ?? 0) > 0
    ) {
      const validationError = this.invalidate(
        'webhook',
        'Webhook only allowed on storage and multirespondent mode form',
      ) as mongoose.Error.ValidationError
      return next(validationError)
    }

    const loginConfig = {
      authType: this.authType ?? FormAuthType.NIL,
      responseMode: this.responseMode,
      isSubmitterIdCollectionEnabled: this.isSubmitterIdCollectionEnabled,
      form_fields: this.form_fields,
      workflow: this.get('workflow'),
    }
    // Step login rules apply only to forms with a later-step login. Only an
    // admin with mrf-singpass-all-steps on can add a form's first one.
    const loginIdentityErrors = !hasLaterStepLogin(loginConfig.workflow)
      ? getLoginIdentityConfigErrors(loginConfig)
      : this.status === FormStatus.Public
        ? getLoginFieldPublishErrors(loginConfig)
        : getResultingLoginErrors(loginConfig)
    if (loginIdentityErrors.length > 0) {
      const validationError = this.invalidate(
        'form_fields',
        loginIdentityErrors.join(' '),
      ) as mongoose.Error.ValidationError
      return next(validationError)
    }

    // Validate that admin exists before form is created.
    return User.findById(this.admin).then((admin) => {
      if (!admin) {
        const validationError = this.invalidate(
          'admin',
          'Admin for this form is not found.',
        ) as mongoose.Error.ValidationError
        return next(validationError)
      }

      // Remove admin from the permission list if they exist.
      // This prevents the form owner from being both an admin and another role.
      this.permissionList = this.permissionList?.filter(
        (item) => item.email !== admin.email,
      )

      return next()
    })
  })

  // Indexes
  // Provide an index to allow text search for form examples
  FormSchema.index({
    'startPage.paragraph': 'text',
    title: 'text',
  })

  FormSchema.index({
    'permissionList.email': 1,
    lastModified: -1,
  })

  FormSchema.index({
    admin: 1,
    lastModified: -1,
  })

  // Serves the scheduled closure sweep. Partial, because most forms have no
  // closeAt and would only bloat the index.
  //
  // NOTE: `autoIndex` is off outside dev/test (see config.ts), so this does not
  // create the index on a deployed database — it has to be created by hand in
  // Atlas, in the background, before the feature carries real traffic.
  FormSchema.index(
    {
      status: 1,
      closeAt: 1,
    },
    {
      partialFilterExpression: { closeAt: { $type: 'date' } },
    },
  )

  const FormModel = db.model<IFormSchema, IFormModel>(
    FORM_SCHEMA_ID,
    FormSchema,
  )

  // Adding form discriminators
  FormModel.discriminator(FormResponseMode.Email, EmailFormSchema)
  FormModel.discriminator(FormResponseMode.Encrypt, EncryptedFormSchema)
  FormModel.discriminator(
    FormResponseMode.Multirespondent,
    MultirespondentFormSchema,
  )

  return FormModel
}

const getFormModel = (db: Mongoose): IFormModel => {
  try {
    return db.model(FORM_SCHEMA_ID) as IFormModel
  } catch {
    return compileFormModel(db)
  }
}

export const getEmailFormModel = (db: Mongoose): IEmailFormModel => {
  // Load or build base model first
  getFormModel(db)
  return db.model(FormResponseMode.Email) as IEmailFormModel
}

export const getEncryptedFormModel = (db: Mongoose): IEncryptedFormModel => {
  // Load or build base model first
  getFormModel(db)
  return db.model(FormResponseMode.Encrypt) as IEncryptedFormModel
}

export const getMultirespondentFormModel = (
  db: Mongoose,
): IMultirespondentFormModel => {
  // Load or build base model first
  getFormModel(db)
  return db.model(FormResponseMode.Multirespondent) as IMultirespondentFormModel
}

export default getFormModel
