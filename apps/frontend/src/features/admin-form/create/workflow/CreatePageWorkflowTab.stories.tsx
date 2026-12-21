import { GrowthBook, GrowthBookProvider } from '@growthbook/growthbook-react'
import { Meta, StoryFn } from '@storybook/react-vite'
import { expect, screen, userEvent, within } from 'storybook/test'

import { featureFlags } from 'formsg-shared/constants'
import {
  AttachmentSize,
  BasicField,
  FormFieldDto,
  MyInfoAttribute,
} from 'formsg-shared/types/field'
import {
  AdminFormDto,
  FormAuthType,
  FormResponseMode,
  FormStatus,
  FormWorkflowStepDto,
  MultirespondentFormSettings,
  WorkflowType,
} from 'formsg-shared/types/form'

import {
  createFormBuilderMocks,
  getAdminFormSettings,
  MOCK_CORPPASS_UEN_FIELD,
  MOCK_MYINFO_NAME_FIELD,
  patchAdminFormSettings,
} from '~/mocks/msw/handlers/admin-form'
import { getUser, MOCK_USER } from '~/mocks/msw/handlers/user'

import { GUIDED_WORKFLOW_MODE_KEY_PREFIX } from '~constants/localStorage'
import { StoryRouter, viewportModes } from '~utils/storybook'

import { CreatePageSidebarProvider } from '~features/admin-form/create/common'

import { useAdminWorkflowStore } from './adminWorkflowStore'
import { CreatePageWorkflowTab } from './CreatePageWorkflowTab'

const withCreatePageSidebar = (Story: StoryFn) => (
  <CreatePageSidebarProvider>
    <Story />
  </CreatePageSidebarProvider>
)

const buildMswRoutes = (
  overrides?: Partial<AdminFormDto>,
  delay: number | 'infinite' = 0,
) => createFormBuilderMocks(overrides, delay)

const GUIDED_SETUP_KEY = `${GUIDED_WORKFLOW_MODE_KEY_PREFIX}${MOCK_USER._id}`

const withGuidedMode = (isOffered: boolean) => {
  const growthbook = new GrowthBook({
    features: { [featureFlags.mrfGuidedMode]: { defaultValue: isOffered } },
  })
  return (Story: StoryFn) => (
    <GrowthBookProvider growthbook={growthbook}>
      <Story />
    </GrowthBookProvider>
  )
}

export default {
  title: 'Pages/AdminFormPage/Create/WorkflowTab',
  component: CreatePageWorkflowTab,
  decorators: [
    withGuidedMode(true),
    withCreatePageSidebar,
    StoryRouter({ initialEntries: ['/12345'], path: '/:formId' }),
  ],
  parameters: {
    layout: 'fullscreen',
    // Pages fill the viewport; fit-to-content would crop them.
    argos: { fitToContent: false },
    msw: {
      handlers: {
        default: buildMswRoutes({
          responseMode: FormResponseMode.Multirespondent,
          workflow: [],
        }),
        settings: [
          getAdminFormSettings({ mode: FormResponseMode.Multirespondent }),
        ],
      },
    },
  },
} as Meta

const form_field_1: FormFieldDto = {
  title: 'Do you want to upload an attachment?',
  description: '',
  required: true,
  disabled: false,
  fieldType: BasicField.YesNo,
  _id: '620115cf3bc125001349f9c3',
}

const form_field_2: FormFieldDto = {
  title: 'Are you really sure you want to upload an attachment?',
  description: '',
  required: true,
  disabled: false,
  fieldType: BasicField.YesNo,
  _id: '620115cf3bc125001349f9c6',
}

const form_field_3: FormFieldDto = {
  title: 'Upload instructions',
  description: '',
  required: true,
  disabled: false,
  fieldType: BasicField.Image,
  _id: '6200e1534ad4f00012848d65',
  url: 'some-mock-url',
  fileMd5Hash: 'wrjH62qBTpg0uIk4GMzOCA==',
  name: 'Upload instructions.png',
  size: '0.03 MB',
}

const form_field_4: FormFieldDto = {
  title: 'Upload attachment',
  description: '',
  required: true,
  disabled: false,
  fieldType: BasicField.Attachment,
  _id: '61e6857c9c794b0012f1c6f7',
  attachmentSize: AttachmentSize.OneMb,
}

