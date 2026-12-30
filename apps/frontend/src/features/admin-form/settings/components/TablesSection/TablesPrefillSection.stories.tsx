import { GrowthBook, GrowthBookProvider } from '@growthbook/growthbook-react'
import { Meta, StoryFn } from '@storybook/react-vite'
import { http, HttpResponse } from 'msw'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'

import { featureFlags } from 'formsg-shared/constants'
import {
  AdminFormDto,
  BasicField,
  FormAuthType,
  FormFieldDto,
  FormResponseMode,
  FormSettings,
  TablesPrefillDto,
} from 'formsg-shared/types'

import {
  getAdminFormSettings,
  getAdminFormView,
  MOCK_TABLES_CONNECTIONS,
  MOCK_TABLES_PREFILLS,
  MOCK_TABLES_QUESTIONS,
  tablesConnectionHandlers,
  tablesPrefillHandlers,
} from '~/mocks/msw/handlers/admin-form'

import { StoryRouter, viewportModes } from '~utils/storybook'

import { useAdminForm } from '~features/admin-form/common/queries'

import { SettingsWebhooksPage } from '../../SettingsWebhooksPage'

/** The form is loaded by the page around the settings. */
const SettingsWithForm = () => {
  useAdminForm()
  return <SettingsWebhooksPage />
}

const FIELD = { description: '', required: true, disabled: false }
const FORM_FIELDS = [
  {
    ...FIELD,
    _id: MOCK_TABLES_QUESTIONS.name,
    title: 'Full name',
    fieldType: BasicField.ShortText,
  },
  {
    ...FIELD,
    _id: MOCK_TABLES_QUESTIONS.years,
    title: 'Years of experience',
    fieldType: BasicField.Number,
  },
  {
    ...FIELD,
    _id: MOCK_TABLES_QUESTIONS.role,
    title: 'Preferred role?',
    fieldType: BasicField.Dropdown,
    fieldOptions: ['Usher', 'First aid'],
  },
  {
    ...FIELD,
    _id: '5da04eafe397fc0013f63d04',
    title: 'Email',
    fieldType: BasicField.Email,
  },
] as FormFieldDto[]

const FORM: Partial<AdminFormDto> = {
  form_fields: FORM_FIELDS,
  authType: FormAuthType.SP,
  responseMode: FormResponseMode.Encrypt,
}

const formHandlers = (form: Partial<AdminFormDto> = {}) => [
  getAdminFormSettings({
    overrides: { ...FORM, ...form } as Partial<FormSettings>,
    delay: 0,
  }),
  getAdminFormView({
    overrides: { ...FORM, ...form, isTablesOn: true } as Partial<AdminFormDto>,
    delay: 0,
  }),
  ...tablesConnectionHandlers({ connection: MOCK_TABLES_CONNECTIONS.none }),
]

const parameters = (
  options?: Parameters<typeof tablesPrefillHandlers>[0],
  form?: Partial<AdminFormDto>,
) => ({
  msw: {
    handlers: {
      default: [...formHandlers(form), ...tablesPrefillHandlers(options)],
    },
  },
})

export default {
  title: 'Pages/AdminFormPage/Settings/TablesPrefill',
  component: SettingsWithForm,
  decorators: [
    StoryRouter({
      initialEntries: ['/61540ece3d4a6e50ac0cc6ff'],
      path: '/:formId',
    }),
  ],
} as Meta

const stepLoginOn = new GrowthBook({
  features: {
    [featureFlags.mrfStepLogin]: { defaultValue: true },
    [featureFlags.isNricFieldEnabled]: { defaultValue: true },
  },
})

const Template: StoryFn = () => <SettingsWithForm />

export const NotSetUp = Template.bind({})
NotSetUp.parameters = parameters()

export const SettingUp = Template.bind({})
SettingUp.parameters = {
  argos: { modes: viewportModes('tablet', 'mobile') },
  ...parameters(),
}
SettingUp.play = async () => {
  await userEvent.click(await screen.findByRole('button', { name: 'Set up' }))
  await screen.findByRole('combobox', { name: /^Column with NRICs/ })
}

export const ChoosingTheTable = Template.bind({})
ChoosingTheTable.parameters = parameters()
ChoosingTheTable.play = async (context) => {
  await SettingUp.play?.(context)
  await userEvent.click(screen.getByRole('combobox', { name: 'Table' }))
  await screen.findByRole('option', { name: /responses go to this table/ })
}

export const SetUpAndRemoved = Template.bind({})
SetUpAndRemoved.parameters = parameters()
SetUpAndRemoved.play = async (context) => {
  await SettingUp.play?.(context)
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Change' })).toHaveFocus(),
  )
  // The handlers remember this, and the story can run again.
  await userEvent.click(screen.getByRole('button', { name: 'Remove' }))
  const dialog = within(await screen.findByRole('dialog'))
  await userEvent.click(dialog.getByRole('button', { name: 'Remove' }))
  await waitFor(() =>
    expect(
      screen.getByRole('region', { name: 'Fill in answers from Tables' }),
    ).toHaveFocus(),
  )
}

