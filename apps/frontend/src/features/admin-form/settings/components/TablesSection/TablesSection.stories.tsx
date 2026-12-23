import { Meta, StoryFn } from '@storybook/react-vite'
import { http, HttpResponse } from 'msw'
import { expect, screen, userEvent, waitFor } from 'storybook/test'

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
  parameters: { a11y: { test: 'error' } },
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

const tabTo = async (element: HTMLElement) => {
  for (let presses = 0; presses < 40; presses++) {
    if (element === document.activeElement) break
    await userEvent.tab()
  }
  await expect(element).toHaveFocus()
  // Someone who uses a keyboard has to see where they are.
  const { boxShadow, outlineStyle } = getComputedStyle(element)
  await expect(boxShadow !== 'none' || outlineStyle !== 'none').toBe(true)
}

const askToDisconnect = async () => {
  await tabTo(await screen.findByRole('button', { name: 'Disconnect' }))
  await userEvent.keyboard('{Enter}')
  return screen.findByRole('dialog', { name: /Volunteers 2026/ })
}

export const AskedToDisconnect = Template.bind({})
AskedToDisconnect.parameters = parameters({
  connection: MOCK_TABLES_CONNECTIONS.connected,
})
AskedToDisconnect.play = async () => {
  const dialog = await askToDisconnect()
  // Focus stays in the dialog, however often someone presses Tab.
  for (let presses = 0; presses < 6; presses++) {
    await userEvent.tab()
    await expect(dialog).toContainElement(document.activeElement as HTMLElement)
  }
}

export const CancelledByKeyboard = Template.bind({})
CancelledByKeyboard.parameters = parameters({
  connection: MOCK_TABLES_CONNECTIONS.connected,
})
CancelledByKeyboard.play = async () => {
  await askToDisconnect()
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Disconnect' })).toHaveFocus(),
  )
}

export const DisconnectedByKeyboard = Template.bind({})
// The screenshots play the story again, which needs a form that is connected.
let isConnected = true
DisconnectedByKeyboard.beforeEach = () => {
  isConnected = true
}
DisconnectedByKeyboard.parameters = {
  msw: {
    handlers: {
      default: [
        ...formHandlers(true),
        http.get('/api/v3/admin/forms/:formId/tables', () =>
          HttpResponse.json(
            isConnected
              ? MOCK_TABLES_CONNECTIONS.connected
              : MOCK_TABLES_CONNECTIONS.disconnected,
          ),
        ),
        http.post('/api/v3/admin/forms/:formId/tables/disconnect', () => {
          isConnected = false
          return HttpResponse.json(MOCK_TABLES_CONNECTIONS.disconnected)
        }),
      ],
    },
  },
}
DisconnectedByKeyboard.play = async () => {
  await askToDisconnect()
  await tabTo(screen.getByRole('button', { name: 'Disconnect' }))
  await userEvent.keyboard('{Enter}')
  await screen.findByText(/was disconnected from the database/)
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  await tabTo(screen.getByRole('link', { name: /^Connect to/ }))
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