const form_field_5: FormFieldDto = {
  title: 'My email (for updates)',
  description: '',
  required: true,
  disabled: false,
  fieldType: BasicField.Email,
  _id: '617a262d4fa0850013d1568f',
  autoReplyOptions: {
    hasAutoReply: false,
    autoReplySubject: '',
    autoReplySender: '',
    autoReplyMessage: '',
    includeFormSummary: false,
  },
  isVerifiable: false,
  hasAllowedEmailDomains: false,
  allowedEmailDomains: [],
}

const form_field_6: FormFieldDto = {
  title: "Approver's email",
  description: '',
  required: true,
  disabled: false,
  fieldType: BasicField.Email,
  _id: '61e6857c9c794b0012f1c6f7',
  autoReplyOptions: {
    hasAutoReply: false,
    autoReplySubject: '',
    autoReplySender: '',
    autoReplyMessage: '',
    includeFormSummary: false,
  },
  isVerifiable: false,
  hasAllowedEmailDomains: false,
  allowedEmailDomains: [],
}

const form_field_7: FormFieldDto = {
  title: 'Approve time off?',
  description: '',
  required: true,
  disabled: false,
  fieldType: BasicField.YesNo,
  _id: '61e6857c9c794b0012f1c6u9',
}

const dropdown_field_valid_mapping: FormFieldDto = {
  title: 'Department',
  description: '',
  required: true,
  disabled: false,
  fieldType: BasicField.Dropdown,
  fieldOptions: ['Engineering', 'Design', 'Operations', 'Product'],
  optionsToRecipientsMap: {
    Engineering: ['kevin@example.com'],
    Design: ['alicia@example.com'],
    Operations: ['ruchel@example.com'],
    Product: ['kenneth@example.com'],
  },
  _id: '6200e1534ad4f00012848d91',
}

const dropdown_field_missing_options_mapping: FormFieldDto = {
  title: 'Department',
  description: '',
  required: true,
  disabled: false,
  fieldType: BasicField.Dropdown,
  fieldOptions: ['Engineering', 'Design', 'Operations', 'Product'],
  optionsToRecipientsMap: {
    Engineering: ['kevin@example.com'],
    Design: ['alicia@example.com'],
    Operations: ['ruchel@example.com'],
  },
  _id: '6200e1534ad4f00012848d92',
}

const workflow_step_1: FormWorkflowStepDto = {
  _id: '61e6857c9c794b0012f1c6f8',
  workflow_type: WorkflowType.Static,
  emails: [],
  edit: [form_field_1._id, form_field_2._id],
}

const workflow_step_2: FormWorkflowStepDto = {
  _id: '61e6857c9c794b0012f1c6f9',
  workflow_type: WorkflowType.Static,
  emails: ['test_1@tech.gov.sg', 'test_2@tech.gov.sg'],
  edit: [form_field_3._id, form_field_4._id],
}

const workflow_step_2_with_no_emails: FormWorkflowStepDto = {
  _id: '61e6857c9c794b0012f1c701',
  workflow_type: WorkflowType.Static,
  emails: [],
  edit: [form_field_3._id, form_field_4._id],
}

const workflow_step_2_with_deleted_field: FormWorkflowStepDto = {
  _id: '61e6857c9c794b0012f1cnkl',
  workflow_type: WorkflowType.Static,
  emails: ['test_1@tech.gov.sg', 'test_2@tech.gov.sg'],
  edit: ['deleted_object_id_1', form_field_4._id],
}

const workflow_step_2_with_all_fields_deleted: FormWorkflowStepDto = {
  _id: '61e6857c9c794b0012f1cnkl',
  workflow_type: WorkflowType.Static,
  emails: ['test_1@tech.gov.sg', 'test_2@tech.gov.sg'],
  edit: ['deleted_object_id_1', 'deleted_object_id_2'],
}

const workflow_step_2_with_valid_conditional_recipient: FormWorkflowStepDto = {
  _id: '61e6857c9c794b001ak3cnkl',
  workflow_type: WorkflowType.Conditional,
  conditional_field: dropdown_field_valid_mapping._id,
  edit: [form_field_3._id, form_field_4._id],
}

