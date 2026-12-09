import { screen } from '@testing-library/react'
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
const submittedStep = {
  isApproval: false as const,
  submittedAt: '2026-10-08T01:00:00.000Z',
  nextStepRecipientEmails: ['lead@agency.gov.sg'],
}
const loadedSubmission = {
  data: {
    mrf: pendingMrf,
    workflowHistory: {
      submittedSteps: [submittedStep, submittedStep],
      workflow: [{ _id: 'step-1' }, { _id: 'step-2' }, { _id: 'step-3' }],
    },
    submissionSecretKey: 'mock-secret-key',
    stepToken: 'mock-step-token',
  },
  isLoading: false,
  isError: false,
}

const onView = vi.fn()
const mockStop = vi.fn()
let mockSubmission: object = loadedSubmission
let mockWebhookUrl = ''
const idleMutation = () => ({ mutate: vi.fn(), isLoading: false })

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key.split('.').pop() }),
}))
vi.mock('react-router', () => ({
  useParams: () => ({ formId: 'mock-form-id' }),
}))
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
    sendReminderForResponseMutation: idleMutation(),
  }),
}))
vi.mock('~features/admin-form/responses/hooks', () => ({
  useIsDelightfulDashboard: () => true,
}))
vi.mock(
  '~features/admin-form/responses/IndividualResponsePage/queries',
  () => ({ useGetIndividualDecryptedSubmission: () => mockSubmission }),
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
  useAddAssigneesMutation: () => idleMutation(),
  useSendBackWorkflowMutation: () => idleMutation(),
  useFixStepMutation: () => idleMutation(),
}))
vi.mock(
  '~features/admin-form/responses/workflowActions/AddAssigneeModal',
  () => ({ AddAssigneeModal: () => null }),
)
vi.mock('~features/admin-form/responses/workflowActions/SendBackModal', () => ({
  SendBackModal: () => null,
}))
// Rendered in a portal, as the real pop-up is, so it outlives the closed menu.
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

const WORKFLOW_ACTIONS = [
  'remindButton',
  'reassignButton',
  'sendBackButton',
  'stopButton',
]

const openMenu = async (mrf?: SubmissionMrfMetadata) => {
  render(
    <ResponseRowActions
      submissionId="mock-id"
      responseNumber={1}
      mrf={mrf}
      onView={onView}
    />,
  )
  await userEvent.click(screen.getByRole('button', { name: 'menuButton' }))
  const items = await screen.findAllByRole('menuitem')
  return items.map((item) => item.textContent)
}
const greyedOut = () =>
  screen
    .getAllByRole('menuitem')
    .filter((item) => item.hasAttribute('disabled'))
    .map((item) => item.textContent)

describe('ResponseRowActions', () => {
  afterEach(() => {
    vi.clearAllMocks()
    mockSubmission = loadedSubmission
    mockWebhookUrl = ''
  })

  it.each([
    ['a form with no workflow', undefined],
    [
      'before the workflow was added',
      { ...pendingMrf, workflowNumTotalSteps: 0 },
    ],
  ])('offers only View for a response from %s', async (_, mrf) => {
    expect(await openMenu(mrf)).toEqual(['view'])

    await userEvent.click(screen.getByRole('menuitem', { name: 'view' }))
    expect(onView).toHaveBeenCalledTimes(1)
  })

  it('offers every workflow action for a pending response', async () => {
    expect(await openMenu(pendingMrf)).toEqual(['view', ...WORKFLOW_ACTIONS])
    expect(greyedOut()).toEqual([])
  })

  it.each([
    ['is approved', { ...pendingMrf, workflowStatus: WorkflowStatus.APPROVED }],
    ['is stopped', { ...pendingMrf, stoppedAt: '2026-12-01T00:00:00.000Z' }],
  ])('greys out every workflow action once a response %s', async (_, mrf) => {
    expect(await openMenu(mrf)).toEqual(['view', ...WORKFLOW_ACTIONS])
    expect(greyedOut()).toEqual(WORKFLOW_ACTIONS)
  })

  it('greys out only what does not apply to a pending response', async () => {
    // A step sent back to be fixed can be stopped, and nothing else.
    mockSubmission = {
      ...loadedSubmission,
      data: {
        ...loadedSubmission.data,
        mrf: { ...pendingMrf, workflowCurrentStepNumber: 1 },
      },
    }

    await openMenu(pendingMrf)
    expect(greyedOut()).toEqual(WORKFLOW_ACTIONS.slice(0, 3))
  })

  it('explains the button on hover', async () => {
    render(
      <ResponseRowActions
        submissionId="mock-id"
        responseNumber={1}
        mrf={undefined}
        onView={onView}
      />,
    )
    await userEvent.hover(screen.getByRole('button', { name: 'menuButton' }))

    expect(await screen.findByRole('tooltip')).toHaveTextContent('moreOptions')
  })

  it.each([
    ['gives', 'Plumber is why it is greyed out', pendingMrf, true],
    [
      'does not give',
      'it is greyed out for another reason',
      { ...pendingMrf, workflowStatus: WorkflowStatus.COMPLETED },
      false,
    ],
  ])(
    '%s the Plumber reason on Send back when %s',
    async (_, __, mrf, hasReason) => {
      mockWebhookUrl = 'https://plumber.gov.sg/webhooks/abc'
      await openMenu(mrf)
      const sendBack = screen.getByRole('menuitem', { name: 'sendBackButton' })
      expect(sendBack).toBeDisabled()

      await userEvent.hover(sendBack, { pointerEventsCheck: 0 })
      await new Promise((resolve) => setTimeout(resolve, 50))
      expect(screen.queryByText('sendBackPlumberUnsupported') !== null).toBe(
        hasReason,
      )
    },
  )

  it('starts an action in its pop-up after the menu closes', async () => {
    await openMenu(pendingMrf)
    await userEvent.click(screen.getByRole('menuitem', { name: 'stopButton' }))
    await userEvent.click(
      await screen.findByRole('button', { name: 'confirm stop' }),
    )

    expect(mockStop).toHaveBeenCalledWith(
      expect.objectContaining({ submissionId: 'mock-id' }),
      expect.anything(),
    )
  })

  it('greys out the workflow actions until the response has loaded', async () => {
    mockSubmission = { data: undefined, isLoading: true, isError: false }

    expect(await openMenu(pendingMrf)).toEqual(['view', ...WORKFLOW_ACTIONS])
    expect(greyedOut()).toEqual(WORKFLOW_ACTIONS)
  })
})
