import {
  createMemoryRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from 'react-router'
import { Box } from '@chakra-ui/react'
import { GrowthBook, GrowthBookProvider } from '@growthbook/growthbook-react'
import { Meta, StoryFn } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'

import { featureFlags } from 'formsg-shared/constants'
import { FormResponseMode } from 'formsg-shared/types/form'

import {
  createFormBuilderMocks,
  getAdminFormCollaborators,
  getAdminFormSubmissions,
  getMultiRespondentSubmissionMetadataResponse,
  getStorageSubmission,
  getStorageSubmissionMetadataResponse,
  getStorageSubmissionsStream,
} from '~/mocks/msw/handlers/admin-form'
import { getUser } from '~/mocks/msw/handlers/user'

import { RESULTS_DASHBOARD_VERSION_KEY_PREFIX } from '~constants/localStorage'
import {
  ADMINFORM_RESULTS_SUBROUTE,
  ADMINFORM_ROUTE,
  RESULTS_CHARTS_SUBROUTE,
  RESULTS_FEEDBACK_SUBROUTE,
} from '~constants/routes'
import { viewportModes } from '~utils/storybook'

import { AdminFormLayout } from './common/AdminFormLayout'
import { ChartsPage } from './responses/ChartsPage/ChartsPage'
import {
  FeedbackPage,
  FormResultsLayout,
  IndividualResponseDrawer,
  ResponsesLayout,
  ResponsesPage,
} from './responses'

export default {
  title: 'Pages/AdminFormPage/Results/ResponsesTab',
  parameters: {
    layout: 'fullscreen',
    // Pages fill the viewport; fit-to-content would crop them.
    argos: { fitToContent: false },
    msw: {
      handlers: {
        default: [
          ...createFormBuilderMocks({}, 0),
          getAdminFormSubmissions(),
          getUser(),
          getAdminFormCollaborators(),
        ],
      },
    },
  },
} as Meta

// Generated for testing.
const MOCK_KEYPAIR = {
  publicKey: 'lC4uMSTsWDuT6bZGE2cMEevSpIrcDoZOT1uyThWFzno=',
  secretKey: 'xdXNlI2HyZzsVXcvCR/LT4350oW/yRZNx2lMi+555Yk=',
}

const Template: StoryFn = () => {
  const router = createMemoryRouter(
    createRoutesFromElements(
      <Route path={`${ADMINFORM_ROUTE}/:formId`} element={<AdminFormLayout />}>
        <Route
          path={ADMINFORM_RESULTS_SUBROUTE}
          element={<FormResultsLayout />}
        >
          <Route element={<ResponsesLayout />}>
            <Route index element={<ResponsesPage />} />
          </Route>
          <Route path={RESULTS_FEEDBACK_SUBROUTE} element={<FeedbackPage />} />
          <Route path={RESULTS_CHARTS_SUBROUTE} element={<ResponsesLayout />}>
            <Route index element={<ChartsPage />} />
          </Route>
        </Route>
      </Route>,
    ),
    {
      initialEntries: [
        `${ADMINFORM_ROUTE}/61540ece3d4a6e50ac0cc6ff/${ADMINFORM_RESULTS_SUBROUTE}`,
      ],
    },
  )
  return <RouterProvider router={router} />
}
const expectResponseCount: StoryFn['play'] = async ({ canvasElement }) => {
  await within(canvasElement).findByRole(
    'heading',
    { name: /20 responses to date/i },
    { timeout: 5000 },
  )
}

export const EmailForm = Template.bind({})
EmailForm.play = expectResponseCount
EmailForm.parameters = { argos: { modes: viewportModes('tablet', 'mobile') } }

export const EmailFormLoading = Template.bind({})
EmailFormLoading.parameters = {
  msw: {
    handlers: {
      default: [
        ...createFormBuilderMocks({}, 0),
        getAdminFormSubmissions({ delay: 'infinite' }),
        getUser(),
        getAdminFormCollaborators(),
      ],
    },
  },
}

export const EmptyEmailForm = Template.bind({})
EmptyEmailForm.play = async ({ canvasElement }) => {
  await within(canvasElement).findByText(
    "You don't have any responses yet.",
    {},
    { timeout: 5000 },
  )
}
EmptyEmailForm.parameters = {
  msw: {
    handlers: {
      default: [
        ...createFormBuilderMocks({}, 0),
        getAdminFormSubmissions({
          override: 0,
        }),
        getUser(),
        getAdminFormCollaborators(),
      ],
    },
  },
}

const storageFormHandlers = [
  ...createFormBuilderMocks(
    {
      responseMode: FormResponseMode.Encrypt,
      publicKey: MOCK_KEYPAIR.publicKey,
    },
    0,
  ),
  getAdminFormSubmissions(),
  getStorageSubmissionMetadataResponse(),
  getUser(),
  getAdminFormCollaborators(),
]

const v1DashboardGrowthBook = new GrowthBook({
  features: {
    [featureFlags.delightfulDashboardToggle]: { defaultValue: true },
  },
})
const v1DashboardDecorators: StoryFn['decorators'] = [
  (Story) => (
    <GrowthBookProvider growthbook={v1DashboardGrowthBook}>
      <Story />
    </GrowthBookProvider>
  ),
]
const chooseV1Dashboard = () => {
  const key = `${RESULTS_DASHBOARD_VERSION_KEY_PREFIX}61540ece3d4a6e50ac0cc6ff`
  window.localStorage.setItem(key, JSON.stringify('v1'))
  return () => window.localStorage.removeItem(key)
}

export const StorageForm = Template.bind({})
StorageForm.play = expectResponseCount
StorageForm.parameters = {
  argos: { modes: viewportModes('tablet', 'mobile') },
  msw: { handlers: { default: storageFormHandlers } },
}

export const StorageFormUnlocked = Template.bind({})
StorageFormUnlocked.parameters = StorageForm.parameters
StorageFormUnlocked.parameters = {
  ...StorageFormUnlocked.parameters,
  argos: {
    ...StorageFormUnlocked.parameters?.argos,
    modes: viewportModes('tablet', 'mobile'),
  },
}
StorageFormUnlocked.decorators = v1DashboardDecorators
StorageFormUnlocked.beforeEach = chooseV1Dashboard
const unlockResponses = async (canvasElement: HTMLElement) => {
  const canvas = within(canvasElement)

  await waitFor(
    async () => {
      expect(canvas.getByTestId('secretKey')).not.toBeDisabled()
    },
    { timeout: 5000 },
  )
  await userEvent.type(canvas.getByTestId('secretKey'), MOCK_KEYPAIR.secretKey)

  await userEvent.click(
    canvas.getByRole('button', { name: /unlock responses/i }),
  )
}
const expectUnlocked = async (canvasElement: HTMLElement) => {
  await unlockResponses(canvasElement)
  await expect(
    await within(canvasElement).findByRole('button', {
      name: 'Download options',
    }),
  ).toBeVisible()
}
const DASHBOARD_TOGGLE = { name: 'Use the new results dashboard' }
StorageFormUnlocked.play = async ({ canvasElement }) => {
  await expectUnlocked(canvasElement)
  await expect(
    within(canvasElement).getByRole('checkbox', DASHBOARD_TOGGLE),
  ).not.toBeChecked()
}

export const StorageFormUnlockedV2 = Template.bind({})
StorageFormUnlockedV2.parameters = {
  ...StorageForm.parameters,
  msw: {
    handlers: {
      default: [
        ...storageFormHandlers,
        getStorageSubmissionsStream({ publicKey: MOCK_KEYPAIR.publicKey }),
        getStorageSubmission({ publicKey: MOCK_KEYPAIR.publicKey }),
      ],
    },
  },
}
StorageFormUnlockedV2.play = async ({ canvasElement }) => {
  await expectUnlocked(canvasElement)
  const canvas = within(canvasElement)
  await canvas.findByRole('button', { name: /columns/i })
  await canvas.findByRole(
    'button',
    { name: /All responses\s*\([\d,]+\)/ },
    { timeout: 30000 },
  )
  await expect(
    canvas.queryByRole('checkbox', DASHBOARD_TOGGLE),
  ).not.toBeInTheDocument()
}

// Real page states retain the toolbar, table and count lifecycle together.
export const StorageFormCountLoading = Template.bind({})
StorageFormCountLoading.parameters = {
  msw: {
    handlers: {
      default: [
        ...storageFormHandlers,
        getStorageSubmissionsStream({
          publicKey: MOCK_KEYPAIR.publicKey,
          delay: 'infinite',
        }),
      ],
    },
  },
}
StorageFormCountLoading.play = async ({ canvasElement }) => {
  await unlockResponses(canvasElement)
  await expect(
    await within(canvasElement).findByRole('status', { name: '' }),
  ).toHaveTextContent('Loading response count')
}

export const StorageFormCountLimitedScope = Template.bind({})
StorageFormCountLimitedScope.parameters = {
  msw: {
    handlers: {
      default: [
        ...storageFormHandlers.filter(
          (handler) =>
            !handler.info.path.toString().endsWith('/submissions/metadata'),
        ),
        getStorageSubmissionMetadataResponse({ count: 25000 }),
        getStorageSubmissionsStream({ publicKey: MOCK_KEYPAIR.publicKey }),
        getStorageSubmission({ publicKey: MOCK_KEYPAIR.publicKey }),
      ],
    },
  },
}
StorageFormCountLimitedScope.play = async (context) => {
  await StorageFormUnlockedV2.play?.(context)
  const canvas = within(context.canvasElement)
  await expect(
    await canvas.findByRole(
      'button',
      { name: /All responses\s*\(25,000\)/ },
      { timeout: 30000 },
    ),
  ).toBeVisible()
  await expect(
    canvas.getByText('Only showing the most recent 10,000 responses'),
  ).toBeVisible()
}

export const StorageFormCountFilteredZero = Template.bind({})
StorageFormCountFilteredZero.parameters = StorageFormUnlockedV2.parameters
StorageFormCountFilteredZero.play = async (context) => {
  await StorageFormUnlockedV2.play?.(context)
  const canvas = within(context.canvasElement)
  await userEvent.click(canvas.getByRole('button', { name: /filter/i }))
  await userEvent.click(
    await screen.findByRole('button', { name: 'Response ID' }),
  )
  await userEvent.type(
    await screen.findByRole('textbox', { name: 'Response ID' }),
    'no-matching-response',
  )
  await expect(
    await canvas.findByRole('button', { name: /All responses\s*\(0\)/ }),
  ).toBeVisible()
}

export const StorageFormLoading = Template.bind({})
StorageFormLoading.parameters = {
  msw: {
    handlers: {
      default: [
        ...createFormBuilderMocks(
          { responseMode: FormResponseMode.Encrypt },
          0,
        ),
        getAdminFormSubmissions({ delay: 'infinite' }),
        getStorageSubmissionMetadataResponse({}, 'infinite'),
        getUser(),
        getAdminFormCollaborators(),
      ],
    },
  },
}

export const MultiRespondentFormUnlocked = Template.bind({})
MultiRespondentFormUnlocked.parameters = {
  msw: {
    handlers: {
      default: [
        ...createFormBuilderMocks(
          {
            responseMode: FormResponseMode.Multirespondent,
            publicKey: MOCK_KEYPAIR.publicKey,
            workflow: [],
          },
          0,
        ),
        getAdminFormSubmissions({ override: 5 }),
        getMultiRespondentSubmissionMetadataResponse(),
        getUser(),
        getAdminFormCollaborators(),
      ],
    },
  },
}
MultiRespondentFormUnlocked.decorators = v1DashboardDecorators
MultiRespondentFormUnlocked.beforeEach = chooseV1Dashboard
MultiRespondentFormUnlocked.play = StorageFormUnlocked.play

const MOCK_SUBMISSION_ID = '62a8a7476f4f3e005bcd5ab7'

// Mirrors the app's routes so a response opens in the drawer over the table.
const DrawerTemplate: StoryFn = ({ responseNumber = 3 }) => {
  const router = createMemoryRouter(
    createRoutesFromElements(
      <Route path={`${ADMINFORM_ROUTE}/:formId`} element={<AdminFormLayout />}>
        <Route
          path={ADMINFORM_RESULTS_SUBROUTE}
          element={<FormResultsLayout />}
        >
          <Route element={<ResponsesLayout showResponses />}>
            <Route index />
            <Route
              path=":submissionId"
              element={<IndividualResponseDrawer />}
            />
          </Route>
        </Route>
      </Route>,
    ),
    {
      initialEntries: [
        {
          pathname: `${ADMINFORM_ROUTE}/61540ece3d4a6e50ac0cc6ff/${ADMINFORM_RESULTS_SUBROUTE}/${MOCK_SUBMISSION_ID}`,
          state: { responseNumber },
        },
      ],
    },
  )
  return <RouterProvider router={router} />
}

export const StorageFormResponseDrawer = DrawerTemplate.bind({})
StorageFormResponseDrawer.parameters = {
  argos: { modes: viewportModes('mobile') },
  // The router contains circular references, so skip automatic JSX serialization.
  docs: { source: { type: 'code', code: '<IndividualResponseDrawer />' } },
  msw: {
    handlers: {
      default: [
        ...createFormBuilderMocks(
          {
            responseMode: FormResponseMode.Encrypt,
            publicKey: MOCK_KEYPAIR.publicKey,
          },
          0,
        ),
        getAdminFormSubmissions(),
        getStorageSubmissionMetadataResponse(),
        getStorageSubmission({ publicKey: MOCK_KEYPAIR.publicKey }),
        getUser(),
        getAdminFormCollaborators(),
      ],
    },
  },
}
StorageFormResponseDrawer.decorators = v1DashboardDecorators
StorageFormResponseDrawer.beforeEach = chooseV1Dashboard
StorageFormResponseDrawer.play = async ({ canvasElement }) => {
  await unlockResponses(canvasElement)
  const drawer = await screen.findByRole('dialog')
  // Skeletons keep the response hidden until it is decrypted.
  await waitFor(() =>
    expect(within(drawer).getByText(MOCK_SUBMISSION_ID)).toBeVisible(),
  )
}

export const StorageFormResponseDrawerLongNumber = DrawerTemplate.bind({})
StorageFormResponseDrawerLongNumber.args = { responseNumber: 123456789 }
StorageFormResponseDrawerLongNumber.parameters =
  StorageFormResponseDrawer.parameters
StorageFormResponseDrawerLongNumber.decorators =
  StorageFormResponseDrawer.decorators
StorageFormResponseDrawerLongNumber.beforeEach =
  StorageFormResponseDrawer.beforeEach
StorageFormResponseDrawerLongNumber.play = StorageFormResponseDrawer.play

export const Loading = Template.bind({})
Loading.parameters = {
  msw: {
    handlers: {
      default: [
        ...createFormBuilderMocks({ responseMode: undefined }, 'infinite'),
        getAdminFormSubmissions({ delay: 'infinite' }),
        getUser(),
        getAdminFormCollaborators(),
      ],
    },
  },
}

export const LabelledNavigation = Template.bind({})
LabelledNavigation.play = expectResponseCount
LabelledNavigation.parameters = {
  ...StorageForm.parameters,
  argos: { modes: viewportModes('tablet', 'mobile') },
}
LabelledNavigation.decorators = [
  (Story) => (
    <Box h="100vh">
      <Story />
    </Box>
  ),
]
