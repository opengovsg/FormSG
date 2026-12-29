import { render, screen } from '@testing-library/react'

import { Walkthrough } from './Walkthrough'

describe('Staff claim walkthrough', () => {
  it('keeps the three steps in reading order with no simulated tab stops', () => {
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
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('describes the same claim in the responses and approval screens', () => {
    render(<Walkthrough />)
    expect(screen.getByRole('img', { name: /Email selected/ })).toBeVisible()
    expect(
      screen.getByRole('img', {
        name: /Sam Example’s claim #212 for \$32.50 is selected/,
      }),
    ).toBeVisible()
    expect(
      screen.getByRole('img', { name: /Sam submits claim #212 for \$32.50/ }),
    ).toBeVisible()
    expect(screen.getByText('Sam submits a claim for $32.50.')).toBeVisible()
  })
})
