import { MemoryRouter, Route, Routes } from 'react-router'
import { ChakraProvider } from '@chakra-ui/react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { AnalyticsEventType, Language } from 'formsg-shared/types'

import i18n from '~/i18n/i18n'

import { theme } from '~theme/index'

import { DashboardVersionToggle } from './DashboardVersionToggle'

const FORM_ID = '0123456789abcdef01234567'

const mockLogAnalyticsEvent = vi.fn()
const mockSetVersion = vi.fn()
let mockVersion: 'v1' | 'v2' = 'v2'
let mockCanToggle = true

vi.mock('~features/analytics/AnalyticsEventService', () => ({
  logAnalyticsEvent: (...args: unknown[]) => mockLogAnalyticsEvent(...args),
}))

vi.mock('@growthbook/growthbook-react', () => ({
  useFeatureIsOn: () => mockCanToggle,
}))

vi.mock('../../../hooks/useIsDelightfulDashboard', () => ({
  useResultsDashboardVersion: () => [mockVersion, mockSetVersion],
}))

const renderToggle = (version: 'v1' | 'v2') => {
  mockVersion = version
  render(
    <ChakraProvider theme={theme}>
      <MemoryRouter initialEntries={[`/admin/form/${FORM_ID}/results`]}>
        <Routes>
          <Route
            path="/admin/form/:formId/results"
            element={<DashboardVersionToggle />}
          />
        </Routes>
      </MemoryRouter>
    </ChakraProvider>,
  )
}

describe('DashboardVersionToggle visibility', () => {
  afterEach(() => {
    mockCanToggle = true
  })

  it('is hidden from admins who cannot toggle', () => {
    mockCanToggle = false
    renderToggle('v2')

    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })

  it('is shown to admins who can toggle', () => {
    renderToggle('v2')

    expect(screen.getByRole('checkbox')).toBeInTheDocument()
  })
})

describe('DashboardVersionToggle analytics events', () => {
  beforeAll(() => i18n.changeLanguage(Language.ENGLISH))
  beforeEach(() => vi.clearAllMocks())

  it('logs switching from v2 back to v1', async () => {
    renderToggle('v2')

    await userEvent.setup().click(screen.getByRole('checkbox'))

    expect(mockLogAnalyticsEvent).toHaveBeenCalledWith(FORM_ID, {
      type: AnalyticsEventType.ResultsVersionToggled,
      content: { from: 'v2', to: 'v1' },
    })
    expect(mockSetVersion).toHaveBeenCalledWith('v1')
  })

  it('logs switching from v1 to v2', async () => {
    renderToggle('v1')

    await userEvent.setup().click(screen.getByRole('checkbox'))

    expect(mockLogAnalyticsEvent).toHaveBeenCalledWith(FORM_ID, {
      type: AnalyticsEventType.ResultsVersionToggled,
      content: { from: 'v1', to: 'v2' },
    })
  })
})