export const SetUp = Template.bind({})
SetUp.parameters = {
  argos: { modes: viewportModes('tablet', 'mobile') },
  ...parameters({ prefill: MOCK_TABLES_PREFILLS.setUp }),
}

/** What a form that was set up says about updating rows. */
const updating = (
  more: Partial<NonNullable<TablesPrefillDto['prefill']>> = {},
): TablesPrefillDto => ({
  ...MOCK_TABLES_PREFILLS.setUp,
  prefill: {
    ...MOCK_TABLES_PREFILLS.setUp.prefill,
    onSubmit: 'update',
    ...more,
  },
})

export const UpdatesRows = Template.bind({})
UpdatesRows.parameters = parameters({ prefill: updating() })

export const ChoosingToUpdateRows = Template.bind({})
ChoosingToUpdateRows.parameters = SettingUp.parameters
ChoosingToUpdateRows.play = async (context) => {
  await SettingUp.play?.(context)
  const update = await screen.findByRole('radio', { name: /^Update their row/ })
  await userEvent.click(update)
  await waitFor(() => expect(update).toBeChecked())
  update.closest('label')?.scrollIntoView({ block: 'end' })
}

export const CannotUpdateRows = Template.bind({})
CannotUpdateRows.parameters = parameters({
  prefill: updating({ hasUpdateProblem: true }),
})

const ONLY_ADDS_ROWS = { prefill: { ...updating(), canUpdateRows: false } }

export const TakesPayments = Template.bind({})
TakesPayments.parameters = parameters(ONLY_ADDS_ROWS, {
  payments_field: { enabled: true },
} as Partial<AdminFormDto>)

/** A copy of an old form has several respondents, and the login it had. */
export const OlderSingpassLogin = Template.bind({})
OlderSingpassLogin.parameters = parameters(ONLY_ADDS_ROWS, {
  responseMode: FormResponseMode.Multirespondent,
  workflow: [],
})

export const OlderSingpassLoginInSteps = Template.bind({})
OlderSingpassLoginInSteps.parameters = OlderSingpassLogin.parameters
OlderSingpassLoginInSteps.decorators = [
  (Story: StoryFn) => (
    <GrowthBookProvider growthbook={stepLoginOn}>
      <Story />
    </GrowthBookProvider>
  ),
]

export const AddsRowsUntilFixed = Template.bind({})
AddsRowsUntilFixed.parameters = parameters({
  prefill: updating({ problem: 'matchColumn' }),
})

const withProblem = (
  problem: NonNullable<TablesPrefillDto['prefill']>['problem'],
) => ({
  ...MOCK_TABLES_PREFILLS.setUp,
  prefill: { ...MOCK_TABLES_PREFILLS.setUp.prefill, problem },
})

export const SetterLostAccess = Template.bind({})
SetterLostAccess.parameters = parameters({ prefill: withProblem('access') })

export const MatchColumnGone = Template.bind({})
MatchColumnGone.parameters = parameters({
  prefill: withProblem('matchColumn'),
})

export const TablesDown = Template.bind({})
TablesDown.parameters = parameters({
  prefill: {
    ...MOCK_TABLES_PREFILLS.hidden,
    prefill: { ...MOCK_TABLES_PREFILLS.hidden.prefill, problem: 'unknown' },
  },
})

export const InAnotherDatabase = Template.bind({})
InAnotherDatabase.parameters = parameters({
  prefill: MOCK_TABLES_PREFILLS.hidden,
})

export const SetUpWithoutSingpass = Template.bind({})
SetUpWithoutSingpass.parameters = parameters({
  prefill: { ...MOCK_TABLES_PREFILLS.setUp, usesSingpass: false },
})

export const WithoutSingpass = Template.bind({})
WithoutSingpass.parameters = parameters({
  prefill: { usesSingpass: false, canSetUp: true, canUpdateRows: true },
})

export const WithoutTables = Template.bind({})
WithoutTables.parameters = parameters({
  prefill: { usesSingpass: true, canSetUp: false, canUpdateRows: true },
})

export const NoTables = Template.bind({})
NoTables.parameters = parameters({ tables: [] })

export const NoQuestions = Template.bind({})
NoQuestions.parameters = parameters({}, { form_fields: FORM_FIELDS.slice(3) })

export const Loading = Template.bind({})
Loading.parameters = parameters({ delay: 'infinite' })

export const LoadError = Template.bind({})
LoadError.parameters = {
  msw: {
    handlers: {
      default: [
        ...formHandlers(),
        http.get('/api/v3/admin/forms/:formId/tables/prefill', () =>
          HttpResponse.json({ message: 'Try later' }, { status: 403 }),
        ),
      ],
    },
  },
}
