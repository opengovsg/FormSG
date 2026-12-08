import { composeStories } from '@storybook/react-vite'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { GUIDED_WORKFLOW_MODE_KEY_PREFIX } from '~constants/localStorage'

import {
  isCreatingStateSelector,
  isGuidedSetupSelector,
  isOnWelcomeCardSelector,
  useAdminWorkflowStore,
} from './adminWorkflowStore'
import * as pageStories from './CreatePageWorkflowTab.stories'

const MOCK_USER_ID = 'mock-admin-id'
vi.mock('~features/user/queries', () => ({
  useUser: () => ({ user: { _id: MOCK_USER_ID, flags: {} }, isLoading: false }),
}))

const { NoWorkflow, NoWorkflowFormOpen } = composeStories(pageStories)

let store: Record<string, string> = {}

const state = () => useAdminWorkflowStore.getState()

const openTab = async (Story: typeof NoWorkflow) => {
  await act(async () => {
    render(<Story />)
  })
  return userEvent.setup()
}

describe('landing on a workflow with no steps', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store[key] ?? null,
      setItem: (key: string, value: string) => {
        store[key] = value
      },
      removeItem: (key: string) => {
        delete store[key]
      },
      clear: () => {
        store = {}
      },
    })
  })

  afterAll(() => {
    vi.unstubAllGlobals()
    delete (Element.prototype as Partial<Pick<Element, 'scrollIntoView'>>)
      .scrollIntoView
  })

  beforeEach(() => {
    store = {}
    state().reset()
    state().setGuidedSetup(false)
  })

  it('opens the Step 1 editor with guided mode off, and no intro', async () => {
    await openTab(NoWorkflow)

    await waitFor(() => expect(isCreatingStateSelector(state())).toBe(true))
    expect(isGuidedSetupSelector(state())).toBe(false)
    expect(
      screen.queryByText('Start creating a workflow for your form'),
    ).not.toBeInTheDocument()
    expect(
      await screen.findByRole('checkbox', { name: /guided setup/i }),
    ).not.toBeChecked()
  })

  it('shows the welcome card to an admin who chose guided setup and was never taught', async () => {
    store[`${GUIDED_WORKFLOW_MODE_KEY_PREFIX}${MOCK_USER_ID}`] = 'true'

    await openTab(NoWorkflow)

    await waitFor(() => expect(isOnWelcomeCardSelector(state())).toBe(true))
    expect(isCreatingStateSelector(state())).toBe(false)
  })

  it('leaves an open form uneditable, and explains why on Add step', async () => {
    const ui = await openTab(NoWorkflowFormOpen)

    const addStep = await screen.findByRole(
      'button',
      { name: 'Add step' },
      { timeout: 8000 },
    )
    expect(isCreatingStateSelector(state())).toBe(false)

    await ui.click(addStep)

    expect(await screen.findByText('Close your form first')).toBeInTheDocument()
    expect(isCreatingStateSelector(state())).toBe(false)
  })
})
