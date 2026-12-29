import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Templates } from './Templates'

describe('Templates', () => {
  it.each([
    ['Staff claims', 'Taxi to a site visit', /manager approves a claim/],
    ['Applications with Singpass', '128 Example Street', /emails the outcome/],
    ['Event registration', 'mei@example.org', /confirmation email/],
  ] as const)(
    'shows a read-only %s preview and restores focus',
    async (title, value, outcome) => {
      const user = userEvent.setup()
      render(<Templates />)
      const trigger = screen.getByRole('button', {
        name: `View template for ${title}`,
      })
      await user.click(trigger)
      const dialog = within(await screen.findByRole('dialog', { name: title }))
      await waitFor(() => expect(dialog.getByText(value)).toBeVisible())
      expect(dialog.getByText(outcome)).toBeVisible()
      expect(dialog.queryByRole('textbox')).not.toBeInTheDocument()
      expect(dialog.queryByRole('link')).not.toBeInTheDocument()
      await user.keyboard('{Escape}')
      await waitFor(() => expect(trigger).toHaveFocus())
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    },
  )
})
