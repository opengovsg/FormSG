import { ChakraProvider } from '@chakra-ui/react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Language, SavedViewSortDirection } from 'formsg-shared/types'

import i18n from '~/i18n/i18n'

import { theme } from '~theme/index'

import { SortMenu } from './SortMenu'

let isSortDisabled = false

vi.mock('./UnlockedResponsesProvider', () => ({
  useUnlockedResponses: () => ({
    columnOptions: [{ id: 'a', label: 'A' }],
    sortColumnId: undefined,
    sortDirection: SavedViewSortDirection.Descending,
    isSortDisabled,
    sortLimit: 1000,
    setSort: vi.fn(),
  }),
}))

const renderSortMenu = () =>
  render(
    <ChakraProvider theme={theme}>
      <SortMenu />
    </ChakraProvider>,
  )

describe('the Sort menu', () => {
  beforeAll(() => i18n.changeLanguage(Language.ENGLISH))
  afterEach(() => {
    isSortDisabled = false
  })

  it('is enabled when sort is available', () => {
    renderSortMenu()

    expect(screen.getByRole('button', { name: /sort/i })).toBeEnabled()
  })

  it('is disabled and explains why past the response limit', async () => {
    isSortDisabled = true
    renderSortMenu()
    const button = screen.getByRole('button', { name: /sort/i })

    expect(button).toBeDisabled()
    await userEvent.hover(button)
    expect(
      await screen.findByText(
        'Sort is not available for more than 1,000 responses. Narrow the date range to sort.',
      ),
    ).toBeInTheDocument()
  })
})
