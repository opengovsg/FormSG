import { MemoryRouter } from 'react-router'
import { ChakraProvider } from '@chakra-ui/react'
import { render, screen } from '@testing-library/react'

import { Language } from 'formsg-shared/types'
import { FormResponseMode } from 'formsg-shared/types/form'

import i18n from '~/i18n/i18n'

import { theme } from '~theme/index'

import { ChartsPage } from './ChartsPage'

const context = vi.hoisted(() => ({
  totalResponsesCount: 5000 as number | undefined,
  dateRangeResponsesCount: 5000 as number | undefined,
}))

vi.mock('@growthbook/growthbook-react', () => ({
  useFeatureValue: (_key: string, fallback: unknown) => fallback,
}))
vi.mock('~features/admin-form/common/queries', () => ({
  useAdminForm: () => ({
    data: { _id: 'form-1', responseMode: FormResponseMode.Encrypt },
    isLoading: false,
  }),
}))
vi.mock('../ResponsesPage/storage', () => ({
  useStorageResponsesContext: () => ({
    ...context,
    secretKey: 'key',
    dateRange: [],
    setDateRange: vi.fn(),
  }),
}))
vi.mock('./UnlockedCharts', () => ({ default: () => <p>charts</p> }))

const renderChartsPage = () =>
  render(
    <ChakraProvider theme={theme}>
      <MemoryRouter>
        <ChartsPage />
      </MemoryRouter>
    </ChakraProvider>,
  )

describe('ChartsPage', () => {
  beforeAll(() => i18n.changeLanguage(Language.ENGLISH))

  it('asks for a narrower date range when the range holds too many responses', () => {
    renderChartsPage()

    expect(
      screen.getByText(
        'Charts can show up to 1,000 responses. Narrow the date range to see charts.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByText('charts')).not.toBeInTheDocument()
  })

  it('shows charts once the date range is within the limit, whatever the form total', () => {
    context.dateRangeResponsesCount = 800
    renderChartsPage()

    expect(screen.getByText('charts')).toBeInTheDocument()
  })
})
