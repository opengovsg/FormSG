import { PropsWithChildren } from 'react'
import { QueryClient, QueryClientProvider } from 'react-query'
import { act, renderHook } from '@testing-library/react'

import { FormPermission } from 'formsg-shared/types/form/form'

import { HttpError } from '~services/ApiService'

import {
  removeSelfFromFormCollaborators,
  transferFormOwner,
  updateFormCollaborators,
} from './AdminViewFormService'
import { useMutateCollaborators } from './mutations'

const mockToast = vi.hoisted(() =>
  Object.assign(vi.fn(), { closeAll: vi.fn() }),
)
const t = vi.hoisted(
  () => (key: string, options?: { email?: string }) =>
    [key.split('.').pop(), options?.email].filter(Boolean).join(' '),
)

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t }) }))
vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useNavigate: () => vi.fn(),
}))
vi.mock('~hooks/useToast', () => ({ useToast: () => mockToast }))
vi.mock('./components/CollaboratorModal/CollaboratorWizardContext', () => ({
  useCollaboratorWizard: () => ({ formId: 'form123' }),
}))
vi.mock('./AdminViewFormService')

const collaborator: FormPermission = { email: 'a@example.gov.sg', write: true }

type Mutations = ReturnType<typeof useMutateCollaborators>
const actions: Record<string, (mutations: Mutations) => Promise<unknown>> = {
  add: (m) =>
    m.mutateAddCollaborator.mutateAsync({
      newPermission: collaborator,
      currentPermissions: [],
    }),
  update: (m) =>
    m.mutateUpdateCollaborator.mutateAsync({
      permissionToUpdate: collaborator,
      currentPermissions: [collaborator],
    }),
  remove: (m) =>
    m.mutateRemoveCollaborator.mutateAsync({
      permissionToRemove: collaborator,
      currentPermissions: [collaborator],
    }),
  transfer: (m) =>
    m.mutateTransferFormOwnership.mutateAsync('b@example.gov.sg'),
  removeSelf: (m) => m.mutateRemoveSelf.mutateAsync(),
}

describe('useMutateCollaborators', () => {
  const wrapper = ({ children }: PropsWithChildren) => (
    // @ts-expect-error missing FC type in old version
    <QueryClientProvider client={new QueryClient()}>
      {children}
    </QueryClientProvider>
  )

  beforeEach(() => vi.clearAllMocks())

  it.each([
    ['add', 400, 'unableToAddOrEdit'],
    ['update', 400, 'sorryErrorOccurred'],
    ['remove', 400, 'sorryErrorOccurred'],
    ['transfer', 400, 'server message'],
    ['removeSelf', 400, 'sorryErrorOccurred'],
    ['add', 422, 'notWhitelisted a@example.gov.sg'],
    ['remove', 422, 'unexpectedError422'],
    ['add', 500, 'errorAdding'],
    ['update', 500, 'errorUpdating'],
    ['remove', 500, 'errorRemoving'],
    ['transfer', 500, 'errorTransferringOwnership'],
    ['removeSelf', 500, 'errorRemovingSelf'],
  ])('shows the %s error for status %i', async (action, status, message) => {
    const error = new HttpError('server message', status)
    vi.mocked(updateFormCollaborators).mockRejectedValue(error)
    vi.mocked(transferFormOwner).mockRejectedValue(error)
    vi.mocked(removeSelfFromFormCollaborators).mockRejectedValue(error)
    const { result } = renderHook(() => useMutateCollaborators(), { wrapper })

    await act(() => actions[action](result.current).catch(() => undefined))

    expect(mockToast).toHaveBeenCalledTimes(1)
    expect(mockToast).toHaveBeenCalledWith({
      description: message,
      status: 'danger',
    })
  })
})
