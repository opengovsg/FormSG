import { ChakraProvider } from '@chakra-ui/react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Language } from 'formsg-shared/types'

import i18n from '~/i18n/i18n'

import { theme } from '~theme/index'

import { ShowMoreRowsButton } from './ShowMoreRowsButton'

const mockUseUnlockedResponses = vi.fn()
const mockProvider = (overrides: Record<string, unknown> = {}) =>
  mockUseUnlockedResponses.mockReturnValue({
    isTableLoading: false,
    hasMoreRows: true,
    isLoadingMoreRows: false,
    showMoreRows: vi.fn(),
    ...overrides,
  })

vi.mock('./UnlockedResponsesProvider', () => ({
  useUnlockedResponses: () => mockUseUnlockedResponses(),
}))

const renderButton = () =>
  render(
    <ChakraProvider theme={theme}>
      <ShowMoreRowsButton />
    </ChakraProvider>,
  )

describe('the show more rows button', () => {
  beforeAll(() => i18n.changeLanguage(Language.ENGLISH))

  it('reveals the next chunk of rows only when clicked', async () => {
    const showMoreRows = vi.fn()
    mockProvider({ showMoreRows })
    renderButton()

    expect(showMoreRows).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Show more' }))

    expect(showMoreRows).toHaveBeenCalledTimes(1)
  })

  it('shows the next chunk is loading', () => {
    mockProvider({ isLoadingMoreRows: true })
    renderButton()

    expect(screen.getByRole('button', { name: /show more/i })).toBeDisabled()
  })

  it.each([
    ['there are no more rows', { hasMoreRows: false }],
    ['the table is still loading', { isTableLoading: true }],
  ])('is hidden when %s', (_, overrides) => {
    mockProvider(overrides)
    renderButton()

    expect(
      screen.queryByRole('button', { name: 'Show more' }),
    ).not.toBeInTheDocument()
  })
})
