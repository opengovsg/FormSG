import { fireEvent, render, screen } from '@testing-library/react'

import { Walkthrough } from './Walkthrough'

describe('Staff claim walkthrough', () => {
  it('keeps the three steps in reading order without editable inputs', () => {
    render(<Walkthrough />)
    expect(
      screen.getByRole('region', {
        name: 'From first question to final approval',
      }),
    ).toHaveAttribute('id', 'how-it-works')
    const headings = screen.getAllByRole('heading', { level: 3 })
    expect(headings).toHaveLength(3)
    expect(headings[0]).toHaveAccessibleName('Build your form')
    expect(headings[1]).toHaveAccessibleName('Collect responses')
    expect(headings[2]).toHaveAccessibleName('Route submissions for approval')
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })
  it('previews a selected field', () => {
    render(<Walkthrough />)
    const date = screen.getByRole('button', { name: 'Date' })
    fireEvent.click(date)
    expect(date).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getAllByText('Date')).toHaveLength(2)
  })
  it('shows the selected claim and resets its approval progress', () => {
    render(<Walkthrough />)
    expect(screen.getByText('Sam submits a claim for $32.50.')).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: /Submitted/ }))
    expect(
      screen.getByRole('button', { name: /Finance notified/ }),
    ).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(screen.getByRole('button', { name: /Alex Tan/ }))
    expect(screen.getByText('Staff claim #213')).toBeVisible()
    expect(screen.getByText('Alex submits a claim for $18.00.')).toBeVisible()
    expect(
      screen.getByRole('button', { name: /Finance notified/ }),
    ).toHaveAttribute('aria-pressed', 'true')
  })
})
