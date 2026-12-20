import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { SubmissionMrfMetadata, WorkflowStatus } from 'formsg-shared/types'

import { render } from '~/test-utils'

import { ResponseRowActions } from './ResponseRowActions'

const pendingMrf: NonNullable<SubmissionMrfMetadata> = {
  workflowStatus: WorkflowStatus.PENDING,
  workflowCurrentStepNumber: 2,
  workflowNumTotalSteps: 3,
  lastSubmittedAt: undefined,
  hasNextStepRecipientEmails: true,
}
const step = {
  isApproval: false as const,
  submittedAt: '2026-10-08T01:00:00.000Z',
  nextStepRecipientEmails: ['lead@agency.gov.sg'],
}
const ACTIONS = [
  'remindButton',
  'reassignButton',
  'sendBackButton',
  'stopButton',
]

const onView = vi.fn()
const mockStop = vi.fn()
let mockWebhookUrl = ''
const idle = () => ({ mutate: vi.fn(), isLoading: false })

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key.split('.').pop() }),
}))
vi.mock('react-router', () => ({ useParams: () => ({ formId: 'form-id' }) }))
vi.mock('react-query', () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}))
vi.mock('~features/admin-form/common/queries', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useAdminFormCollaborators: () => ({ hasEditAccess: true }),
  useAdminForm: () => ({
    data: { authType: 'NIL', webhook: { url: mockWebhookUrl } },
  }),
}))
vi.mock('~features/admin-form/common/mutations', () => ({
  useFormRemindersMutations: () => ({
    sendReminderForResponseMutation: idle(),
  }),
}))
vi.mock('~features/admin-form/responses/hooks', () => ({
  useIsDelightfulDashboard: () => true,
}))
vi.mock(
  '~features/admin-form/responses/IndividualResponsePage/queries',
  () => ({
    useGetIndividualDecryptedSubmission: () => ({
      data: {
        mrf: pendingMrf,
        workflowHistory: {
          submittedSteps: [step, step],
          workflow: [{ _id: '1' }, { _id: '2' }, { _id: '3' }],
        },
        submissionSecretKey: 'key',
      },
      isLoading: false,
    }),
  }),
)
vi.mock(
  '~features/admin-form/responses/workflowActions/useWorkflowActionsGate',
  () => ({
    useWorkflowActionsGate: () => true,
    useWorkflowActionsSendBackGate: () => true,
    useWorkflowActionsSendBackMisc: () => ({}),
  }),
)
vi.mock('~features/admin-form/responses/workflowActions/mutations', () => ({
  useStopWorkflowMutation: () => ({ mutate: mockStop, isLoading: false }),
  useAddAssigneesMutation: () => idle(),
  useSendBackWorkflowMutation: () => idle(),
  useFixStepMutation: () => idle(),
}))
vi.mock(
  '~features/admin-form/responses/workflowActions/AddAssigneeModal',
  () => ({ AddAssigneeModal: () => null }),
)
vi.mock('~features/admin-form/responses/workflowActions/SendBackModal', () => ({
  SendBackModal: () => null,
}))
// In a portal, as the real pop-up is, so it outlives the closed menu.
vi.mock(
  '~features/admin-form/responses/workflowActions/StopWorkflowModal',
  async () => {
    const { Portal } = await import('@chakra-ui/react')
    return {
      StopWorkflowModal: (props: {
        isOpen: boolean
        onConfirm: (emails: string[]) => void
      }) =>
        props.isOpen ? (
          <Portal>
            <button onClick={() => props.onConfirm([])}>confirm stop</button>
          </Portal>
        ) : null,
    }
  },
)

const openMenu = async (mrf?: SubmissionMrfMetadata) => {
  render(
    <ResponseRowActions
      submissionId="id"
      responseNumber={1}
      mrf={mrf}
      onView={onView}
    />,
  )
  await userEvent.click(screen.getByRole('button', { name: 'menuButton' }))
  return screen.findAllByRole('menuitem')
}
const labels = (items: HTMLElement[]) => items.map((i) => i.textContent)
const greyedOut = (items: HTMLElement[]) =>
  labels(items.filter((i) => i.getAttribute('aria-disabled') === 'true'))

describe('ResponseRowActions', () => {
  afterEach(() => {
    vi.clearAllMocks()
    mockWebhookUrl = ''
  })

  it.each([
    ['a form with no workflow', undefined],
    [
      'before the workflow was added',
      { ...pendingMrf, workflowNumTotalSteps: 0 },
    ],
  ])('offers only View for a response from %s', async (_, mrf) => {
    expect(labels(await openMenu(mrf))).toEqual(['view'])

    await userEvent.click(screen.getByRole('menuitem', { name: 'view' }))
    expect(onView).toHaveBeenCalled()
  })

  it('offers every workflow action for a pending response', async () => {
    const items = await openMenu(pendingMrf)
    expect(labels(items)).toEqual(['view', ...ACTIONS])
    expect(greyedOut(items)).toEqual([])
  })

  it('greys out every action once the workflow ends, with no Plumber reason', async () => {
    mockWebhookUrl = 'https://plumber.gov.sg/webhooks/abc'
    const items = await openMenu({
      ...pendingMrf,
      workflowStatus: WorkflowStatus.COMPLETED,
    })
    expect(greyedOut(items)).toEqual(ACTIONS)

    await userEvent.hover(
      screen.getByRole('menuitem', { name: 'sendBackButton' }),
      { pointerEventsCheck: 0 },
    )
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(screen.queryByText('sendBackPlumberUnsupported')).toBeNull()
  })

  it('lets keyboard users reach greyed-out actions', async () => {
    await openMenu({ ...pendingMrf, workflowStatus: WorkflowStatus.COMPLETED })
    // The menu opens on View, so the next item is the greyed-out Remind.
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() =>
      expect(
        screen.getByRole('menuitem', { name: 'remindButton' }),
      ).toHaveFocus(),
    )
  })

  it('starts an action in its pop-up after the menu closes', async () => {
    await openMenu(pendingMrf)
    await userEvent.click(screen.getByRole('menuitem', { name: 'stopButton' }))
    await userEvent.click(
      await screen.findByRole('button', { name: 'confirm stop' }),
    )

    expect(mockStop).toHaveBeenCalledWith(
      expect.objectContaining({ submissionId: 'id' }),
      expect.anything(),
    )
  })
})