const workflow_step_2_with_invalid_conditional_recipient: FormWorkflowStepDto =
  {
    _id: '61e6857c9c794b001ak3cnkl',
    workflow_type: WorkflowType.Conditional,
    conditional_field: dropdown_field_missing_options_mapping._id,
    edit: [form_field_3._id, form_field_4._id],
  }

const workflow_step_3_with_approval: FormWorkflowStepDto = {
  _id: '61e6857c9c794b0012f1c6g2',
  workflow_type: WorkflowType.Dynamic,
  field: form_field_6._id,
  edit: [form_field_7._id],
  approval_field: form_field_7._id,
}

const workflow_step_3_with_deleted_approval: FormWorkflowStepDto = {
  _id: '61e6857c9c7ikb0012f1c6g3',
  workflow_type: WorkflowType.Dynamic,
  field: form_field_6._id,
  edit: [form_field_7._id],
  approval_field: 'deleted_object_id',
}

const FORM_WITH_WORKFLOW: Partial<AdminFormDto> = {
  responseMode: FormResponseMode.Multirespondent,
  form_fields: [
    form_field_1,
    form_field_2,
    form_field_3,
    form_field_4,
    form_field_5,
    form_field_6,
    form_field_7,
    dropdown_field_valid_mapping,
    dropdown_field_missing_options_mapping,
  ],
  workflow: [workflow_step_1, workflow_step_2],
}

const Template: StoryFn = () => <CreatePageWorkflowTab />
export const NoWorkflow = Template.bind({})
NoWorkflow.decorators = [withGuidedMode(false)]
NoWorkflow.parameters = {
  argos: { modes: viewportModes('mobile') },
  msw: {
    handlers: {
      default: buildMswRoutes({
        ...FORM_WITH_WORKFLOW,
        workflow: [],
        status: FormStatus.Private,
      }),
    },
  },
}

export const NoWorkflowGuidedModeOffered = Template.bind({})
NoWorkflowGuidedModeOffered.parameters = NoWorkflow.parameters

export const NoWorkflowFormOpen = Template.bind({})
NoWorkflowFormOpen.decorators = NoWorkflow.decorators
NoWorkflowFormOpen.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        ...FORM_WITH_WORKFLOW,
        workflow: [],
        status: FormStatus.Public,
      }),
    },
  },
}
NoWorkflowFormOpen.play = async () => {
  await userEvent.click(
    await screen.findByRole('button', { name: /create workflow/i }),
  )
  await screen.findByText(/you can only edit your workflow/i)
}

export const WithWorkflow = Template.bind({})
WithWorkflow.parameters = {
  msw: {
    handlers: {
      default: [
        ...buildMswRoutes(FORM_WITH_WORKFLOW),
        getAdminFormSettings({
          mode: FormResponseMode.Multirespondent,
          overrides: {
            status: FormStatus.Private,
            emails: ['admin@example.gov.sg'],
            stepsToNotify: [workflow_step_2._id],
            stepOneEmailNotificationFieldId: form_field_5._id,
          } satisfies Partial<MultirespondentFormSettings>,
        }),
        patchAdminFormSettings({ mode: FormResponseMode.Multirespondent }),
      ],
    },
  },
  documentation: {
    storyDescription:
      'The whole step card is clickable and shows a hover affordance (border, background, pencil tint). Hover only appears in the canvas, as there is no pseudo-state addon.',
  },
}

export const WithWorkflowGuidedModeNotOffered = Template.bind({})
WithWorkflowGuidedModeNotOffered.decorators = NoWorkflow.decorators
WithWorkflowGuidedModeNotOffered.parameters = WithWorkflow.parameters

export const MobileWithWorkflow = Template.bind({})
MobileWithWorkflow.parameters = {
  msw: { handlers: { default: buildMswRoutes(FORM_WITH_WORKFLOW) } },
}
MobileWithWorkflow.globals = {
  viewport: { value: 'mobile1', isRotated: false },
}

