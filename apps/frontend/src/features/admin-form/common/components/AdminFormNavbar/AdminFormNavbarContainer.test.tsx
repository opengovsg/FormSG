import { QueryClient, QueryClientProvider } from 'react-query'
import { MemoryRouter, Route, Routes } from 'react-router'
import { ChakraProvider } from '@chakra-ui/react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { featureFlags } from 'formsg-shared/constants'
import { FormId, FormStatus, Language } from 'formsg-shared/types'

import i18n from '~/i18n/i18n'
import { createMockForm } from '~/mocks/msw/handlers/admin-form/form'
import { MOCK_USER } from '~/mocks/msw/handlers/user'
import { theme } from '~/theme'

import { adminFormKeys } from '~features/admin-form/common/queries'
import { adminFormSettingsKeys } from '~features/admin-form/settings/queries'
import { userKeys } from '~features/user/queries'

import { AdminFormNavbarContainer } from './AdminFormNavbarContainer'

const flags = new Map<string, boolean>()
vi.mock('@growthbook/growthbook-react', () => ({
  useFeatureIsOn: (key: string) => flags.get(key) ?? false,
}))

const formId = '620115cf3bc125001349fa01' as FormId

const renderNavbar = ({
  status,
  flagOn = true,
}: {
  status: FormStatus
  flagOn?: boolean
}) => {
  flags.set(featureFlags.openCloseNavBar, flagOn)
  const client = new QueryClient({
    defaultOptions: {
      queries: { staleTime: Infinity, retry: false, refetchOnMount: false },
    },
  })
  const form = createMockForm({ _id: formId, status }).form
  client.setQueryData(userKeys.base, MOCK_USER)
  client.setQueryData(adminFormKeys.id(formId), form)
  client.setQueryData(adminFormSettingsKeys.id(formId), form)
  client.setQueryData(adminFormKeys.collaborators(formId), [])

  render(
    // @ts-expect-error missing children in React Query v3 provider types
    <QueryClientProvider client={client}>
      <ChakraProvider theme={theme}>
        <MemoryRouter initialEntries={[`/admin/form/${formId}`]}>
          <Routes>
            <Route
              path="/admin/form/:formId"
              element={<AdminFormNavbarContainer />}
            />
          </Routes>
        </MemoryRouter>
      </ChakraProvider>
    </QueryClientProvider>,
  )
  return { user: userEvent.setup() }
}

beforeAll(() => i18n.changeLanguage(Language.ENGLISH))
afterEach(() => {
  flags.clear()
  vi.restoreAllMocks()
})

// jsdom ignores media queries, so the desktop-only part of the navbar counts
// as hidden to role queries.
const desktop = { hidden: true }

describe('form status in the admin form navbar', () => {
  it('stays out of the navbar while the flag is off', () => {
    renderNavbar({ status: FormStatus.Public, flagOn: false })

    expect(
      screen.queryByRole('button', { name: 'Open', ...desktop }),
    ).not.toBeInTheDocument()
  })

  it('shows an editor that the form is open', () => {
    renderNavbar({ status: FormStatus.Public })

    expect(
      screen.getByRole('button', { name: 'Open', ...desktop }),
    ).toBeInTheDocument()
  })
})
