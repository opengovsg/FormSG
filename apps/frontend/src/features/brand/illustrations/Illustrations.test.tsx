import { fireEvent, render, screen } from '@testing-library/react'

import { HeroIllustration } from './HeroIllustration'
import { LoginBlocks } from './LoginBlocks'
import { ScreenFrame } from './ScreenFrame'

describe('Brand illustrations', () => {
  it('offers one description for static screens without hiding real controls', () => {
    render(
      <>
        <ScreenFrame description="Staff claim preview">
          Example fields
        </ScreenFrame>
        <ScreenFrame>
          <button>Show response</button>
        </ScreenFrame>
      </>,
    )
    expect(
      screen.getByRole('img', { name: 'Staff claim preview' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Show response' }),
    ).toBeInTheDocument()
  })

  it('keeps login artwork decorative and outside the normal tab sequence', () => {
    render(<LoginBlocks />)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('describes the hero when animation APIs are unavailable', () => {
    render(
      <HeroIllustration description="A question being dragged into a form" />,
    )
    expect(
      screen.getByRole('img', { name: /a question being dragged/i }),
    ).toBeInTheDocument()
  })

  it('cancels the intro on early pickup', () => {
    const cancel = vi.fn()
    const original = Element.prototype.animate
    const animate = vi.fn(() => ({ cancel }))
    Object.defineProperty(Element.prototype, 'animate', {
      configurable: true,
      value: animate,
    })
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(private callback: IntersectionObserverCallback) {}
        observe() {
          this.callback(
            [{ intersectionRatio: 1 } as IntersectionObserverEntry],
            this as unknown as IntersectionObserver,
          )
        }
        disconnect() {}
      },
    )
    try {
      render(<HeroIllustration description="Form builder" />)
      expect(animate).toHaveBeenCalledWith(
        expect.any(Array),
        expect.objectContaining({ duration: 750, delay: 1925 }),
      )
      fireEvent.pointerDown(screen.getByRole('img', { name: 'Form builder' }))
      expect(cancel).toHaveBeenCalledTimes(animate.mock.calls.length)
    } finally {
      Object.defineProperty(Element.prototype, 'animate', {
        configurable: true,
        value: original,
      })
      vi.unstubAllGlobals()
    }
  })
})