export const Step1 = Template.bind({})
Step1.parameters = {
  msw: {
    handlers: {
      default: [
        ...buildMswRoutes({
          ...FORM_WITH_WORKFLOW,
          workflow: [workflow_step_1],
        }),
        getAdminFormSettings({
          mode: FormResponseMode.Multirespondent,
          overrides: {
            status: FormStatus.Private,
            emails: ['admin@example.gov.sg'],
            stepsToNotify: [],
            stepOneEmailNotificationFieldId: form_field_5._id,
          } satisfies Partial<MultirespondentFormSettings>,
        }),
        patchAdminFormSettings({ mode: FormResponseMode.Multirespondent }),
      ],
    },
  },
  documentation: {
    storyDescription:
      'A workflow that stops at step 1. The completion email card waits for a second step, so the page ends at the Add step button.',
  },
}

export const Step3Approval = Template.bind({})
Step3Approval.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        ...FORM_WITH_WORKFLOW,
        status: FormStatus.Private,
        workflow: [
          workflow_step_1,
          workflow_step_2,
          workflow_step_3_with_approval,
        ],
      }),
    },
  },
  documentation: {
    storyDescription:
      'A step whose approval field is already chosen, on a closed form. Toggling the approval off and on again puts the same field back.',
  },
}

export const Step3ApprovalFieldDeleted = Template.bind({})
Step3ApprovalFieldDeleted.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        ...FORM_WITH_WORKFLOW,
        status: FormStatus.Private,
        workflow: [
          workflow_step_1,
          workflow_step_2,
          workflow_step_3_with_deleted_approval,
        ],
      }),
    },
  },
  documentation: {
    storyDescription:
      'A step whose approval field has been deleted. The toggle stays on with nothing chosen, which keeps the step unfinished so the form cannot be opened.',
  },
}

export const Step2NoEmails = Template.bind({})
Step2NoEmails.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        ...FORM_WITH_WORKFLOW,
        workflow: [workflow_step_1, workflow_step_2_with_no_emails],
      }),
    },
  },
  documentation: {
    storyDescription:
      'Specific emails selected, none entered. Saving an incomplete step is allowed, so the card shows the missing-field error.',
  },
}

export const Step2FieldDeleted = Template.bind({})
Step2FieldDeleted.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        ...FORM_WITH_WORKFLOW,
        workflow: [workflow_step_1, workflow_step_2_with_deleted_field],
      }),
    },
  },
}

export const Step2AllFieldsDeleted = Template.bind({})
Step2AllFieldsDeleted.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        ...FORM_WITH_WORKFLOW,
        workflow: [workflow_step_1, workflow_step_2_with_all_fields_deleted],
      }),
    },
  },
}

export const Step1FieldsPickedOutOfOrder = Template.bind({})
Step1FieldsPickedOutOfOrder.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        ...FORM_WITH_WORKFLOW,
        status: FormStatus.Private,
        workflow: [
          { ...workflow_step_1, edit: [form_field_2._id, form_field_1._id] },
          workflow_step_2,
        ],
      }),
    },
  },
}

export const Step2ValidConditionalRecipientSelected = Template.bind({})
Step2ValidConditionalRecipientSelected.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        ...FORM_WITH_WORKFLOW,
        workflow: [
          workflow_step_1,
          workflow_step_2_with_valid_conditional_recipient,
        ],
      }),
    },
  },
}

export const Step2InvalidConditionalRecipientSelected = Template.bind({})
Step2InvalidConditionalRecipientSelected.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        ...FORM_WITH_WORKFLOW,
        workflow: [
          workflow_step_1,
          workflow_step_2_with_invalid_conditional_recipient,
        ],
      }),
    },
  },
}

export const WithWorkflowClosedForm = Template.bind({})
WithWorkflowClosedForm.parameters = {
  msw: {
    handlers: {
      default: [
        ...buildMswRoutes({
          ...FORM_WITH_WORKFLOW,
          status: FormStatus.Private,
        }),
        getAdminFormSettings({
          mode: FormResponseMode.Multirespondent,
          overrides: {
            status: FormStatus.Private,
            emails: ['admin@example.gov.sg'],
            stepsToNotify: [workflow_step_2._id],
            stepOneEmailNotificationFieldId: form_field_5._id,
          } satisfies Partial<MultirespondentFormSettings>,
        }),
        patchAdminFormSettings({ mode: FormResponseMode.Multirespondent }),
      ],
    },
  },
}

