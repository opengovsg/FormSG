import { composeStories, composeStory } from '@storybook/react-vite'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { TablesPrefillDto } from 'formsg-shared/types'

import {
  MOCK_TABLES_CONNECT_URL,
  MOCK_TABLES_CONNECTIONS,
  MOCK_TABLES_PREFILLS,
  tablesConnectionHandlers,
  tablesPrefillHandlers,
} from '~/mocks/msw/handlers/admin-form'

import * as stories from './TablesSection.stories'

const {
  Connected,
  ConnectedWithPayments,
  Disconnected,
  DisconnectedWithoutTables,
  LoadError,
  NotConnected,
  NotConnectedWithPayments,
} = composeStories(stories)

const PATH = '/api/v3/admin/forms/:formId/tables'

/** The connected form, with some requests answered in another way. */
const connectedWith = (...first: ReturnType<typeof http.get>[]) => {
  const handlers = stories.Connected.parameters?.msw.handlers.default
  return composeStory(
    {
      ...stories.Connected,
      parameters: {
        msw: { handlers: { default: [...first, ...handlers] } },
      },
    },
    stories.default,
  )
}

const findSection = () => screen.findByRole('region', { name: 'Tables' })
const openDialog = async (user: ReturnType<typeof userEvent.setup>) => {
  const button = await screen.findByRole('button', { name: 'Disconnect' })
  button.focus()
  await user.keyboard('{Enter}')
  return screen.findByRole('dialog', {
    name: 'Disconnect from "Volunteers 2026"?',
  })
}

const WHAT_IT_DOES =
  'New responses are sent to this database, and are still saved in FormSG.'

