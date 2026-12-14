import { Meta, StoryFn } from '@storybook/react-vite'
import { http, HttpResponse } from 'msw'

import {
  BasicField,
  FormFieldDto,
  PaymentChannel,
  PaymentType,
} from 'formsg-shared/types'
import {
  AdminFormDto,
  FormDto,
  FormResponseMode,
  FormStatus,
  WorkflowType,
} from 'formsg-shared/types/form'

import {
  getAdminFormSettings,
  getAdminFormView,
  patchAdminFormSettings,
} from '~/mocks/msw/handlers/admin-form'

import { getMobileViewGlobals, StoryRouter } from '~utils/storybook'

import { SettingsEmailsPage } from './SettingsEmailsPage'

const PAYMENTS_ENABLED = {
  payments_channel: {
    channel: PaymentChannel.Stripe,
    target_account_id: 'target-account-id',
    publishable_key: 'publishable-key',
    payment_methods: [],
  },
  payments_field: {
    enabled: true,
    description: 'description',
    name: 'name',
    amount_cents: 1,
    min_amount: 1,
    max_amount: 1,
    payment_type: PaymentType.Products,
    global_min_amount_override: 0,
    gst_enabled: true,
    products: [],
    products_meta: {
      multi_product: false,
    },
  },
}

const PAYMENTS_DISABLED = {
  payments_channel: {
    channel: PaymentChannel.Unconnected,
    target_account_id: '',
    publishable_key: '',
    payment_methods: [],
  },
  payments_field: {
    enabled: false,
    description: '',
    name: '',
    amount_cents: 0,
    min_amount: 0,
    max_amount: 0,
    payment_type: PaymentType.Products,
    global_min_amount_override: 0,
    gst_enabled: true,
    products: [],
    products_meta: {
      multi_product: false,
    },
  },
}

const buildMswRoutes = ({
  overrides,
  mode,
  delay,
}: {
  overrides?: Partial<FormDto & AdminFormDto>
  mode?: FormResponseMode
  delay?: number | 'infinite'
} = {}) => [
  getAdminFormView({ overrides, mode, delay }),
  getAdminFormSettings({ overrides, mode, delay }),
  patchAdminFormSettings({ overrides, mode, delay }),
]

export default {
  title: 'Pages/AdminFormPage/Settings/Emails',
  component: SettingsEmailsPage,
  decorators: [StoryRouter({ initialEntries: ['/12345'], path: '/:formId' })],
  parameters: {
    msw: { handlers: { default: buildMswRoutes() } },
  },
} as Meta

const Template: StoryFn = () => <SettingsEmailsPage />

export const PrivateStorageForm = Template.bind({})
PrivateStorageForm.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        mode: FormResponseMode.Encrypt,
        overrides: {
          status: FormStatus.Private,
          emails: [], // has one email by default
          ...PAYMENTS_DISABLED,
        },
      }),
    },
  },
}

export const PrivateEmailForm = Template.bind({})
PrivateEmailForm.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        mode: FormResponseMode.Email,
        overrides: {
          status: FormStatus.Private,
        },
      }),
    },
  },
}

export const PrivateMultiRespondentForm = Template.bind({})
PrivateMultiRespondentForm.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        mode: FormResponseMode.Multirespondent,
        overrides: {
          form_fields: [
            {
              _id: 'email_field_id',
              fieldType: BasicField.Email,
              title: 'Respondent 1 Email',
            } as FormFieldDto,
          ],
          status: FormStatus.Private,
          stepOneEmailNotificationFieldId: 'email_field_id',
          emails: [
            'selected_email@example.com',
            'selected_email_2@example.com',
          ],
          stepsToNotify: ['field_id_2'],
          workflow: [
            {
              _id: 'field_id_1',
              workflow_type: WorkflowType.Dynamic,
              field: 'email_field_id',
              edit: [],
            },
            {
              _id: 'field_id_2',
              workflow_type: WorkflowType.Static,
              emails: [],
              edit: [],
            },
          ],
        },
      }),
    },
  },
}

