import { MemoryRouter } from 'react-router'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Templates } from './Templates'

const ids = {
  leave: 'a'.repeat(24),
  particulars: 'b'.repeat(24),
  feedback: 'c'.repeat(24),
}

describe('Templates', () => {
  it('keeps examples available when no destination has been verified', () => {
    render(<Templates ids={{}} />)
    expect(screen.getAllByRole('article')).toHaveLength(3)
    expect(screen.getByText(/Explore examples/)).toBeVisible()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
  it('only offers the available link when verification is partial', () => {
    render(
      <MemoryRouter>
        <Templates ids={{ feedback: ids.feedback }} />
      </MemoryRouter>,
    )
    expect(screen.getByText(/Explore examples/)).toBeVisible()
    expect(screen.getByRole('link')).toHaveAccessibleName(
      'View template for Feedback form',
    )
  })
  it('links each keyboard stop directly to its template', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <Templates ids={ids} />
      </MemoryRouter>,
    )
    expect(screen.getByText(/Choose a form/)).toBeVisible()
    for (const [title, id] of [
      ['Leave application', ids.leave],
      ['Staff particulars with Singpass', ids.particulars],
      ['Feedback form', ids.feedback],
    ]) {
      await user.tab()
      const link = screen.getByRole('link', {
        name: 'View template for ' + title,
      })
      expect(link).toHaveFocus()
      expect(link).toHaveAttribute('href', '/' + id + '/use-template')
    }
  })
})
