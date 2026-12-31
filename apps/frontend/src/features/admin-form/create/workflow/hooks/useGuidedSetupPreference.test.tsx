import { composeStories } from '@storybook/react-vite'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { GUIDED_WORKFLOW_MODE_KEY_PREFIX } from '~constants/localStorage'

import {
  isGuidedSetupSelector,
  useAdminWorkflowStore,
} from '../adminWorkflowStore'
import * as pageStories from '../CreatePageWorkflowTab.stories'

const MOCK_USER_ID = 'mock-admin-id'
const currentUserId = { value: MOCK_USER_ID }
vi.mock('~features/user/queries', () => ({
  useUser: () => ({
    user: { _id: currentUserId.value, flags: {} },
    isLoading: false,
  }),
}))

const { WithWorkflow } = composeStories(pageStories)

const SWITCH = { name: /guided setup/i }

let store: Record<string, string> = {}

const isGuided = () => isGuidedSetupSelector(useAdminWorkflowStore.getState())

const guidedModeKeys = () =>
  Object.keys(store).filter((key) =>
    key.startsWith(GUIDED_WORKFLOW_MODE_KEY_PREFIX),
  )

let unmountTab = () => {}

const openTab = async () => {
  await act(async () => {
    unmountTab = render(<WithWorkflow />).unmount
  })
  await screen.findByRole('heading', { name: /^workflow$/i }, { timeout: 8000 })
  return userEvent.setup()
}

const turnGuidedOn = async (ui: Awaited<ReturnType<typeof openTab>>) => {
  await ui.click(screen.getByRole('checkbox', SWITCH))
}

describe('remembering the guided mode choice', () => {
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
    currentUserId.value = MOCK_USER_ID
    useAdminWorkflowStore.getState().reset()
  })

  it('writes the choice to local storage, keyed for this admin', async () => {
    const ui = await openTab()
    await turnGuidedOn(ui)

    await waitFor(() =>
      expect(store[`${GUIDED_WORKFLOW_MODE_KEY_PREFIX}${MOCK_USER_ID}`]).toBe(
        'true',
      ),
    )
  })

  it('reopens on the stored choice once the store is back to its default', async () => {
    const ui = await openTab()
    await turnGuidedOn(ui)
    await waitFor(() => expect(guidedModeKeys()).toHaveLength(1))

    act(() => {
      useAdminWorkflowStore.getState().reset()
    })
    await openTab()

    await waitFor(() => expect(isGuided()).toBe(true))
  })

  it('gives the default of off to a second admin in the same tab', async () => {
    const ui = await openTab()
    await turnGuidedOn(ui)
    await waitFor(() => expect(isGuided()).toBe(true))

    unmountTab()
    currentUserId.value = 'another-admin-id'
    await openTab()

    await waitFor(() => expect(isGuided()).toBe(false))
  })
})
