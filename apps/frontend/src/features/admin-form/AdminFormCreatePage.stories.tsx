import { Box } from '@chakra-ui/react'
import { GrowthBook, GrowthBookProvider } from '@growthbook/growthbook-react'
import { Meta, StoryFn } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'

import { featureFlags } from 'formsg-shared/constants'
import {
  BasicField,
  FormStatus,
  PaymentChannel,
  PaymentType,
  UserId,
  WorkflowType,
} from 'formsg-shared/types'
import {
  AdminFormDto,
  FormAuthType,
  FormColorTheme,
  FormLogoState,
  FormResponseMode,
} from 'formsg-shared/types/form'

import {
  createFormBuilderMocks,
  getAdminFormCollaborators,
  getAdminFormSettings,
  getAdminFormSubmissions,
  MOCK_FORM_FIELDS,
  MOCK_FORM_FIELDS_WITH_MYINFO,
  MOCK_FORM_LOGICS,
  MOCK_MYINFO_NAME_FIELD,
  TABLE_FIELD_ADDITIONAL_ROWS_FIELD,
} from '~/mocks/msw/handlers/admin-form'
import { getUser, MOCK_USER } from '~/mocks/msw/handlers/user'

import {
  ADMIN_FORM_CREATE_PAGE_FORM_ID,
  AdminFormCreatePageDecorator,
  getMobileViewGlobals,
  getTabletViewGlobals,
  LoggedInDecorator,
  mockDateDecorator,
  ViewedFeatureTourDecorator,
  viewportModes,
} from '~utils/storybook'

import { CreatePage } from '~features/admin-form/create/CreatePage'

import { useMagicFormBuilderStore } from './create/builder-and-design/MagicFormBuilder/useMagicFormBuilderStore'

const buildMswRoutes = (
  overrides?: Partial<AdminFormDto>,
  delay?: number | 'infinite' | 'real',
) => {
  return [
    getAdminFormSettings(),
    getAdminFormCollaborators(),
    getAdminFormSubmissions(),
    ...createFormBuilderMocks(
      {
        ...overrides,
        startPage: {
          logo: { state: FormLogoState.Default },
          colorTheme: FormColorTheme.Blue,
          paragraph: 'Fill in this mock form in this story.',
          estTimeTaken: 300,
        },
      },
      delay,
    ),
    getAdminFormSubmissions(),
    getUser({
      delay: 0,
      mockUser: { ...MOCK_USER, _id: 'adminFormTestUserId' as UserId },
    }),
  ]
}

export default {
  title: 'Pages/AdminFormPage/Create',
  // component: To be implemented,
  decorators: [
    ViewedFeatureTourDecorator,
    (Story, context) =>
      context.parameters.sideNavViewport ? (
        <Box h="100vh">{AdminFormCreatePageDecorator(Story, context)}</Box>
      ) : (
        AdminFormCreatePageDecorator(Story, context)
      ),
    LoggedInDecorator,
    mockDateDecorator,
  ],
  parameters: {
    layout: 'fullscreen',
    // Pages fill the viewport; fit-to-content would crop them.
    argos: { fitToContent: false },
    msw: { handlers: { default: buildMswRoutes() } },
    mockdate: new Date('2022-12-25T06:22:27.219Z'),
    userId: 'adminFormTestUserId',
  },
} as Meta

const Template: StoryFn = () => <CreatePage />

const MOCK_IMAGE_FIELD_COUNT = MOCK_FORM_FIELDS.filter(
  (field) => field.fieldType === BasicField.Image,
).length

// The mock Image fields point at URLs that 404. Until each request fails,
// ImageField shows a 10rem skeleton, taller than the error box that replaces
// it. Chakra's Image loads through `new Image()`, so Argos's image
// stabilization never sees the request, and Argos sizes the full-page capture
// before it shoots: a capture mid-load came out taller, with blank space at the
// bottom and fixed overlays pushed down.
const waitForImageFieldsToSettle: StoryFn['play'] = async ({
  canvasElement,
}) => {
  const canvas = within(canvasElement)
  // The form's 40-odd fields render before the images are even requested,
  // which outlasts waitFor's 1s default under parallel test load.
  await waitFor(
    () =>
      expect(
        canvas.getAllByText('This image could not be displayed'),
      ).toHaveLength(MOCK_IMAGE_FIELD_COUNT),
    { timeout: 10000 },
  )
}

export const DesktopEmpty = Template.bind({})
DesktopEmpty.parameters = {
  argos: { modes: viewportModes('tablet', 'mobile') },
}
export const DesktopAllFields = Template.bind({})
DesktopAllFields.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        form_fields: MOCK_FORM_FIELDS_WITH_MYINFO,
        authType: FormAuthType.MyInfo,
        responseMode: FormResponseMode.Email,
      }),
    },
  },
}
DesktopAllFields.play = waitForImageFieldsToSettle

