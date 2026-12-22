import { useEffect } from 'react'
import { Meta, StoryFn } from '@storybook/react-vite'
import { omit } from 'lodash'
import { screen, userEvent } from 'storybook/test'

import {
  BasicField,
  DropdownFieldBase,
  FormFieldDto,
  TablesDropdownDto,
  TablesDropdownProblem,
} from 'formsg-shared/types'

import {
  createFormBuilderMocks,
  MOCK_TABLES_DROPDOWNS,
  tablesDropdownHandlers,
  tablesPrefillHandlers,
} from '~/mocks/msw/handlers/admin-form'

import {
  EditFieldDrawerDecorator,
  StoryRouter,
  viewportModes,
} from '~utils/storybook'

import { useAdminForm } from '~features/admin-form/common/queries'
import {
  FieldBuilderState,
  stateDataSelector,
  useFieldBuilderStore,
} from '~features/admin-form/create/builder-and-design/useFieldBuilderStore'

import { EditDropdown } from './EditDropdown'

type DropdownDto = DropdownFieldBase & { _id: FormFieldDto['_id'] }

const FIELD: DropdownDto = {
  title: 'Preferred role',
  description: '',
  required: true,
  disabled: false,
  fieldType: BasicField.Dropdown,
  fieldOptions: ['Option 1', 'Option 2', 'Option 3'],
  _id: '5da04eafe397fc0013f63d05',
}

type OpenFieldProps = { isNew: boolean }

/** The drawer shows the field that the builder holds, once the form is loaded. */
const OpenField = ({ isNew }: OpenFieldProps) => {
  const { data: form } = useAdminForm()
  const stateData = useFieldBuilderStore(stateDataSelector)
  useEffect(() => {
    const { updateCreateState, updateEditState, setToInactive } =
      useFieldBuilderStore.getState()
    if (isNew) {
      updateCreateState(omit(FIELD, '_id'), 0)
    } else {
      updateEditState(FIELD)
    }
    return () => setToInactive()
  }, [isNew])
  if (!form || stateData.state === FieldBuilderState.Inactive) return <></>
  return <EditDropdown field={stateData.field as DropdownFieldBase} />
}

const parameters = (dropdown: TablesDropdownDto, isTablesOn = true) => ({
  msw: {
    handlers: {
      default: [
        ...tablesDropdownHandlers({ dropdown }),
        ...tablesPrefillHandlers(),
        ...createFormBuilderMocks(
          { form_fields: [FIELD], ...(isTablesOn && { isTablesOn }) },
          0,
        ),
      ],
    },
  },
})

export default {
  title: 'Features/AdminForm/EditFieldDrawer/EditDropdown/TablesOptions',
  component: OpenField,
  args: { isNew: false },
  decorators: [
    StoryRouter({
      initialEntries: ['/61540ece3d4a6e50ac0cc6ff'],
      path: '/:formId',
    }),
    EditFieldDrawerDecorator,
  ],
  parameters: parameters(MOCK_TABLES_DROPDOWNS.none),
} as Meta<OpenFieldProps>

const Template: StoryFn<OpenFieldProps> = (args) => <OpenField {...args} />

const withProblem = (
  problem: TablesDropdownProblem,
  source: Partial<TablesDropdownDto['source']> = {},
): TablesDropdownDto => ({
  ...MOCK_TABLES_DROPDOWNS.setUp,
  source: { ...MOCK_TABLES_DROPDOWNS.setUp.source, ...source, problem },
})

export const NotSetUp = Template.bind({})

export const SetUp = Template.bind({})
SetUp.parameters = parameters(MOCK_TABLES_DROPDOWNS.setUp)

export const SetUpMobile = Template.bind({})
SetUpMobile.parameters = {
  ...SetUp.parameters,
  argos: { modes: viewportModes('mobile') },
}

export const SetUpInAnotherDatabase = Template.bind({})
SetUpInAnotherDatabase.parameters = parameters(MOCK_TABLES_DROPDOWNS.hidden)

export const LogicUsesRemovedOption = Template.bind({})
LogicUsesRemovedOption.parameters = parameters({
  ...MOCK_TABLES_DROPDOWNS.setUp,
  source: {
    ...MOCK_TABLES_DROPDOWNS.setUp.source,
    missingInLogic: ['Traffic marshal'],
  },
})

export const NoAccessAnyMore = Template.bind({})
NoAccessAnyMore.parameters = parameters(withProblem('access'))

export const ColumnDeleted = Template.bind({})
ColumnDeleted.parameters = parameters(
  withProblem('column', {
    details: { table: MOCK_TABLES_DROPDOWNS.setUp.source.details.table },
  }),
)

export const UsedForRouting = Template.bind({})
UsedForRouting.parameters = parameters({
  ...MOCK_TABLES_DROPDOWNS.none,
  isUsedForRouting: true,
})

export const NewField = Template.bind({})
NewField.args = { isNew: true }

export const TurnedOff = Template.bind({})
TurnedOff.parameters = parameters(MOCK_TABLES_DROPDOWNS.none, false)

const choose = async (label: string | RegExp, option: string) => {
  await userEvent.type(
    await screen.findByRole('combobox', { name: label }),
    option,
  )
  await userEvent.keyboard('{Enter}')
}

export const ChooseColumn = Template.bind({})
ChooseColumn.play = async () => {
  await userEvent.click(
    await screen.findByRole('button', { name: 'Use options from Tables' }),
  )
  await choose('Table', 'People')
  await choose(/^Column/, 'Preferred')
}

export const ChooseColumnMobile = Template.bind({})
ChooseColumnMobile.parameters = {
  argos: { modes: viewportModes('mobile') },
}
ChooseColumnMobile.play = ChooseColumn.play

export const ChoosePersonalData = Template.bind({})
ChoosePersonalData.play = async () => {
  await userEvent.click(
    await screen.findByRole('button', { name: 'Use options from Tables' }),
  )
  await choose('Table', 'People')
  await choose(/^Column/, 'NRIC')
  await userEvent.click(
    screen.getByRole('checkbox', { name: /values become public/ }),
  )
  await userEvent.click(
    screen.getByRole('button', { name: 'Use these options' }),
  )
  await screen.findByText(/look like NRICs/)
}
