import { render, screen, within } from '@testing-library/react'

import { Security } from './Security'

it('labels the sample and conceals all three values', () => {
  render(<Security />)
  const section = within(
    screen.getByRole('region', {
      name: 'Collect sensitive information securely',
    }),
  )
  expect(
    section.getByRole('heading', { level: 3, name: 'Sample response' }),
  ).toBeVisible()
  expect(section.getAllByText('Hidden')).toHaveLength(3)
  expect(section.queryByText(/Sam Example|32\.50/)).not.toBeInTheDocument()
})
