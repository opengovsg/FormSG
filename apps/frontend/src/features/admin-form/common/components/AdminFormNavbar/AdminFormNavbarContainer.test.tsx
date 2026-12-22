import { QueryClient, QueryClientProvider } from 'react-query'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { ChakraProvider } from '@chakra-ui/react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { featureFlags } from 'formsg-shared/constants'
import {
  AdminFormDto,
  FormAuthType,
  FormId,
  FormResponseMode,
  FormStatus,
  Language,
} from 'formsg-shared/types'

import i18n from '~/i18n/i18n'
import { createMockForm } from '~/mocks/msw/handlers/admin-form/form'
import { MOCK_USER } from '~/mocks/msw/handlers/user'
import { theme } from '~/theme'

import { adminFormKeys } from '~features/admin-form/common/queries'
import { adminFormSettingsKeys } from '~features/admin-form/settings/queries'
import * as settingsService from '~features/admin-form/settings/SettingsService'
import { userKeys } from '~features/user/queries'

import { AdminFormNavbarContainer } from './AdminFormNavbarContainer'

const flags = new Map<string, boolean>()
vi.mock('@growthbook/growthbook-react', () => ({
  useFeatureIsOn: (key: string) => flags.get(key) ?? false,
}))

const formId = '620115cf3bc125001349fa01' as FormId

const LocationDisplay = () => (
  <div data-testid="location">{useLocation().pathname}</div>
)

const renderNavbar = ({
  status,
  flagOn = true,
  canEdit = true,
  formOverrides = {},
}: {
  status: FormStatus
  flagOn?: boolean
  canEdit?: boolean
  formOverrides?: Partial<AdminFormDto>
}) => {
  flags.set(featureFlags.openCloseNavBar, flagOn)
  const client = new QueryClient({
    defaultOptions: {
      queries: { staleTime: Infinity, retry: false, refetchOnMount: false },
    },
  })
  const form = createMockForm({ _id: formId, status, ...formOverrides }).form
  client.setQueryData(userKeys.base, {
    ...MOCK_USER,
    email: canEdit ? form.admin.email : 'viewer@example.com',
  })
  client.setQueryData(adminFormKeys.id(formId), form)
  client.setQueryData(adminFormSettingsKeys.id(formId), form)
  client.setQueryData(adminFormKeys.collaborators(formId), [
    { email: 'viewer@example.com', write: false },
  ])

  render(
    // @ts-expect-error missing children in React Query v3 provider types
    <QueryClientProvider client={client}>
      <ChakraProvider theme={theme}>
        <MemoryRouter initialEntries={[`/admin/form/${formId}`]}>
          <Routes>
            <Route
              path="/admin/form/:formId/*"
              element={
                <>
                  <AdminFormNavbarContainer />
                  <LocationDisplay />
                </>
              }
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

  it('shows a view-only collaborator the status without a way to change it', () => {
    renderNavbar({ status: FormStatus.Public, canEdit: false })

    expect(screen.getByText('Open')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Open', ...desktop }),
    ).not.toBeInTheDocument()
  })

  it('lets an editor close the form from the navbar', async () => {
    const updateStatus = vi
      .spyOn(settingsService, 'updateFormStatus')
      .mockResolvedValue(
        createMockForm({ _id: formId, status: FormStatus.Private }).form,
      )
    const { user } = renderNavbar({ status: FormStatus.Public })

    await user.click(screen.getByRole('button', { name: 'Open', ...desktop }))
    await user.click(
      await screen.findByRole('checkbox', {
        name: 'Toggle form status',
        ...desktop,
      }),
    )

    expect(
      await screen.findByRole('button', { name: 'Closed', ...desktop }),
    ).toBeInTheDocument()
    expect(updateStatus).toHaveBeenCalledWith(formId, FormStatus.Private)
  })

  it('asks an editor for the secret key when opening a storage form', async () => {
    const { user } = renderNavbar({
      status: FormStatus.Private,
      formOverrides: {
        responseMode: FormResponseMode.Encrypt,
        publicKey: 'mock-public-key',
      } as Partial<AdminFormDto>,
    })

    await user.click(screen.getByRole('button', { name: 'Closed', ...desktop }))
    await user.click(
      await screen.findByRole('checkbox', {
        name: 'Toggle form status',
        ...desktop,
      }),
    )

    expect(
      await screen.findByText('Enter your secret key to activate your form.'),
    ).toBeVisible()
  })

  it('closes the panel when an editor follows a fix link', async () => {
    const { user } = renderNavbar({
      status: FormStatus.Private,
      formOverrides: { authType: FormAuthType.CP, esrvcId: '' },
    })
    const status = screen.getByRole('button', { name: 'Closed', ...desktop })

    await user.click(status)
    await user.click(
      await screen.findByRole('link', { name: 'Fix in Settings', ...desktop }),
    )

    expect(screen.getByTestId('location')).toHaveTextContent(
      `/admin/form/${formId}/settings/singpass`,
    )
    expect(status).toHaveAttribute('aria-expanded', 'false')
  })
})
