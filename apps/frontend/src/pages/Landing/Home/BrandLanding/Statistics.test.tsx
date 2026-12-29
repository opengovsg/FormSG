import { render, screen } from '@testing-library/react'
import { vi } from 'vitest'

import { Statistics } from './Statistics'

const stats = vi.hoisted(() => vi.fn())
vi.mock('../queries', () => ({ useLanding: stats }))

describe('Agency statistics', () => {
  it('shows exact totals to assistive technology and treats zero as a valid count', () => {
    stats.mockReturnValue({
      data: { agencyCount: 0, formCount: 413258, submissionCount: 271482193 },
    })
    render(<Statistics />)
    expect(screen.getByText('413K')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('413,258')).toBeInTheDocument()
    expect(screen.getByText('271M')).toBeVisible()
    expect(screen.getAllByText('0')).toHaveLength(2)
  })
  it('reserves the row during loading', () => {
    stats.mockReturnValue({ isLoading: true })
    render(<Statistics />)
    expect(screen.getByRole('list', { busy: true })).toHaveAttribute(
      'aria-busy',
      'true',
    )
  })
  it.each([
    { isError: true },
    { data: { agencyCount: 10 } },
    { data: { agencyCount: 1, formCount: -1, submissionCount: 2 } },
  ])('keeps agency evidence without inventing numbers for %o', (result) => {
    stats.mockReturnValue(result)
    render(<Statistics />)
    expect(screen.queryByText('forms created')).not.toBeInTheDocument()
    expect(
      screen.getByLabelText('Organisations using FormSG'),
    ).toBeInTheDocument()
  })
})