describe('TablesSection', () => {
  it('offers to connect, with the form chosen', async () => {
    render(<NotConnected />)

    const link = await screen.findByRole('link', {
      name: 'Connect to Tables (opens in a new tab)',
    })
    expect(link).toHaveAttribute('href', MOCK_TABLES_CONNECT_URL)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(
      screen.getByRole('heading', { name: 'Integrations' }),
    ).toBeInTheDocument()
  })

  it('shows the database, who connected it and when', async () => {
    render(<Connected />)

    await screen.findByText('Volunteers 2026')
    const read = (role: string) =>
      within(screen.getByRole('region', { name: 'Tables' }))
        .getAllByRole(role)
        .map((element) => element.textContent)
    expect(read('term')).toEqual(['Database', 'Connected by', 'Connected on'])
    expect(read('definition')).toEqual([
      'Volunteers 2026',
      'mei@example.gov.sg',
      '2 Jan 2026, 11:04 AM',
    ])
    expect(screen.queryByRole('link', { name: /^Connect to/ })).toBeNull()
  })

  it('says what the connection does while the form is connected', async () => {
    const { unmount } = render(<Connected />)
    expect(
      await within(await findSection()).findByText(WHAT_IT_DOES),
    ).toBeInTheDocument()
    unmount()

    render(<Disconnected />)
    await screen.findByText(/was disconnected from the database/)
    expect(screen.queryByText(WHAT_IT_DOES)).toBeNull()
  })

  it('disconnects by keyboard after asking, and says so', async () => {
    const user = userEvent.setup()
    const sent = vi.fn()
    const Case = connectedWith(
      http.post(`${PATH}/disconnect`, async ({ request }) => {
        sent(await request.json())
        return HttpResponse.json(MOCK_TABLES_CONNECTIONS.disconnected)
      }),
    )
    render(<Case />)

    const dialog = await openDialog(user)
    await waitFor(() => expect(dialog).toHaveFocus())
    expect(sent).not.toHaveBeenCalled()
    within(dialog).getByRole('button', { name: 'Disconnect' }).focus()
    await user.keyboard('{Enter}')

    expect(
      await screen.findByText(
        /was disconnected from the database "Volunteers 2026"/,
      ),
    ).toBeInTheDocument()
    expect(sent.mock.calls).toEqual([
      [{ connectionId: MOCK_TABLES_CONNECTIONS.connected.connectionId }],
    ])
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    const section = await findSection()
    await waitFor(() => expect(section).toHaveFocus())
    // In the region that screen readers announce.
    const announced = within(
      screen.getByRole('region', { name: 'Notifications-top' }),
    )
    expect(
      await announced.findByText('The form has been disconnected from Tables.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /^Connect to/ }),
    ).toBeInTheDocument()
  })

  it('changes nothing when the person cancels', async () => {
    const user = userEvent.setup()
    const sent = vi.fn()
    const Case = connectedWith(
      http.post(`${PATH}/disconnect`, () => {
        sent()
        return HttpResponse.json({})
      }),
    )
    render(<Case />)

    await openDialog(user)
    await user.keyboard('{Escape}')

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Disconnect' })).toHaveFocus(),
    )
    expect(sent).not.toHaveBeenCalled()
  })

  describe('what it says before disconnecting', () => {
    const ALWAYS =
      'New responses will no longer appear in Tables. Rows that are already there will stay, and all responses are still in FormSG.'
    const { setUp } = MOCK_TABLES_PREFILLS
    const filledIn = (
      prefill: Partial<TablesPrefillDto['prefill']> = {},
      form: Partial<TablesPrefillDto> = {},
    ): TablesPrefillDto => ({
      ...setUp,
      ...form,
      prefill: { ...setUp.prefill, ...prefill },
    })

    it.each<[string, TablesPrefillDto, string]>([
      [
        'answers are filled in',
        filledIn(),
        ' The form will still fill in answers from Tables.',
      ],
      [
        'answers are filled in and rows are updated',
        filledIn({ onSubmit: 'update' }),
        ' The form will still fill in answers from Tables, but responses will no longer update rows.',
      ],
      [
        'rows are not updated any more',
        filledIn({ onSubmit: 'update', hasUpdateProblem: true }),
        ' The form will still fill in answers from Tables.',
      ],
      [
        'the form cannot update rows',
        filledIn({ onSubmit: 'update' }, { canUpdateRows: false }),
        ' The form will still fill in answers from Tables.',
      ],
      [
        'answers are not filled in any more',
        filledIn({ onSubmit: 'update', problem: 'access' }),
        '',
      ],
      [
        'respondents do not log in with Singpass',
        filledIn({}, { usesSingpass: false }),
        '',
      ],
      ['nothing is filled in', MOCK_TABLES_PREFILLS.none, ''],
    ])('when %s', async (_, prefill, more) => {
      const user = userEvent.setup()
      const Case = connectedWith(...tablesPrefillHandlers({ prefill }))
      render(<Case />)
      await screen.findByRole('button', {
        name: prefill.prefill ? 'Remove' : 'Set up',
      })

      const dialog = await openDialog(user)

      expect(within(dialog).getByText(/^New responses/).textContent).toBe(
        ALWAYS + more,
      )
    })

    it('when it is not known yet whether answers are filled in', async () => {
      const user = userEvent.setup()
      const Case = connectedWith(
        ...tablesPrefillHandlers({ prefill: filledIn(), delay: 'infinite' }),
      )
      render(<Case />)

      const dialog = await openDialog(user)

      expect(within(dialog).getByText(ALWAYS)).toBeInTheDocument()
    })

    it('when it could not be read again whether answers are filled in', async () => {
      const user = userEvent.setup()
      let isDown = false
      const Case = connectedWith(
        http.get(`${PATH}/prefill`, () =>
          isDown
            ? HttpResponse.json({}, { status: 404 })
            : HttpResponse.json(filledIn()),
        ),
      )
      render(<Case />)
      await screen.findByRole('button', { name: 'Remove' })
      isDown = true
      document.dispatchEvent(new Event('visibilitychange', { bubbles: true }))
      await waitFor(() =>
        expect(screen.queryByRole('button', { name: 'Remove' })).toBeNull(),
      )

      const dialog = await openDialog(user)

      expect(within(dialog).getByText(ALWAYS)).toBeInTheDocument()
    })
  })

  it('keeps the question open when disconnecting fails', async () => {
    const user = userEvent.setup()
    const Case = connectedWith(
      http.post(`${PATH}/disconnect`, () =>
        HttpResponse.json({ message: 'Down' }, { status: 500 }),
      ),
    )
    render(<Case />)

    const dialog = await openDialog(user)
    await user.click(within(dialog).getByRole('button', { name: 'Disconnect' }))

    expect(
      await screen.findByText(
        "Couldn't disconnect the form. Please try again.",
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('shows a form that is disconnected, and offers to connect it', async () => {
    render(<Disconnected />)

    expect(
      await screen.findByText(/"Volunteers 2026" on 3 Feb 2026, 12:05 PM/),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /^Connect to/ }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/could not be reached/)).toBeNull()
  })

  it('says when Tables does not know of the disconnection yet', async () => {
    render(<DisconnectedWithoutTables />)

    expect(
      await screen.findByText(/may still show this form as connected/),
    ).toBeInTheDocument()
  })

  it('shows when the form was connected in the meantime', async () => {
    const user = userEvent.setup()
    const newer = {
      ...MOCK_TABLES_CONNECTIONS.connected,
      connectionId: 'newer',
      databaseName: 'Another database',
    }
    const Case = connectedWith(
      ...tablesConnectionHandlers({
        connection: MOCK_TABLES_CONNECTIONS.connected,
        afterDisconnecting: newer,
      }),
    )
    render(<Case />)

    const dialog = await openDialog(user)
    await user.click(within(dialog).getByRole('button', { name: 'Disconnect' }))

    expect(await screen.findByText('Another database')).toBeInTheDocument()
    expect(
      await screen.findByText(/was connected again in the meantime/),
    ).toBeInTheDocument()
  })

  it('explains what payments mean for a form', async () => {
    const { unmount } = render(<ConnectedWithPayments />)
    expect(
      await screen.findByText(/its responses are not sent to Tables/),
    ).toBeInTheDocument()
    expect(screen.queryByText(WHAT_IT_DOES)).toBeNull()
    unmount()

    render(<NotConnectedWithPayments />)
    expect(
      await screen.findByText(/that take payments cannot be connected/),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /^Connect to/ })).toBeNull()
  })

  it('announces that the connection did not load, and tries again', async () => {
    render(<LoadError />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "Couldn't load the connection to Tables",
    )
    expect(screen.getByRole('button', { name: 'Try again' })).toBeEnabled()
  })

  it('shows nothing and asks nothing while Tables is off', async () => {
    const asked = vi.fn()
    const handlers = stories.TurnedOff.parameters?.msw.handlers.default
    const Case = composeStory(
      {
        ...stories.TurnedOff,
        parameters: {
          msw: {
            handlers: {
              default: [
                http.all(`${PATH}*`, () => {
                  asked()
                  return HttpResponse.json(MOCK_TABLES_CONNECTIONS.connected)
                }),
                ...handlers,
              ],
            },
          },
        },
      },
      stories.default,
    )
    render(<Case />)

    await screen.findByRole('textbox')
    // Long enough for the form to be loaded too.
    await new Promise((resolve) => setTimeout(resolve, 200))
    expect(screen.queryByText(/Tables/)).toBeNull()
    expect(
      screen.getByRole('heading', { name: 'Webhooks' }),
    ).toBeInTheDocument()
    expect(asked).not.toHaveBeenCalled()
  })
})
