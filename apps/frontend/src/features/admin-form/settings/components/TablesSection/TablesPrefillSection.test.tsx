import { composeStories, composeStory } from '@storybook/react-vite'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { TablesConnectionDto, TablesOnSubmit } from 'formsg-shared/types'

import {
  MOCK_TABLES,
  MOCK_TABLES_CONNECTIONS,
  MOCK_TABLES_PREFILLS,
  MOCK_TABLES_QUESTIONS,
  tablesConnectionHandlers,
  tablesPrefillHandlers,
} from '~/mocks/msw/handlers/admin-form'

import * as stories from './TablesPrefillSection.stories'

const composed = composeStories(stories)
const PATH = '/api/v3/admin/forms/:formId/tables/prefill'
const { name, years, role } = MOCK_TABLES_QUESTIONS

/** A story with some requests answered in another way. */
const withRequests = (
  story: 'NotSetUp' | 'SetUp',
  ...first: ReturnType<typeof http.get>[]
) =>
  composeStory(
    {
      ...stories[story],
      parameters: {
        msw: {
          handlers: {
            default: [
              ...first,
              // Its own, as these remember what other tests saved.
              ...tablesPrefillHandlers({
                prefill:
                  MOCK_TABLES_PREFILLS[story === 'SetUp' ? 'setUp' : 'none'],
              }),
              ...stories[story].parameters?.msw.handlers.default,
            ],
          },
        },
      },
    },
    stories.default,
  )

/** The tables of a form whose responses go to the one with this ID, if any. */
const listTables = (connectedId?: string) =>
  http.get(`${PATH}/options`, () =>
    HttpResponse.json(
      MOCK_TABLES.map(({ getsResponses: _, ...table }) => ({
        ...table,
        ...(table.id === connectedId && { getsResponses: true }),
      })),
    ),
  )

const onSave = (respond: () => Response | undefined = () => undefined) => {
  const sent = vi.fn()
  const handler = http.post(PATH, async ({ request }) => {
    sent(await request.clone().json())
    return respond()
  })
  return { sent, handler }
}

const findSection = () =>
  screen.findByRole('region', { name: 'Fill in answers from Tables' })
const press = async (
  user: ReturnType<typeof userEvent.setup>,
  button: HTMLElement,
) => {
  button.focus()
  await user.keyboard('{Enter}')
}
const openSetUp = async (
  user: ReturnType<typeof userEvent.setup>,
  button = 'Set up',
) => {
  await press(user, await screen.findByRole('button', { name: button }))
  return screen.findByRole('dialog', { name: 'Fill in answers from Tables' })
}
/** Chooses by typing, as someone with a keyboard does. */
const choose = async (
  user: ReturnType<typeof userEvent.setup>,
  label: string | RegExp,
  option: string,
) => {
  await user.type(await screen.findByRole('combobox', { name: label }), option)
  await user.keyboard('{Enter}')
}
const read = (section: HTMLElement) =>
  within(section)
    .getAllByRole('definition')
    .map((element) => element.textContent)

