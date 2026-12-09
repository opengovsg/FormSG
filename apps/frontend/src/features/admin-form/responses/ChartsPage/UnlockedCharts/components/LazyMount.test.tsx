import { act, render, screen } from '@testing-library/react'

import { LazyMount } from './LazyMount'

let notify: (entries: Partial<IntersectionObserverEntry>[]) => void

class MockIntersectionObserver {
  constructor(
    callback: (entries: Partial<IntersectionObserverEntry>[]) => void,
  ) {
    notify = callback
  }
  observe = vi.fn()
  disconnect = vi.fn()
}

describe('LazyMount', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('mounts its children once they near the viewport, and keeps them', () => {
    render(
      <LazyMount placeholderHeight="10rem">
        <p>chart</p>
      </LazyMount>,
    )
    expect(screen.queryByText('chart')).not.toBeInTheDocument()

    act(() => notify([{ isIntersecting: true }]))
    expect(screen.getByText('chart')).toBeInTheDocument()

    act(() => notify([{ isIntersecting: false }]))
    expect(screen.getByText('chart')).toBeInTheDocument()
  })
})