// No workflow (0 steps): only the "Any email address you choose" field shows,
// with the no-workflow description copy.
export const PrivateMultiRespondentFormNoWorkflow = Template.bind({})
PrivateMultiRespondentFormNoWorkflow.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        mode: FormResponseMode.Multirespondent,
        overrides: {
          status: FormStatus.Private,
          emails: ['admin@example.com'],
          stepsToNotify: [],
          stepOneEmailNotificationFieldId: undefined,
          workflow: [],
        },
      }),
    },
  },
}

// One workflow step: shows "Any email address you choose" plus the email-field
// dropdown, but not the "People who are filling up a workflow step" multi-select.
export const PrivateMultiRespondentFormSingleStep = Template.bind({})
PrivateMultiRespondentFormSingleStep.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        mode: FormResponseMode.Multirespondent,
        overrides: {
          form_fields: [
            {
              _id: 'email_field_id',
              fieldType: BasicField.Email,
              title: 'Respondent 1 Email',
            } as FormFieldDto,
          ],
          status: FormStatus.Private,
          stepOneEmailNotificationFieldId: 'email_field_id',
          emails: ['admin@example.com'],
          stepsToNotify: [],
          workflow: [
            {
              _id: 'field_id_1',
              workflow_type: WorkflowType.Dynamic,
              field: 'email_field_id',
              edit: [],
            },
          ],
        },
      }),
    },
  },
}

export const PrivateMultiRespondentFormWithInvalidStepOneEmailNotificationFieldId =
  Template.bind({})
PrivateMultiRespondentFormWithInvalidStepOneEmailNotificationFieldId.parameters =
  {
    msw: {
      handlers: {
        default: buildMswRoutes({
          mode: FormResponseMode.Multirespondent,
          overrides: {
            status: FormStatus.Private,
            stepOneEmailNotificationFieldId: 'invalid_field_id',
            emails: [
              'selected_email@example.com',
              'selected_email_2@example.com',
            ],
            stepsToNotify: ['field_id_2'],
            workflow: [
              {
                _id: 'field_id_1',
                workflow_type: WorkflowType.Dynamic,
                field: 'email_field_id',
                edit: [],
              },
              {
                _id: 'field_id_2',
                workflow_type: WorkflowType.Static,
                emails: [],
                edit: [],
              },
            ],
          },
        }),
      },
    },
  }

export const PrivateMultiRespondentFormNothingSelected = Template.bind({})
PrivateMultiRespondentFormNothingSelected.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        mode: FormResponseMode.Multirespondent,
        overrides: {
          status: FormStatus.Private,
          emails: [],
          stepsToNotify: [],
          stepOneEmailNotificationFieldId: undefined,
        },
      }),
    },
  },
}

export const PublicForm = Template.bind({})
PublicForm.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        mode: FormResponseMode.Encrypt,
        overrides: {
          status: FormStatus.Public,
          emails: [],
          ...PAYMENTS_DISABLED,
        },
      }),
    },
  },
}

export const PublicEmailForm = Template.bind({})
PublicEmailForm.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        mode: FormResponseMode.Email,
        overrides: {
          status: FormStatus.Public,
        },
      }),
    },
  },
}

export const PublicMultiRespondentForm = Template.bind({})
PublicMultiRespondentForm.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        mode: FormResponseMode.Multirespondent,
        overrides: {
          form_fields: [
            {
              _id: 'email_field_id',
              fieldType: BasicField.Email,
              title: 'Respondent 1 Email',
            } as FormFieldDto,
          ],
          status: FormStatus.Public,
          stepOneEmailNotificationFieldId: 'email_field_id',
          emails: [
            'selected_email@example.com',
            'selected_email_2@example.com',
          ],
          stepsToNotify: ['field_id_2'],
          workflow: [
            {
              _id: 'field_id_1',
              workflow_type: WorkflowType.Dynamic,
              field: 'email_field_id',
              edit: [],
            },
            {
              _id: 'field_id_2',
              workflow_type: WorkflowType.Static,
              emails: [],
              edit: [],
            },
          ],
        },
      }),
    },
  },
}