export const WithWorkflowOpenForm = Template.bind({})
WithWorkflowOpenForm.parameters = {
  msw: {
    handlers: {
      default: [
        ...buildMswRoutes({
          ...FORM_WITH_WORKFLOW,
          status: FormStatus.Public,
        }),
        getAdminFormSettings({
          mode: FormResponseMode.Multirespondent,
          overrides: {
            status: FormStatus.Public,
            emails: ['admin@example.gov.sg'],
            stepsToNotify: [workflow_step_2._id],
            stepOneEmailNotificationFieldId: form_field_5._id,
          } satisfies Partial<MultirespondentFormSettings>,
        }),
        patchAdminFormSettings({ mode: FormResponseMode.Multirespondent }),
      ],
    },
  },
}

export const NoCompletionEmail = Template.bind({})
NoCompletionEmail.parameters = {
  msw: {
    handlers: {
      default: [
        ...buildMswRoutes(FORM_WITH_WORKFLOW),
        getAdminFormSettings({
          mode: FormResponseMode.Multirespondent,
          overrides: {
            status: FormStatus.Private,
            emails: [],
            stepsToNotify: [],
            stepOneEmailNotificationFieldId: '',
          } satisfies Partial<MultirespondentFormSettings>,
        }),
        patchAdminFormSettings({ mode: FormResponseMode.Multirespondent }),
      ],
    },
  },
  documentation: {
    storyDescription:
      'A workflow whose completion email has never been set up. The status tracking peek card waits for that card to be saved.',
  },
}

export const NewStepOnPrivateForm = Template.bind({})
NewStepOnPrivateForm.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        ...FORM_WITH_WORKFLOW,
        status: FormStatus.Private,
      }),
    },
  },
  documentation: {
    storyDescription:
      'The shared mock form is public, which makes every step save strictly. A closed form saves permissively, so an unfinished step can be kept and flagged on its card instead.',
  },
}

export const Loading = Template.bind({})
Loading.parameters = {
  msw: { handlers: { default: buildMswRoutes({}, 'infinite') } },
}

const webhookWorkflowParameters = (
  url: string,
  workflow = [workflow_step_1],
  webhookFormat?: 'v1' | 'v4',
) => ({
  msw: {
    handlers: {
      default: [
        getUser(),
        getAdminFormSettings({
          overrides: { responseMode: FormResponseMode.Multirespondent },
        }),
        // Closed, since an open form blocks workflow edits outright.
        ...buildMswRoutes({
          ...FORM_WITH_WORKFLOW,
          status: FormStatus.Private,
          workflow,
          webhook: { url, isRetryEnabled: false, webhookFormat },
        }),
      ],
    },
  },
})

export const SingleStepGenericWebhook = Template.bind({})
SingleStepGenericWebhook.parameters = webhookWorkflowParameters(
  'https://example.com/webhook',
)

export const SingleStepPlumberWebhook = Template.bind({})
SingleStepPlumberWebhook.parameters = webhookWorkflowParameters(
  'https://plumber.gov.sg/webhooks/abc',
)

export const NoWorkflowGenericWebhook = Template.bind({})
NoWorkflowGenericWebhook.decorators = NoWorkflow.decorators
NoWorkflowGenericWebhook.parameters = webhookWorkflowParameters(
  'https://example.com/webhook',
  [],
)

export const SingleStepV4Webhook = Template.bind({})
SingleStepV4Webhook.parameters = webhookWorkflowParameters(
  'https://example.com/webhook',
  [workflow_step_1],
  'v4',
)

const stepLoginFlags = new GrowthBook({
  features: {
    [featureFlags.mrfGuidedMode]: { defaultValue: true },
    [featureFlags.mrfStepLogin]: { defaultValue: true },
    [featureFlags.workflowBuilderRedesignAccordion]: { defaultValue: true },
    [featureFlags.isNricFieldEnabled]: { defaultValue: true },
  },
})

const stepLoginFields: FormFieldDto[] = [
  { ...form_field_5, title: 'Requester email' },
  { ...form_field_6, title: 'Approver email' },
  { ...form_field_1, title: 'Approve this request?' },
  {
    _id: '620115cf3bc125001349f901',
    title: 'Requester NRIC/FIN',
    description: '',
    required: true,
    disabled: false,
    fieldType: BasicField.Nric,
    myInfo: { attr: MyInfoAttribute.UinFin },
  },
  MOCK_MYINFO_NAME_FIELD,
  MOCK_CORPPASS_UEN_FIELD,
]

