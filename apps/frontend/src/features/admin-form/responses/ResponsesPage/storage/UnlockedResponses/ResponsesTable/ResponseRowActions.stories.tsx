import { ReactNode } from 'react'
import { useQueryClient } from 'react-query'
import { Box } from '@chakra-ui/react'
import { GrowthBook, GrowthBookProvider } from '@growthbook/growthbook-react'
import { Meta, StoryFn } from '@storybook/react-vite'
import { userEvent, within } from 'storybook/test'

import { featureFlags } from 'formsg-shared/constants'
import { WorkflowStatus } from 'formsg-shared/types'

import {
  createFormBuilderMocks,
  getAdminFormCollaborators,
} from '~/mocks/msw/handlers/admin-form'
import { getUser } from '~/mocks/msw/handlers/user'

import { StoryRouter } from '~utils/storybook'

import { adminFormResponsesKeys } from '~features/admin-form/responses/queries'

import {
  StorageResponsesContext,
  StorageResponsesContextProps,
} from '../../StorageResponsesContext'

import { ResponseRowActions } from './ResponseRowActions'

const FORM_ID = '61540ece3d4a6e50ac0cc6ff'
const SUBMISSION_ID = '6b0e338d26bbce877b14e167'

const pendingMrf = {
  workflowStatus: WorkflowStatus.PENDING,
  workflowCurrentStepNumber: 2,
  workflowNumTotalSteps: 3,
  lastSubmittedAt: undefined,
  hasNextStepRecipientEmails: true,
}
const submittedStep = {
  isApproval: false,
  submittedAt: '2026-12-01T02:40:13.000Z',
  nextStepRecipientEmails: ['lead@agency.gov.sg'],
}

const decryptedSubmission = {
  mrf: pendingMrf,
  workflowHistory: {
    submittedSteps: [submittedStep, submittedStep],
    workflow: [{ _id: 'step-1' }, { _id: 'step-2' }, { _id: 'step-3' }],
  },
  submissionSecretKey: 'mock-secret-key',
}
// Seeded, as decrypting a response needs a real secret key.
const SeedDecryptedSubmission = ({ children }: { children: ReactNode }) => {
  useQueryClient().setQueryData(
    adminFormResponsesKeys.individual(FORM_ID, SUBMISSION_ID),
    decryptedSubmission,
  )
  return <>{children}</>
}
const growthBook = new GrowthBook({
  features: {
    [featureFlags.workflowActions]: { defaultValue: true },
    [featureFlags.workflowActionsSendBack]: { defaultValue: true },
  },
})

export default {
  title: 'Features/AdminForm/Responses/ResponseRowActions',
  component: ResponseRowActions,
  decorators: [
    (storyFn) => (
      <GrowthBookProvider growthbook={growthBook}>
        <StorageResponsesContext.Provider
          value={{} as StorageResponsesContextProps}
        >
          <SeedDecryptedSubmission>
            <Box p="1rem" minH="22rem">
              {storyFn()}
            </Box>
          </SeedDecryptedSubmission>
        </StorageResponsesContext.Provider>
      </GrowthBookProvider>
    ),
    StoryRouter({
      initialEntries: [`/admin/form/${FORM_ID}`],
      path: '/admin/form/:formId',
    }),
  ],
  parameters: {
    msw: {
      handlers: {
        default: [
          ...createFormBuilderMocks(),
          getAdminFormCollaborators(),
          getUser(),
        ],
      },
    },
  },
  args: {
    submissionId: SUBMISSION_ID,
    responseNumber: 39,
    onView: () => undefined,
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole('button', { name: /^More options/ }),
    )
  },
} as Meta<typeof ResponseRowActions>

const Template: StoryFn<typeof ResponseRowActions> = (args) => (
  <ResponseRowActions {...args} />
)

export const NoWorkflow = Template.bind({})

export const PendingWorkflow = Template.bind({})
PendingWorkflow.args = { mrf: pendingMrf }

export const EndedWorkflow = Template.bind({})
EndedWorkflow.args = {
  mrf: { ...pendingMrf, workflowStatus: WorkflowStatus.COMPLETED },
}
