import { focusManager, QueryClient, QueryClientProvider } from 'react-query'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { SubmissionMrfMetadata, WorkflowStatus } from 'formsg-shared/types'

import { render } from '~/test-utils'

import { ResponseRowActions } from './ResponseRowActions'

const mockFetch = vi.fn()

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key.split('.').pop() }),
}))
vi.mock('react-router', () => ({ useParams: () => ({ formId: 'form' }) }))
vi.mock('~features/admin-form/responses/AdminSubmissionsService', () => ({
  getDecryptedSubmissionById: () => mockFetch(),
}))
vi.mock('~features/admin-form/responses/ResponsesPage/storage', () => ({
  useStorageResponsesContext: () => ({ secretKey: 'key' }),
}))
vi.mock('~features/admin-form/common/queries', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useAdminForm: () => ({ data: { responseMode: 'multirespondent' } }),
}))
vi.mock('~features/admin-form/responses/workflowActions', () => ({
  WorkflowActionsSection: () => null,
}))

const pending = {
  workflowStatus: WorkflowStatus.PENDING,
  workflowNumTotalSteps: 3,
} as SubmissionMrfMetadata

const openMenu = async () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    // @ts-expect-error missing children in react-query v3 provider types
    <QueryClientProvider client={client}>
      <ResponseRowActions
        submissionId="s1"
        responseNumber={1}
        mrf={pending}
        onView={vi.fn()}
      />
    </QueryClientProvider>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'menuButton' }))
}

beforeEach(() => mockFetch.mockReset())

it('stops reloading the response once its menu closes', async () => {
  mockFetch.mockResolvedValue({})
  await openMenu()
  await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(1))
  await userEvent.keyboard('{Escape}')

  focusManager.setFocused(false)
  focusManager.setFocused(true)

  await new Promise((resolve) => setTimeout(resolve, 50))
  expect(mockFetch).toHaveBeenCalledTimes(1)
})

it('offers to try again when the response fails to load', async () => {
  mockFetch.mockRejectedValueOnce(new Error('offline')).mockResolvedValue({})
  await openMenu()

  await userEvent.click(await screen.findByRole('menuitem', { name: 'retry' }))

  await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(2))
  await waitFor(() =>
    expect(screen.queryByRole('menuitem', { name: 'retry' })).toBeNull(),
  )
})