describe('TablesPrefillSection', () => {
  it('starts with the table that gets the responses, which can be changed', async () => {
    const user = userEvent.setup()
    const { sent, handler } = onSave()
    const Case = withRequests('NotSetUp', handler)
    render(<Case />)

    const dialog = within(await openSetUp(user))
    expect(
      await dialog.findByText('Volunteers 2026: People'),
    ).toBeInTheDocument()
    expect(await dialog.findByText('NRIC')).toBeInTheDocument()
    expect(dialog.getByText(/shown to whoever logs in/)).toBeInTheDocument()
    expect(sent).not.toHaveBeenCalled()

    await choose(user, 'Table', 'Team')
    expect(await dialog.findByText('Volunteers 2026: Team')).toBeInTheDocument()
    // The list says which one it is.
    await choose(user, 'Table', "This form's responses go to")
    expect(
      await dialog.findByText('Volunteers 2026: People'),
    ).toBeInTheDocument()
  })

  it('starts with the saved table, even if another gets the responses', async () => {
    const user = userEvent.setup()
    const Case = withRequests('SetUp', listTables('team'))
    render(<Case />)

    const dialog = within(await openSetUp(user, 'Change'))
    expect(
      await dialog.findByText('Volunteers 2026: People'),
    ).toBeInTheDocument()
  })

  it('is set up by keyboard with what the names suggest', async () => {
    const user = userEvent.setup()
    const { sent, handler } = onSave()
    const Case = withRequests('NotSetUp', handler)
    render(<Case />)

    const dialog = within(await openSetUp(user))
    expect(
      await dialog.findByText(/shown to whoever logs in with that NRIC/),
    ).toBeInTheDocument()
    // An email question cannot be filled in.
    expect(dialog.queryByRole('combobox', { name: 'Email' })).toBeNull()
    await choose(user, 'Years of experience', 'Years')
    await press(user, dialog.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(sent.mock.calls).toEqual([
      [
        {
          tableId: 'people',
          matchColumnId: 'nric',
          fields: [
            { questionId: name, columnId: 'name' },
            { questionId: years, columnId: 'years' },
            { questionId: role, columnId: 'role' },
          ],
          onSubmit: 'add',
        },
      ],
    ])
    expect(read(await findSection())).toEqual([
      'Volunteers 2026: People',
      'NRIC',
      'Full name, from "Full name"',
      'Years of experience, from "Years"',
      'Preferred role?, from "Preferred role"',
      'Add a new row',
      'mei@example.gov.sg',
      '2 Jan 2026, 11:04 AM',
    ])
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Change' })).toHaveFocus(),
    )
    expect(
      await screen.findByText(
        'Saved. The form now fills in answers from Tables.',
      ),
    ).toBeInTheDocument()
  })

  it('is changed from what is saved, without new suggestions', async () => {
    const user = userEvent.setup()
    const { sent, handler } = onSave()
    const Case = withRequests('SetUp', handler)
    render(<Case />)

    const dialog = within(await openSetUp(user, 'Change'))
    await dialog.findByRole('combobox', { name: 'Years of experience' })
    const [, clearYears] = dialog.getAllByRole('button', {
      name: /Clear selection/,
    })
    await user.click(clearYears)
    await user.click(dialog.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(sent).toHaveBeenCalled())
    expect(sent.mock.calls[0][0].fields).toEqual([
      { questionId: name, columnId: 'name' },
    ])
  })

  it('can update rows, chosen by keyboard', async () => {
    const user = userEvent.setup()
    const { sent, handler } = onSave()
    const Case = withRequests('NotSetUp', handler)
    render(<Case />)

    const dialog = within(await openSetUp(user))
    const add = await dialog.findByRole('radio', { name: /^Add a new row/ })
    const update = dialog.getByRole('radio', { name: /^Update their row/ })
    expect(add).toBeChecked()
    expect(update).toHaveAccessibleDescription(
      /replace the values in their row.*If no row has their NRIC, or more than one does, a new row is added/,
    )
    add.focus()
    await user.keyboard('{ArrowDown}')
    expect(update).toBeChecked()
    await press(user, dialog.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(sent).toHaveBeenCalled())
    expect(sent.mock.calls[0][0].onSubmit).toBe('update')
    expect(
      await within(await findSection()).findByText('Update their row'),
    ).toBeInTheDocument()

    // It stays chosen, until another table is.
    const change = within(await openSetUp(user, 'Change'))
    expect(
      await change.findByRole('radio', { name: /^Update their row/ }),
    ).toBeChecked()
    await choose(user, 'Table', 'Team')
    expect(
      await change.findByText(/send this form's responses to this table first/),
    ).toBeInTheDocument()
    expect(change.queryByRole('radio')).toBeNull()
  })

  it.each<[keyof typeof composed, string, string?]>([
    [
      'TakesPayments',
      'This form takes payments, so its responses are not sent to Tables and cannot update rows.',
    ],
    [
      'OlderSingpassLogin',
      'Every response adds a new row, because this form uses an older type of Singpass login. To update rows, choose Singpass again in the Singpass settings.',
      'Singpass settings',
    ],
    [
      // Singpass looks chosen there, so choosing it again does nothing.
      'OlderSingpassLoginInSteps',
      'Every response adds a new row, because this form uses an older type of Singpass login. To update rows, choose No login required in the Login settings. Then open those settings again and choose Singpass.',
      'Login settings',
    ],
  ])('says why no table can be updated: %s', async (story, reason, link) => {
    const user = userEvent.setup()
    const Case = composed[story]
    render(<Case />)

    const expectReason = (part: HTMLElement) => {
      expect(part).toHaveTextContent(reason)
      expect(part.textContent?.match(/payments|older type/g)).toHaveLength(1)
      const links = within(part).queryAllByRole('link')
      expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual(
        link
          ? [[link, '/admin/form/61540ece3d4a6e50ac0cc6ff/settings/singpass']]
          : [],
      )
    }
    const section = await findSection()
    await within(section).findByRole('button', { name: 'Change' })
    expectReason(section)
    const dialog = await openSetUp(user, 'Change')
    await within(dialog).findByRole('combobox', { name: /^Column with NRICs/ })
    expectReason(dialog)
    expect(within(dialog).queryByRole('radio')).toBeNull()
  })

  it('links to where Singpass login is turned on', async () => {
    render(<composed.WithoutSingpass />)
    expect(
      await screen.findByRole('link', { name: 'Singpass settings' }),
    ).toHaveAttribute(
      'href',
      '/admin/form/61540ece3d4a6e50ac0cc6ff/settings/singpass',
    )
  })

  it('asks for a table if none gets the responses, and goes there', async () => {
    const user = userEvent.setup()
    const { sent, handler } = onSave()
    const Case = withRequests('NotSetUp', handler, listTables())
    render(<Case />)

    const dialog = within(await openSetUp(user))
    await user.click(await dialog.findByRole('button', { name: 'Save' }))
    expect(await dialog.findByText('Please choose a table')).toBeVisible()
    expect(dialog.getByRole('combobox', { name: 'Table' })).toHaveFocus()

    await choose(user, 'Table', 'Shifts')
    expect(await dialog.findByRole('alert')).toHaveTextContent(
      'This table has no text columns.',
    )
    expect(sent).not.toHaveBeenCalled()
  })

  it.each([
    [404, /can't edit this form or this table any more/],
    [409, /has changed. Check your choices and save again/],
    [503, /Couldn't save. Please try again/],
  ])('keeps the choices when saving gives %i', async (status, message) => {
    const user = userEvent.setup()
    const { handler } = onSave(() => HttpResponse.json({}, { status }))
    const Case = withRequests('SetUp', handler)
    render(<Case />)

    const dialog = within(await openSetUp(user, 'Change'))
    await dialog.findByRole('combobox', { name: 'Years of experience' })
    await user.click(dialog.getByRole('button', { name: 'Save' }))

    expect(await dialog.findByRole('alert')).toHaveTextContent(message)
    expect(
      dialog.getByRole('combobox', { name: 'Years of experience' }),
    ).toBeInTheDocument()
  })

  it('is removed after asking', async () => {
    const user = userEvent.setup()
    const sent = vi.fn()
    const Case = withRequests(
      'SetUp',
      http.post(`${PATH}/remove`, async ({ request }) => {
        sent(await request.clone().json())
      }),
    )
    render(<Case />)

    await press(user, await screen.findByRole('button', { name: 'Remove' }))
    const dialog = await screen.findByRole('dialog', {
      name: 'Stop filling in answers from Tables?',
    })
    expect(sent).not.toHaveBeenCalled()
    await press(user, within(dialog).getByRole('button', { name: 'Remove' }))

    expect(
      await screen.findByRole('button', { name: 'Set up' }),
    ).toBeInTheDocument()
    expect(sent.mock.calls).toEqual([
      [{ prefillId: MOCK_TABLES_PREFILLS.setUp.prefill.prefillId }],
    ])
    const section = await findSection()
    await waitFor(() => expect(section).toHaveFocus())
  })

  describe('what it says before it is removed', () => {
    const ALWAYS =
      'Respondents will answer every question themselves. Your table and the responses you already have stay as they are.'
    const ADDS_ROWS = ' New responses will add new rows.'
    const { setUp } = MOCK_TABLES_PREFILLS
    const { connected, disconnected, none } = MOCK_TABLES_CONNECTIONS
    const withConnection = (
      onSubmit: TablesOnSubmit,
      ...connection: ReturnType<typeof http.get>[]
    ) =>
      withRequests(
        'SetUp',
        ...tablesPrefillHandlers({
          prefill: { ...setUp, prefill: { ...setUp.prefill, onSubmit } },
        }),
        ...connection,
      )
    const readDialog = async (user: ReturnType<typeof userEvent.setup>) => {
      await press(user, await screen.findByRole('button', { name: 'Remove' }))
      const dialog = await screen.findByRole('dialog', {
        name: 'Stop filling in answers from Tables?',
      })
      return within(dialog).getByText(/^Respondents will/).textContent
    }

    it.each<[string, TablesOnSubmit, TablesConnectionDto, string]>([
      ['rows are updated', 'update', connected, ADDS_ROWS],
      ['rows are only added', 'add', connected, ''],
      ['the form is not connected', 'update', none, ''],
      ['the form was disconnected', 'update', disconnected, ''],
      [
        'the form takes payments',
        'update',
        { ...connected, takesPayments: true },
        '',
      ],
    ])('when %s', async (_, onSubmit, connection, more) => {
      const user = userEvent.setup()
      const Case = withConnection(
        onSubmit,
        ...tablesConnectionHandlers({ connection }),
      )
      render(<Case />)
      await within(
        await screen.findByRole('region', { name: 'Tables' }),
      ).findByRole(connection.status === 'connected' ? 'button' : 'link')

      expect(await readDialog(user)).toBe(ALWAYS + more)
    })

    it('when it is not known yet whether the form is connected', async () => {
      const user = userEvent.setup()
      const Case = withConnection(
        'update',
        ...tablesConnectionHandlers({
          connection: connected,
          delay: 'infinite',
        }),
      )
      render(<Case />)

      expect(await readDialog(user)).toBe(ALWAYS)
    })

    it('when it could not be read again whether the form is connected', async () => {
      const user = userEvent.setup()
      let isDown = false
      const Case = withConnection(
        'update',
        http.get('/api/v3/admin/forms/:formId/tables', () =>
          isDown
            ? HttpResponse.json({}, { status: 404 })
            : HttpResponse.json(connected),
        ),
      )
      render(<Case />)
      await screen.findByRole('button', { name: 'Disconnect' })
      isDown = true
      document.dispatchEvent(new Event('visibilitychange', { bubbles: true }))
      await waitFor(() =>
        expect(screen.queryByRole('button', { name: 'Disconnect' })).toBeNull(),
      )

      expect(await readDialog(user)).toBe(ALWAYS)
    })
  })

  it.each<[keyof typeof composed, RegExp, string[]]>([
    [
      'SetterLostAccess',
      /mei@example.gov.sg cannot edit both/,
      ['Change', 'Remove'],
    ],
    ['MatchColumnGone', /Choose the column again/, ['Change', 'Remove']],
    ['TablesDown', /Tables could not be reached/, ['Set up', 'Remove']],
    ['InAnotherDatabase', /can't see which table/, ['Set up', 'Remove']],
    [
      'SetUpWithoutSingpass',
      /do not log in to this form with Singpass/,
      ['Remove'],
    ],
    [
      'CannotUpdateRows',
      /^Responses no longer update rows/,
      ['Change', 'Remove'],
    ],
    [
      'AddsRowsUntilFixed',
      /Choose the column again\. Until this is fixed, each response adds a new row/,
      ['Change', 'Remove'],
    ],
    ['WithoutSingpass', /turn on Singpass login/, []],
    ['WithoutTables', /don't have access to Tables/, []],
    ['LoadError', /Couldn't load how answers are filled in/, ['Try again']],
  ])('explains itself: %s', async (story, message, buttons) => {
    const Case = composed[story]
    render(<Case />)

    const section = within(await findSection())
    expect(await section.findByText(message)).toBeInTheDocument()
    expect(
      section.queryAllByRole('button').map(({ textContent }) => textContent),
    ).toEqual(buttons)
  })

  it.each<[keyof typeof composed, RegExp]>([
    ['NoTables', /don't have a table that you can edit/],
    ['NoQuestions', /no questions that can be filled in/],
  ])('cannot be saved: %s', async (story, message) => {
    const user = userEvent.setup()
    const Case = composed[story]
    render(<Case />)

    const dialog = within(await openSetUp(user))
    expect(await dialog.findByText(message)).toBeInTheDocument()
    expect(dialog.queryByRole('button', { name: 'Save' })).toBeNull()
  })

  it('shows nothing once Tables is turned off', async () => {
    const asked = vi.fn()
    const Case = withRequests(
      'SetUp',
      http.get(PATH, () => {
        asked()
        return HttpResponse.json({}, { status: 404 })
      }),
    )
    render(<Case />)

    await waitFor(() => expect(asked).toHaveBeenCalled())
    await waitFor(() =>
      expect(screen.queryByText('Fill in answers from Tables')).toBeNull(),
    )
  })
})