export const DesktopFieldsWithAcceptDeny = Template.bind({})
DesktopFieldsWithAcceptDeny.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        form_fields: MOCK_FORM_FIELDS,
      }),
    },
  },
}
// The store is a module singleton shared by every story the page renders, so
// clear it afterwards or later stories open with the accept/deny prompt.
DesktopFieldsWithAcceptDeny.beforeEach = () => {
  useMagicFormBuilderStore.setState({
    recentlyCreatedFieldIds: {
      [ADMIN_FORM_CREATE_PAGE_FORM_ID]: new Set(
        MOCK_FORM_FIELDS.slice(0, 5).map((field) => field._id),
      ),
    },
  })
  return () =>
    useMagicFormBuilderStore.setState({ recentlyCreatedFieldIds: {} })
}
DesktopFieldsWithAcceptDeny.play = waitForImageFieldsToSettle

export const DesktopLoading = Template.bind({})
DesktopLoading.parameters = {
  argos: { modes: viewportModes('mobile') },
  msw: {
    handlers: {
      default: buildMswRoutes({}, 'infinite'),
    },
  },
}
export const TabletAllFields = Template.bind({})
TabletAllFields.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({ form_fields: MOCK_FORM_FIELDS_WITH_MYINFO }),
    },
  },
}
TabletAllFields.globals = getTabletViewGlobals()
TabletAllFields.play = waitForImageFieldsToSettle
export const TabletLoading = Template.bind({})
TabletLoading.parameters = {
  mockdate: new Date('2024-09-11T13:00:00.000Z'),
  msw: {
    handlers: {
      default: buildMswRoutes({}, 'infinite'),
    },
  },
}
TabletLoading.globals = getTabletViewGlobals()
export const MobileAllFields = Template.bind({})
MobileAllFields.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({ form_fields: MOCK_FORM_FIELDS_WITH_MYINFO }),
    },
  },
}
MobileAllFields.globals = getMobileViewGlobals()
MobileAllFields.play = waitForImageFieldsToSettle

export const AllFieldsFieldsHiddenByLogic = Template.bind({})
AllFieldsFieldsHiddenByLogic.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        form_fields: MOCK_FORM_FIELDS_WITH_MYINFO,
        form_logics: MOCK_FORM_LOGICS,
        authType: FormAuthType.MyInfo,
        responseMode: FormResponseMode.Email,
      }),
    },
  },
}
AllFieldsFieldsHiddenByLogic.play = waitForImageFieldsToSettle

export const FormWithWebhook = Template.bind({})
FormWithWebhook.parameters = {
  argos: { modes: viewportModes('mobile') },
  msw: {
    handlers: {
      default: [
        getAdminFormSettings({
          overrides: {
            webhook: {
              url: 'some-webhook-url',
              isRetryEnabled: false,
            },
          },
        }),
        ...buildMswRoutes(),
      ],
    },
  },
}

export const FormWithPayment = Template.bind({})
FormWithPayment.parameters = {
  argos: { modes: viewportModes('mobile') },
  msw: {
    handlers: {
      default: buildMswRoutes({
        responseMode: FormResponseMode.Encrypt,
        payments_channel: {
          channel: PaymentChannel.Stripe,
          target_account_id: 'acct_sampleid',
          publishable_key: 'pk_samplekey',
        },
        payments_field: {
          enabled: true,
          description: 'Test event registration fee',
          payment_type: PaymentType.Variable,
          min_amount: 1000,
          max_amount: 5000,
        },
      }),
    },
  },
}

export const AdminFormBuilderWithAdditionalRowsTableField = Template.bind({})
AdminFormBuilderWithAdditionalRowsTableField.parameters = {
  msw: {
    handlers: {
      default: buildMswRoutes({
        form_fields: [TABLE_FIELD_ADDITIONAL_ROWS_FIELD],
      }),
    },
  },
  viewport: {
    value: 'lg', // Forces to desktop view so that the edit drawer opens when the table field is clicked
  },
  docs: {
    storyDescription: `Verifies that the table field rows are updated when the minimum rows is updated. Needs to be in lg viewport to work.`,
  },
}

