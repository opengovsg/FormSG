import { Link, MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { fireEvent, render, screen } from '@testing-library/react'
import { vi } from 'vitest'

import { BrandJourney } from './BrandJourney'
import { isReviewHost, useBrandRefresh } from './useBrandRefresh'

const flag = vi.hoisted(() => vi.fn())
vi.mock('@growthbook/growthbook-react', () => ({ useFeatureIsOn: flag }))

function Page() {
  const location = useLocation()
  return (
    <Link to="/login?status=403">
      {useBrandRefresh() ? 'new' : 'old'}
      {location.pathname}
      {location.search}
      {location.hash}
    </Link>
  )
}

const journey = (url: string) => (
  <MemoryRouter initialEntries={[url]}>
    <Routes>
      <Route element={<BrandJourney />}>
        <Route index element={<Page />} />
        <Route path="/login" element={<Page />} />
      </Route>
    </Routes>
  </MemoryRouter>
)

describe('BrandJourney', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
    sessionStorage.clear()
    flag.mockReset()
  })

  it('restricts controls to development and the exact draft preview', () => {
    expect(isReviewHost('localhost', true)).toBe(true)
    expect(isReviewHost('127.0.0.1', true)).toBe(true)
    expect(isReviewHost('localhost', false)).toBe(false)
    expect(isReviewHost('form.gov.sg', true)).toBe(false)
    expect(isReviewHost('formsg-pr-10988.onrender.com', false)).toBe(true)
    expect(isReviewHost('formsg-pr-10989.onrender.com', false)).toBe(false)
    expect(
      isReviewHost('formsg-pr-10988.onrender.com.example.org', false),
    ).toBe(false)
    expect(isReviewHost('other.onrender.com', false)).toBe(false)
  })

  it('keeps redirects intact and remembers a review choice in the tab', () => {
    const { unmount } = render(journey('/?iss=test&brand=old#!legacy'))
    expect(screen.getByRole('link')).toHaveTextContent(
      'old/?iss=test&brand=old#!legacy',
    )
    unmount()
    render(journey('/login'))
    expect(screen.getByRole('link')).toHaveTextContent('old/login')
  })

  it('uses the requested experience when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    render(journey('/?brand=old'))
    fireEvent.click(screen.getByRole('link'))
    expect(screen.getByRole('link')).toHaveTextContent('old/login?status=403')
  })

  it('ignores overrides outside review and holds the initial fallback through login', () => {
    vi.stubEnv('DEV', false)
    sessionStorage.setItem('formsg.brand-review', 'new')
    const { unmount } = render(journey('/?brand=new'))
    expect(screen.getByRole('link')).toHaveTextContent('old/')
    flag.mockReturnValue(true)
    fireEvent.click(screen.getByRole('link'))
    expect(screen.getByRole('link')).toHaveTextContent('old/login')
    unmount()
    render(journey('/login?brand=old'))
    expect(screen.getByRole('link')).toHaveTextContent('new/login')
  })
})
