import { QueryClient, QueryClientProvider } from 'react-query'
import { MemoryRouter } from 'react-router'
import { ChakraProvider } from '@chakra-ui/react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { FormId, FormStatus, Language } from 'formsg-shared/types'
import { WorkspaceId } from 'formsg-shared/types/workspace'

import i18n from '~/i18n/i18n'
import { createMockForm } from '~/mocks/msw/handlers/admin-form/form'
import { MOCK_USER } from '~/mocks/msw/handlers/user'
import { theme } from '~/theme'

import { adminFormKeys } from '~features/admin-form/common/queries'
import { adminFormSettingsKeys } from '~features/admin-form/settings/queries'
import * as settingsService from '~features/admin-form/settings/SettingsService'
import { goGovKeys } from '~features/link-shortener/queries'
import { userKeys } from '~features/user/queries'
import { workspaceKeys } from '~features/workspace/queries'
import { WorkspaceProvider } from '~features/workspace/WorkspaceProvider'
import * as workspaceService from '~features/workspace/WorkspaceService'

import type { WorkspaceFormRowProps } from './WorkspaceFormRow'
import { WorkspaceFormRows } from './WorkspaceFormRows'
import { useWorkspaceRowsContext } from './WorkspaceRowsContext'

vi.mock('./WorkspaceFormRow', () => ({
  WorkspaceFormRow: ({ formMeta }: WorkspaceFormRowProps) => {
    const { onOpenShareFormModal } = useWorkspaceRowsContext()
    return <button onClick={() => onOpenShareFormModal(formMeta)}>Share</button>
  },
}))
vi.mock('~features/admin-form/common/components/CollaboratorModal', () => ({
  default: () => null,
}))
vi.mock('../DuplicateFormModal', () => ({ DuplicateFormModal: () => null }))
vi.mock('../DeleteFormModal/DeleteFormModal', () => ({
  DeleteFormModal: () => null,
}))

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn()
  return i18n.changeLanguage(Language.ENGLISH)
})
afterAll(() => {
  delete (Element.prototype as Partial<Pick<Element, 'scrollIntoView'>>)
    .scrollIntoView
})
afterEach(() => vi.restoreAllMocks())

it.each([
  ['closed', FormStatus.Private, FormStatus.Public],
  ['open', FormStatus.Public, FormStatus.Private],
] as const)(
  'keeps the selected Share tab when the last row leaves the %s filter',
  async (filter, initialStatus, updatedStatus) => {
    const id = '620115cf3bc125001349fa01' as FormId
    const form = createMockForm({ _id: id, status: initialStatus }).form
    const updated = { ...form, status: updatedStatus }
    const client = new QueryClient({
      defaultOptions: {
        queries: { staleTime: Infinity, retry: false, refetchOnMount: false },
      },
    })
    client.setQueryData(workspaceKeys.dashboard, [form])
    client.setQueryData(workspaceKeys.workspaces, [])
    client.setQueryData(adminFormKeys.id(id), form)
    client.setQueryData(adminFormSettingsKeys.id(id), form)
    client.setQueryData(adminFormKeys.collaborators(id), [])
    client.setQueryData(userKeys.base, {
      ...MOCK_USER,
      email: form.admin.email,
    })
    client.setQueryData(goGovKeys.id(id), { goLinkSuffix: '' })
    client.setQueryData(['env'], {})
    vi.spyOn(settingsService, 'updateFormStatus').mockResolvedValue(updated)
    vi.spyOn(workspaceService, 'getDashboardView').mockResolvedValue([updated])
    const user = userEvent.setup()

    render(
      // @ts-expect-error missing children in React Query v3 provider types
      <QueryClientProvider client={client}>
        <ChakraProvider theme={theme}>
          <MemoryRouter initialEntries={['/workspace?filter=' + filter]}>
            <WorkspaceProvider
              currentWorkspace=""
              defaultWorkspace={{
                _id: '' as WorkspaceId,
                title: 'All forms',
                admin: form.admin._id,
                formIds: [id],
              }}
              setCurrentWorkspace={vi.fn()}
            >
              <WorkspaceFormRows />
            </WorkspaceProvider>
          </MemoryRouter>
        </ChakraProvider>
      </QueryClientProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Share' }))
    await user.click(await screen.findByRole('tab', { name: 'Embed' }))
    await user.click(
      screen.getByRole('checkbox', { name: 'Toggle form status' }),
    )

    await screen.findByText('No forms found')
    expect(settingsService.updateFormStatus).toHaveBeenCalledWith(
      id,
      updatedStatus,
    )
    expect(screen.getByRole('tab', { name: 'Embed' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(
      screen.getByRole('button', { name: /copy html code/i }),
    ).toBeEnabled()
  },
)
