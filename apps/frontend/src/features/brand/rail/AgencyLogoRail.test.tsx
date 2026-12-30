import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { AgencyLogoRail } from './AgencyLogoRail'

const rail = (
  <AgencyLogoRail
    listLabel="Organisations using FormSG"
    pauseLabel="Pause logo scrolling"
    playLabel="Play logo scrolling"
  />
)

describe('AgencyLogoRail', () => {
  it('holds on hover, keeps a deliberate pause after leaving and resumes under the pointer', async () => {
    const user = userEvent.setup()
    render(rail)
    const track = screen.getByRole('group')
    const control = screen.getByRole('button', { name: 'Pause logo scrolling' })

    await user.hover(track)
    expect(track).toHaveStyle({ animationPlayState: 'paused' })
    await user.unhover(track)
    expect(track).toHaveStyle({ animationPlayState: 'running' })

    await user.click(control)
    await user.unhover(control)
    expect(track).toHaveStyle({ animationPlayState: 'paused' })
    expect(control).toHaveAccessibleName('Play logo scrolling')
    await user.click(control)
    expect(track).toHaveStyle({ animationPlayState: 'running' })
  })

  it('holds on keyboard focus and allows immediate play without moving focus', async () => {
    const user = userEvent.setup()
    render(rail)
    const track = screen.getByRole('group')
    await user.tab()
    expect(track).toHaveStyle({ animationPlayState: 'paused' })
    await user.keyboard('{Enter}')
    await user.tab()
    expect(track).toHaveStyle({ animationPlayState: 'paused' })
    await user.tab()
    await user.keyboard('{Enter}')
    expect(track).toHaveStyle({ animationPlayState: 'running' })
    expect(screen.getByRole('button')).toHaveFocus()
  })

  it('suspends in a hidden tab and preserves a user pause on return', () => {
    const hidden = vi.spyOn(document, 'hidden', 'get')
    try {
      render(rail)
      const track = screen.getByRole('group')
      hidden.mockReturnValue(true)
      fireEvent(document, new Event('visibilitychange'))
      expect(track).toHaveStyle({ animationPlayState: 'paused' })
      fireEvent.click(screen.getByRole('button'))
      hidden.mockReturnValue(false)
      fireEvent(document, new Event('visibilitychange'))
      expect(track).toHaveStyle({ animationPlayState: 'paused' })
    } finally {
      hidden.mockRestore()
    }
  })

  it('exposes each organisation once and substitutes its name on failure', () => {
    render(rail)
    expect(screen.getAllByRole('listitem')).toHaveLength(20)
    fireEvent.error(screen.getByRole('img', { name: 'Ministry of Education' }))
    expect(screen.getByText('Ministry of Education')).toBeVisible()
  })

  it('omits the control and repeated logos for reduced motion', () => {
    const media = window.matchMedia('')
    const mock = vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      ...media,
      matches: query.includes('prefers-reduced-motion'),
    }))
    try {
      render(rail)
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
      expect(screen.getAllByRole('list', { hidden: true })).toHaveLength(1)
    } finally {
      mock.mockRestore()
    }
  })
})
