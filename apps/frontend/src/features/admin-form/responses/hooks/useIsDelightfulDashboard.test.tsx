import { renderHook } from '@testing-library/react'

import { useIsDelightfulDashboard } from './useIsDelightfulDashboard'

let mockCanToggle = false
let mockSavedVersion: 'v1' | 'v2' = 'v2'

vi.mock('@growthbook/growthbook-react', () => ({
  useFeatureIsOn: () => mockCanToggle,
}))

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
    mockCanToggle = false
    mockSavedVersion = 'v2'
  })

  it('shows v2 by default', () => {
    expect(renderIsDelightful()).toBe(true)
  })

  it('ignores a saved v1 when the admin cannot toggle', () => {
    mockSavedVersion = 'v1'
    expect(renderIsDelightful()).toBe(true)
  })

  it('shows v1 when an admin who can toggle saved v1', () => {
    mockCanToggle = true
    mockSavedVersion = 'v1'
    expect(renderIsDelightful()).toBe(false)
  })
})