/** Singpass and Corppass logins on different steps. */
export const StepLoginMixedProviders = Template.bind({})
StepLoginMixedProviders.decorators = [
  (Story: StoryFn) => (
    <GrowthBookProvider growthbook={stepLoginFlags}>
      <Story />
    </GrowthBookProvider>
  ),
]
StepLoginMixedProviders.parameters = {
  msw: {
    handlers: {
      default: [
        ...buildMswRoutes({
          ...FORM_WITH_WORKFLOW,
          status: FormStatus.Private,
          authType: FormAuthType.MyInfo,
          hasUsedGuidedMode: true,
          form_fields: stepLoginFields,
          workflow: [
            {
              _id: '61e6857c9c794b0012f1c6f8',
              workflow_type: WorkflowType.Static,
              emails: [],
              step_name: 'Requester',
              edit: [form_field_5._id, '620115cf3bc125001349f901'],
            },
            {
              _id: '61e6857c9c794b0012f1c6f9',
              workflow_type: WorkflowType.Static,
              emails: ['approver@agency.gov.sg'],
              step_name: 'Approving officer',
              edit: [form_field_1._id, MOCK_CORPPASS_UEN_FIELD._id],
              approval_field: form_field_1._id,
              is_approval_enabled: true,
              auth: { auth_type: FormAuthType.CP },
            },
            {
              _id: '61e6857c9c794b0012f1c6fa',
              workflow_type: WorkflowType.Dynamic,
              field: form_field_6._id,
              step_name: 'Processing officer',
              edit: [form_field_6._id],
            },
          ],
        }),
        getAdminFormSettings({
          mode: FormResponseMode.Multirespondent,
          overrides: {
            status: FormStatus.Private,
            authType: FormAuthType.MyInfo,
            isSingleSubmission: false,
            emails: ['admin@agency.gov.sg'],
            stepsToNotify: [],
            stepOneEmailNotificationFieldId: form_field_5._id,
          } satisfies Partial<MultirespondentFormSettings>,
        }),
        patchAdminFormSettings({ mode: FormResponseMode.Multirespondent }),
      ],
    },
  },
}

export const GuidedFieldsAccordion = Template.bind({})
GuidedFieldsAccordion.decorators = StepLoginMixedProviders.decorators
GuidedFieldsAccordion.parameters = StepLoginMixedProviders.parameters
GuidedFieldsAccordion.beforeEach = () => {
  window.localStorage.setItem(GUIDED_SETUP_KEY, 'true')
  useAdminWorkflowStore.getState().setGuidedSetup(true)
  return () => {
    window.localStorage.removeItem(GUIDED_SETUP_KEY)
    useAdminWorkflowStore.getState().reset()
  }
}
GuidedFieldsAccordion.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement)
  await canvas.findByRole('button', { name: /add step/i })
  useAdminWorkflowStore.getState().setToCreating()
  await canvas.findByRole('textbox', { name: /step name/i })
  await userEvent.click(canvas.getByRole('button', { name: /^continue$/i }))
  await userEvent.click(canvas.getByRole('button', { name: /^continue$/i }))
  await expect(
    canvas.getByRole('button', { name: 'Assign fields to this person' }),
  ).toHaveAttribute('aria-expanded', 'true')
}

export const GuidedLoginAccordion = Template.bind({})
GuidedLoginAccordion.decorators = GuidedFieldsAccordion.decorators
GuidedLoginAccordion.parameters = GuidedFieldsAccordion.parameters
GuidedLoginAccordion.beforeEach = GuidedFieldsAccordion.beforeEach
GuidedLoginAccordion.play = async (context) => {
  await GuidedFieldsAccordion.play?.(context)
  const canvas = within(context.canvasElement)
  await userEvent.click(canvas.getByRole('button', { name: /^continue$/i }))
  await expect(
    canvas.getByRole('button', { name: 'Choose how this person logs in' }),
  ).toHaveAttribute('aria-expanded', 'true')
  await userEvent.click(await canvas.findByRole('radio', { name: /^Corppass/ }))
}
