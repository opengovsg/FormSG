import { composeStories, composeStory } from '@storybook/react-vite'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import {
  MOCK_TABLES_DROPDOWNS,
  tablesDropdownHandlers,
} from '~/mocks/msw/handlers/admin-form'

import * as stories from './TablesOptions.stories'

const composed = composeStories(stories)
const PATH = '/api/v3/admin/forms/:formId/tables/dropdowns/:fieldId'
const FROM_TABLES = 'First aid\nRegistration desk\nUsher'
const ONLY_IN_TABLES = 'You can edit these options only in Tables.'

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
              ...tablesDropdownHandlers({
                dropdown:
                  MOCK_TABLES_DROPDOWNS[story === 'SetUp' ? 'setUp' : 'none'],
              }),
              ...(stories[story].parameters ?? stories.default.parameters)!.msw
                .handlers.default,
            ],
          },
        },
      },
    },
    stories.default,
  )

const onSave = (respond: () => Response | undefined = () => undefined) => {
  const sent = vi.fn()
  const handler = http.post(PATH, async ({ request }) => {
    sent(await request.clone().json())
    return respond()
  })
  return { sent, handler }
}

type User = ReturnType<typeof userEvent.setup>
const press = async (user: User, button: HTMLElement) => {
  button.focus()
  await user.keyboard('{Enter}')
}
const findOptions = () => screen.findByRole('textbox', { name: /^Options/ })
const openChoices = async (user: User, button = 'Use options from Tables') => {
  await press(user, await screen.findByRole('button', { name: button }))
  await screen.findByRole('dialog', { name: 'Options from Tables' })
}
/** Chooses by typing, as someone with a keyboard does. */
const choose = async (user: User, label: string | RegExp, option: string) => {
  await user.type(await screen.findByRole('combobox', { name: label }), option)
  await user.keyboard('{Enter}')
}
const save = async (user: User) =>
  press(user, screen.getByRole('button', { name: 'Use these options' }))
const accept = async (user: User, name: RegExp) => {
  screen.getByRole('checkbox', { name }).focus()
  await user.keyboard(' ')
}

