import { Meta, StoryFn } from '@storybook/react-vite'
import { http, HttpResponse } from 'msw'

import { FormResponseMode } from 'formsg-shared/types'

import {
  getAdminFormSettings,
  getAdminFormView,
  MOCK_TABLES_CONNECTIONS,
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

const formHandlers = (isTablesOn?: true) => [
  ...tablesPrefillHandlers(),
  getAdminFormSettings({
    overrides: { responseMode: FormResponseMode.Encrypt },
    delay: 0,
  }),
  getAdminFormView({
    overrides: { responseMode: FormResponseMode.Encrypt, isTablesOn },
    delay: 0,
  }),
]

const parameters = (
  options: Parameters<typeof tablesConnectionHandlers>[0],
) => ({
  msw: {
    handlers: {
      default: [...formHandlers(true), ...tablesConnectionHandlers(options)],
    },
  },
})

export default {
  title: 'Pages/AdminFormPage/Settings/Tables',
  component: SettingsWithForm,
  decorators: [
    StoryRouter({
      initialEntries: ['/61540ece3d4a6e50ac0cc6ff'],
      path: '/:formId',
    }),
  ],
} as Meta

const Template: StoryFn = () => <SettingsWithForm />

export const NotConnected = Template.bind({})
NotConnected.parameters = parameters({
  connection: MOCK_TABLES_CONNECTIONS.none,
})

export const Connected = Template.bind({})
Connected.parameters = {
  argos: { modes: viewportModes('tablet', 'mobile') },
  ...parameters({ connection: MOCK_TABLES_CONNECTIONS.connected }),
}

export const Disconnected = Template.bind({})
Disconnected.parameters = parameters({
  connection: MOCK_TABLES_CONNECTIONS.disconnected,
})

export const DisconnectedWithoutTables = Template.bind({})
DisconnectedWithoutTables.parameters = parameters({
  connection: { ...MOCK_TABLES_CONNECTIONS.disconnected, isTablesTold: false },
})

export const ConnectedWithPayments = Template.bind({})
ConnectedWithPayments.parameters = parameters({
  connection: {
    ...MOCK_TABLES_CONNECTIONS.connected,
    takesPayments: true,
    connectUrl: undefined,
  },
})

export const NotConnectedWithPayments = Template.bind({})
NotConnectedWithPayments.parameters = parameters({
  connection: { status: 'none', takesPayments: true },
})

export const Loading = Template.bind({})
Loading.parameters = parameters({
  connection: MOCK_TABLES_CONNECTIONS.none,
  delay: 'infinite',
})

export const LoadError = Template.bind({})
LoadError.parameters = {
  msw: {
    handlers: {
      default: [
        ...formHandlers(true),
        http.get('/api/v3/admin/forms/:formId/tables', () =>
          HttpResponse.json({ message: 'Try later' }, { status: 403 }),
        ),
      ],
    },
  },
}

export const TurnedOff = Template.bind({})
TurnedOff.parameters = { msw: { handlers: { default: formHandlers() } } }
