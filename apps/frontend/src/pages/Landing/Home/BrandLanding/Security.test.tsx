import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Security } from './Security'
import { staffClaim } from './staffClaim'

describe('Sample response', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('masks fictional values until explicitly revealed and supports keyboard reversal', async () => {
    vi.useFakeTimers({
      toFake: ['performance', 'requestAnimationFrame', 'cancelAnimationFrame'],
    })
    const user = userEvent.setup()
    render(<Security />)
    const button = screen.getByRole('button', { name: 'Decrypt response' })
    expect(button).toHaveAccessibleDescription(/fictional details/)
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText(staffClaim.email)).not.toBeInTheDocument()
    expect(screen.getAllByText('Hidden')).toHaveLength(3)
    await user.tab()
    await user.keyboard('{Enter}')
    act(() => {
      vi.advanceTimersByTime(580)
    })
    expect(screen.getByText(staffClaim.email)).toBeVisible()
    expect(screen.getByText(staffClaim.name)).toBeVisible()
    expect(screen.getByText(staffClaim.amount)).toBeVisible()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Sample response decrypted.',
    )
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(button).toHaveAccessibleName('Encrypt response')
    await user.keyboard(' ')
    act(() => {
      vi.advanceTimersByTime(580)
    })
    expect(screen.getAllByText('••••••••')).toHaveLength(3)
    expect(screen.queryByText(staffClaim.name)).not.toBeInTheDocument()
    expect(button).toHaveFocus()
  })

  it('reverses a partial reveal from the current frame without announcing intermediate characters', () => {
    vi.useFakeTimers()
    render(<Security />)
    const button = screen.getByRole('button', { name: 'Decrypt response' })
    fireEvent.click(button)
    act(() => {
      vi.advanceTimersByTime(160)
    })
    expect(screen.getByText(/^Sam ?•+/)).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    fireEvent.click(button)
    act(() => {
      vi.advanceTimersByTime(190)
    })
    expect(screen.getAllByText('••••••••')).toHaveLength(3)
    expect(screen.getByRole('status')).toHaveTextContent(
      'Sample response encrypted.',
    )
  })

  it('reveals and masks immediately with reduced motion', () => {
    const media = window.matchMedia('')
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      ...media,
      matches: query.includes('prefers-reduced-motion'),
    }))
    render(<Security />)
    const button = screen.getByRole('button', { name: 'Decrypt response' })
    fireEvent.click(button)
    expect(screen.getByText(staffClaim.email)).toBeVisible()
    fireEvent.click(button)
    expect(screen.getAllByText('••••••••')).toHaveLength(3)
  })
})