describe('TablesOptions', () => {
  it('says at the options that they can be edited only in Tables', async () => {
    render(<composed.SetUp />)

    expect(await screen.findByText(ONLY_IN_TABLES)).toBeInTheDocument()
    const options = await findOptions()
    expect(options).toHaveAttribute('readonly')
    expect(options).toHaveAccessibleDescription(ONLY_IN_TABLES)
  })

  it('says why the table is not named', async () => {
    render(<composed.SetUpInAnotherDatabase />)

    expect(
      await screen.findByText(/^You can't see which table this is/),
    ).toBeInTheDocument()
    expect(await findOptions()).toHaveAccessibleDescription(ONLY_IN_TABLES)
  })

  it('leaves the options of an ordinary dropdown to edit', async () => {
    const user = userEvent.setup()
    render(<composed.NotSetUp />)

    await screen.findByRole('button', { name: 'Use options from Tables' })
    const options = await findOptions()
    expect(options).toHaveAccessibleDescription('')
    expect(screen.queryByText(ONLY_IN_TABLES)).toBeNull()
    await user.type(options, '\nOption 4')
    expect(options).toHaveValue('Option 1\nOption 2\nOption 3\nOption 4')
  })

  it('fills the options by keyboard once the warning is accepted', async () => {
    const user = userEvent.setup()
    const { sent, handler } = onSave()
    const Case = withRequests('NotSetUp', handler)
    render(<Case />)

    const title = await screen.findByRole('textbox', {
      name: /^Field Name/,
    })
    await user.type(title, ' for you')
    await openChoices(user)
    await choose(user, 'Table', 'People')
    await choose(user, /^Column/, 'Preferred')
    expect(
      screen.getByText(/will see every value in this column/),
    ).toBeInTheDocument()
    await save(user)
    expect(
      await screen.findByText('Please accept this to continue'),
    ).toBeInTheDocument()
    expect(sent).not.toHaveBeenCalled()

    await accept(user, /values become public/)
    await save(user)

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(sent.mock.calls).toEqual([
      [{ tableId: 'people', columnId: 'role', acceptsPublic: true }],
    ])
    const options = await findOptions()
    await waitFor(() => expect(options).toHaveValue(FROM_TABLES))
    expect(options).toHaveAttribute('readonly')
    // What was typed elsewhere is still there.
    expect(title).toHaveValue('Preferred role for you')
    const section = screen.getByRole('region', { name: 'Options from Tables' })
    expect(section).toHaveFocus()
    expect(
      within(section)
        .getAllByRole('definition')
        .map(({ textContent }) => textContent),
    ).toEqual([
      'Volunteers 2026: People',
      'Preferred role',
      'mei@example.gov.sg',
      '3 Feb 2026, 12:05 PM',
    ])
  })

  it('needs the warning to be accepted again for another column', async () => {
    const user = userEvent.setup()
    const Case = withRequests('NotSetUp')
    render(<Case />)

    await openChoices(user)
    await choose(user, 'Table', 'People')
    await choose(user, /^Column/, 'Preferred')
    await accept(user, /values become public/)
    expect(
      screen.getByRole('checkbox', { name: /become public/ }),
    ).toBeChecked()

    await choose(user, /^Column/, 'Full name')

    expect(
      screen.getByRole('checkbox', { name: /become public/ }),
    ).not.toBeChecked()
  })

  it('shows why a choice was not saved until another one is made', async () => {
    const { handler } = onSave(() =>
      HttpResponse.json({ message: 'no access' }, { status: 403 }),
    )
    const user = userEvent.setup()
    const Case = withRequests('NotSetUp', handler)
    render(<Case />)

    await openChoices(user)
    await choose(user, 'Table', 'People')
    await choose(user, /^Column/, 'Preferred')
    await accept(user, /values become public/)
    await save(user)
    await screen.findByText(/^You can't edit this form or this table/)

    await choose(user, /^Column/, 'Full name')

    await waitFor(() =>
      expect(
        screen.queryByText(/^You can't edit this form or this table/),
      ).not.toBeInTheDocument(),
    )
  })

  it('asks once more before personal data is made public', async () => {
    const user = userEvent.setup()
    const sent = vi.fn()
    const Case = withRequests(
      'NotSetUp',
      http.post(PATH, async ({ request }) => {
        sent(await request.clone().json())
        return undefined
      }),
    )
    render(<Case />)

    await openChoices(user)
    await choose(user, 'Table', 'People')
    await choose(user, /^Column/, 'NRIC')
    await accept(user, /values become public/)
    await save(user)

    expect(await screen.findByText(/look like NRICs/)).toBeInTheDocument()
    await save(user)
    expect(sent).toHaveBeenCalledTimes(1)
    await accept(user, /even if they are personal data/)
    await save(user)

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(sent.mock.calls[1]).toEqual([
      {
        tableId: 'people',
        columnId: 'nric',
        acceptsPublic: true,
        acceptsPersonal: true,
      },
    ])
  })

  it.each([
    [422, 'tooMany', /more than 500 different values/],
    [422, 'empty', /has no values/],
    [404, 'Not Found', /can't edit this form or this table/],
    [503, 'Service Unavailable', /Couldn't save/],
  ])('says why it could not be saved: %i %s', async (status, message, text) => {
    const user = userEvent.setup()
    const { handler } = onSave(() => HttpResponse.json({ message }, { status }))
    const Case = withRequests('NotSetUp', handler)
    render(<Case />)

    await openChoices(user)
    await choose(user, 'Table', 'People')
    await choose(user, /^Column/, 'Preferred')
    await accept(user, /values become public/)
    await save(user)

    expect(await screen.findByRole('alert')).toHaveTextContent(text)
    await press(user, screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(await findOptions()).toHaveValue('Option 1\nOption 2\nOption 3')
  })

  it('leaves the options to edit after it was stopped', async () => {
    const user = userEvent.setup()
    const Case = withRequests('SetUp')
    render(<Case />)

    await press(
      user,
      await screen.findByRole('button', { name: 'Stop using Tables' }),
    )
    const dialog = within(
      await screen.findByRole('dialog', {
        name: 'Stop taking options from Tables?',
      }),
    )
    await press(user, dialog.getByRole('button', { name: 'Stop using Tables' }))

    await screen.findByRole('button', { name: 'Use options from Tables' })
    const options = await findOptions()
    await waitFor(() => expect(options).not.toHaveAttribute('readonly'))
    expect(options).toHaveValue(FROM_TABLES)
  })

  it('says why the list is not updated and that the form still works', async () => {
    render(<composed.NoAccessAnyMore />)

    expect(
      await screen.findByText(
        /mei@example.gov.sg cannot edit both.*Respondents still get the options above/,
      ),
    ).toBeInTheDocument()
  })

  it('names the options that only the logic still has', async () => {
    render(<composed.LogicUsesRemovedOption />)

    expect(await screen.findByText(/"Traffic marshal"/)).toBeInTheDocument()
  })

  it('cannot be used for a field that decides who gets a step', async () => {
    render(<composed.UsedForRouting />)

    expect(
      await screen.findByText(/decide who receives a step/),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Use options from Tables' }),
    ).toBeNull()
  })

  it('needs a new field to be saved first', async () => {
    render(<composed.NewField />)

    expect(await screen.findByText(/save this field first/)).toBeInTheDocument()
  })

  it('asks and shows nothing when Tables is off', async () => {
    const asked = vi.fn()
    const Case = composeStory(
      {
        ...stories.TurnedOff,
        parameters: {
          msw: {
            handlers: {
              default: [
                http.get(PATH, () => void asked()),
                ...stories.TurnedOff.parameters!.msw.handlers.default,
              ],
            },
          },
        },
      },
      stories.default,
    )
    render(<Case />)

    expect(await findOptions()).not.toHaveAttribute('readonly')
    expect(screen.queryByText(/Tables/)).toBeNull()
    expect(asked).not.toHaveBeenCalled()
  })
})