AdminFormBuilderWithAdditionalRowsTableField.play = async ({
  canvasElement,
  step,
}) => {
  const canvas = within(canvasElement)

  let tableFieldTable: HTMLElement

  await step(
    'Find the table field table and add another row button',
    async () => {
      await waitFor(async () => {
        const foundTableFieldGroup = canvas.getByRole('group', {
          name: (_, element) => {
            const label = element.querySelector(
              '#table-field-for-test-id-label',
            )
            return !!label
          },
        })
        if (!foundTableFieldGroup)
          throw new Error('Table field group not found')
        const foundTableFieldTable =
          within(foundTableFieldGroup).getByRole('table')
        if (!foundTableFieldTable)
          throw new Error('Table field table not found')
        tableFieldTable = foundTableFieldTable
      })
    },
  )

  await step(
    `Assert that the table is initiated with ${TABLE_FIELD_ADDITIONAL_ROWS_FIELD.minimumRows} rows which is the minimum rows`,
    async () => {
      await waitFor(async () => {
        const rowGroups = within(tableFieldTable).getAllByRole('rowgroup')
        const tbody = rowGroups.find((group) => group.localName === 'tbody')
        if (!tbody) throw new Error('Table field table body not found')
        const rows = within(tbody).getAllByRole('row')
        expect(rows).toHaveLength(
          Number(TABLE_FIELD_ADDITIONAL_ROWS_FIELD.minimumRows),
        )
      })
    },
  )

  await step(
    'Find and click on the HighlightableFlex component surrounding the table field',
    async () => {
      await waitFor(async () => {
        // Find the HighlightableFlex by looking for the field container that contains the table field
        // The HighlightableFlex is the clickable wrapper around the field with role="button"
        const highlightableFlex = canvas.getByRole('button', {
          name: (content) => {
            // Look for a button that contains the table field title
            // The HighlightableFlex wraps the entire field including its title
            return content.includes('Table field for test')
          },
        })

        if (!highlightableFlex) {
          throw new Error('HighlightableFlex component not found')
        }

        await userEvent.click(highlightableFlex)
      })
    },
  )

  await step('Update the minimum rows to 4', async () => {
    await waitFor(async () => {
      const minimumRowsInput = screen.getByText('Minimum rows')
      if (!minimumRowsInput) throw new Error('Minimum rows input not found')
      await userEvent.click(minimumRowsInput)
      await userEvent.keyboard('{arrowright}{backspace}4')
    })
  })

  await step(`Assert that the table is updated to have 4 rows`, async () => {
    await waitFor(async () => {
      const rowGroups = within(tableFieldTable).getAllByRole('rowgroup')
      const tbody = rowGroups.find((group) => group.localName === 'tbody')
      if (!tbody) throw new Error('Table field table body not found')
      const rows = within(tbody).getAllByRole('row')
      expect(rows).toHaveLength(4)
    })
  })

  await step('Update the minimum rows to 1', async () => {
    await waitFor(async () => {
      const minimumRowsInput = screen.getByText('Minimum rows')
      if (!minimumRowsInput) throw new Error('Minimum rows input not found')
      await userEvent.click(minimumRowsInput)
      await userEvent.keyboard('{arrowright}{backspace}1')
    })
  })

  await step(`Assert that the table is updated to have 1 rows`, async () => {
    await waitFor(async () => {
      const rowGroups = within(tableFieldTable).getAllByRole('rowgroup')
      const tbody = rowGroups.find((group) => group.localName === 'tbody')
      if (!tbody) throw new Error('Table field table body not found')
      const rows = within(tbody).getAllByRole('row')
      expect(rows).toHaveLength(1)
    })
  })
}

export const LabelledNavigation = Template.bind({})
LabelledNavigation.parameters = {
  ...DesktopEmpty.parameters,
  sideNavViewport: true,
  argos: { modes: viewportModes('tablet', 'mobile') },
}

const reviewName = { ...MOCK_MYINFO_NAME_FIELD, title: 'Name' }
const reviewRemarks = {
  _id: '620115cf3bc125001349f910',
  fieldType: BasicField.LongText as const,
  title: 'Remarks',
  description: '',
  required: false,
  disabled: false,
  ValidationOptions: { selectedValidation: null, customVal: null },
}
const reviewReference = {
  ...reviewRemarks,
  _id: '620115cf3bc125001349f911',
  title: 'Vendor reference',
}
const stepLoginReviewFlags = new GrowthBook({
  features: {
    [featureFlags.mrfStepLogin]: { defaultValue: true },
    [featureFlags.workflowBuilderRedesignAccordion]: { defaultValue: true },
    [featureFlags.isNricFieldEnabled]: { defaultValue: true },
  },
})

export const WorkflowFieldSetup = Template.bind({})
WorkflowFieldSetup.decorators = [
  (Story: StoryFn) => (
    <GrowthBookProvider growthbook={stepLoginReviewFlags}>
      <Story />
    </GrowthBookProvider>
  ),
]
WorkflowFieldSetup.parameters = {
  sideNavViewport: true,
  msw: {
    handlers: {
      default: [
        getAdminFormSettings({
          mode: FormResponseMode.Multirespondent,
          overrides: {
            status: FormStatus.Private,
            authType: FormAuthType.MyInfo,
          },
        }),
        ...buildMswRoutes({
          title: 'Vendor registration',
          responseMode: FormResponseMode.Multirespondent,
          authType: FormAuthType.MyInfo,
          status: FormStatus.Private,
          isSubmitterIdCollectionEnabled: false,
          form_fields: [reviewName, reviewRemarks, reviewReference],
          workflow: [
            {
              _id: '620115cf3bc125001349f920',
              step_name: 'Applicant',
              workflow_type: WorkflowType.Static,
              emails: [],
              edit: [reviewName._id, reviewRemarks._id],
            },
            {
              _id: '620115cf3bc125001349f921',
              step_name: 'Vendor',
              workflow_type: WorkflowType.Static,
              emails: ['vendor@example.com'],
              edit: [],
            },
            {
              _id: '620115cf3bc125001349f922',
              step_name: 'Officer',
              workflow_type: WorkflowType.Static,
              emails: ['officer@example.com'],
              edit: [reviewRemarks._id],
            },
          ],
        }),
      ],
    },
  },
}
