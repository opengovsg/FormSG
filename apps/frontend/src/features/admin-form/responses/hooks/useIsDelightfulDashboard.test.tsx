import { renderHook } from '@testing-library/react'

import { useIsDelightfulDashboard } from './useIsDelightfulDashboard'

let mockSavedVersion: 'v1' | 'v2' = 'v2'

vi.mock('react-router', () => ({
  useParams: () => ({ formId: '0123456789abcdef01234567' }),
}))

vi.mock('~hooks/useLocalStorage', () => ({
  useLocalStorage: () => [mockSavedVersion, vi.fn()],
}))

const renderIsDelightful = () =>
  renderHook(() => useIsDelightfulDashboard()).result.current

describe('useIsDelightfulDashboard', () => {
  afterEach(() => {
    mockSavedVersion = 'v2'
  })

  it('shows v2 by default', () => {
    expect(renderIsDelightful()).toBe(true)
  })

  it('shows v1 when the admin saved v1', () => {
    mockSavedVersion = 'v1'
    expect(renderIsDelightful()).toBe(false)
  })
})