export const PaymentForm = Template.bind({})
PaymentForm.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        mode: FormResponseMode.Encrypt,
        overrides: {
          status: FormStatus.Private,
          emails: [],
          ...PAYMENTS_ENABLED,
        },
      }),
    },
  },
}

export const Loading = Template.bind({})
Loading.parameters = {
  msw: { handlers: { default: buildMswRoutes({ delay: 'infinite' }) } },
}

export const NoEmailsAddedForm = Template.bind({})
NoEmailsAddedForm.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        mode: FormResponseMode.Encrypt,
        overrides: {
          status: FormStatus.Private,
          emails: [],
          ...PAYMENTS_DISABLED,
        },
      }),
    },
  },
}

export const Mobile = Template.bind({})
Mobile.parameters = {
  ...NoEmailsAddedForm,
}
Mobile.globals = getMobileViewGlobals()

export const Tablet = Template.bind({})
Tablet.parameters = {
  ...NoEmailsAddedForm,
}
Tablet.globals = { viewport: { value: 'tablet', isRotated: false } }

export const WorkshopApproval = Template.bind({})

const workshopEmail = (
  id: string,
  title: string,
  subject: string,
): FormFieldDto => ({
  _id: id,
  title,
  fieldType: BasicField.Email,
  description: '',
  required: true,
  disabled: false,
  isVerifiable: false,
  hasAllowedEmailDomains: false,
  allowedEmailDomains: [],
  autoReplyOptions: {
    hasAutoReply: true,
    autoReplySubject: subject,
    autoReplySender: 'Community workshops',
    autoReplyMessage: 'Thank you for registering for the community workshop.',
    includeFormSummary: false,
  },
})

const applicant = workshopEmail(
  'applicant',
  'Applicant’s Email',
  'We received your registration',
)
const coordinator = workshopEmail(
  'coordinator',
  'Coordinator’s Email',
  'Your coordinator details are confirmed',
)
const workshopFields: FormFieldDto[] = [
  applicant,
  coordinator,
  {
    _id: 'approval',
    title: 'Approve this registration?',
    fieldType: BasicField.YesNo,
    description: '',
    required: true,
    disabled: false,
  },
]
const workshop: Partial<AdminFormDto & FormDto> = {
  title: 'Community workshop registration',
  status: FormStatus.Private,
  form_fields: workshopFields,
  emails: ['workshops@example.org'],
  stepOneEmailNotificationFieldId: applicant._id,
  stepsToNotify: [],
  workflow: [
    {
      _id: 'applicant-step',
      step_name: 'Registration',
      workflow_type: WorkflowType.Static,
      emails: [],
      edit: [applicant._id],
    },
    {
      _id: 'review-step',
      step_name: 'Review',
      workflow_type: WorkflowType.Static,
      emails: ['reviewer@example.org'],
      edit: [coordinator._id, 'approval'],
      approval_field: 'approval',
      is_approval_enabled: true,
    },
  ],
  ...PAYMENTS_DISABLED,
}

WorkshopApproval.parameters = {
  msw: {
    handlers: {
      default: [
        http.put<{ formId: string; fieldId: string }, FormFieldDto>(
          '/api/v3/admin/forms/:formId/fields/:fieldId',
          async ({ params, request }) => {
            const index = workshopFields.findIndex(
              (field) => field._id === params.fieldId,
            )
            if (index < 0) return new HttpResponse(null, { status: 404 })
            const field = await request.json()
            workshopFields[index] = field
            return HttpResponse.json(field)
          },
        ),
        http.patch(
          '/api/v3/admin/forms/:formId/settings',
          async ({ request }) => {
            Object.assign(workshop, await request.json())
            return HttpResponse.json({
              ...workshop,
              responseMode: FormResponseMode.Multirespondent,
            })
          },
        ),
        ...buildMswRoutes({
          mode: FormResponseMode.Multirespondent,
          overrides: workshop,
        }),
      ],
    },
  },
}
