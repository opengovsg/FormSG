import { composeStory } from '@storybook/react-vite'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { SeenFlags } from 'formsg-shared/types'

import { MOCK_USER } from '~/mocks/msw/handlers/user'

import { useAdminWorkflowStore } from '../adminWorkflowStore'
import * as pageStories from '../CreatePageWorkflowTab.stories'
import { AdminEditWorkflowState } from '../types'

import { SPOTLIGHT_TEST_ID } from './Spotlight'

const NEW_HEADER = /start creating a workflow for your form/i
const NEW_SUBHEADER = /split your form into steps and send each one/i

const GUIDED = { name: /start with guided setup/i }
const MANUAL = { name: /set up manually/i }

let servedUsers = 0

/**
 * The story, serving an admin with the given seen-flag (none by default), so
 * every test resolves the user query rather than relying on it failing.
 *
 * The handler goes in through the story's parameters: the Storybook preview
 * already runs an MSW server for these stories, and a second one here wrapped
 * jsdom's XMLHttpRequest twice, which jsdom's brand checks reject. Runtime
 * `use()` is no good either, since the preview's decorator resets handlers on
 * every render.
 */
const introStory = (
  story: typeof pageStories.NoWorkflow,
  guidedSetupFlag?: number,
) => {
  const handlers = story.parameters?.msw.handlers
  return composeStory(
    {
      ...story,
      parameters: {
        ...story.parameters,
        msw: {
          handlers: {
            ...handlers,
            // Earlier handlers win, so the user handler comes first.
            default: [
              http.get('/api/v3/user', () => {
                servedUsers += 1
                return HttpResponse.json({
                  ...MOCK_USER,
                  flags:
                    guidedSetupFlag === undefined
                      ? {}
                      : { [SeenFlags.GuidedWorkflowSetup]: guidedSetupFlag },
                })
              }),
              ...handlers.default,
            ],
          },
        },
      },
    },
    pageStories.default,
  )
}

/**
 * The intro screen renders before /api/v3/user resolves, but the fork reads the
 * admin's seen-flag at click time. Without waiting, a click can beat the query
 * and an admin who has been taught is treated as one who has not.
 */
const settleUser = async () => {
  await waitFor(() => expect(servedUsers).toBeGreaterThan(0))
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

let localStore: Record<string, string> = {}

describe('the workflow tab intro screen', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => localStore[key] ?? null,
      setItem: (key: string, value: string) => {
        localStore[key] = value
      },
      removeItem: (key: string) => {
        delete localStore[key]
      },
      clear: () => {
        localStore = {}
      },
    })
  })

  afterAll(() => {
    vi.unstubAllGlobals()
    delete (Element.prototype as Partial<Pick<Element, 'scrollIntoView'>>)
      .scrollIntoView
  })

  beforeEach(() => {
    localStore = {}
    servedUsers = 0
  })

  afterEach(() => {
    useAdminWorkflowStore.getState().reset()
  })

  const mountIntro = async (
    story: typeof pageStories.NoWorkflow,
    guidedSetupFlag?: number,
  ) => {
    const Story = introStory(story, guidedSetupFlag)
    await act(async () => {
      render(<Story />)
    })
    await screen.findByText(NEW_HEADER, {}, { timeout: 10000 })
    await settleUser()
  }

  const renderIntro = (guidedSetupFlag?: number) =>
    mountIntro(pageStories.NoWorkflow, guidedSetupFlag)

  it('says what a workflow does, and offers both ways in', async () => {
    await renderIntro()

    expect(screen.getByText(NEW_SUBHEADER)).toBeInTheDocument()
    expect(screen.getByRole('button', GUIDED)).toBeInTheDocument()
    expect(screen.getByRole('button', MANUAL)).toBeInTheDocument()
  })

  it('illustrates a form rather than borrowing the real title', async () => {
    await renderIntro()

    expect(screen.getByText('My form')).toBeInTheDocument()
  })

  it('shows the logo a real form falls back to', async () => {
    await renderIntro()

    expect(screen.getByAltText('FormSG')).toBeInTheDocument()
  })

  describe('the fork', () => {
    it('skips the card for an admin who has been taught', async () => {
      const user = userEvent.setup()
      await renderIntro(1)

      await act(async () => {
        await user.click(screen.getByRole('button', GUIDED))
      })

      expect(
        screen.queryByText(/let's start with step 1/i),
      ).not.toBeInTheDocument()
      await waitFor(() =>
        expect(screen.getAllByTestId(SPOTLIGHT_TEST_ID)).toHaveLength(1),
      )
    })

    it('still shows the card to an admin seeded as pre-existing', async () => {
      const user = userEvent.setup()
      await renderIntro(0)

      await act(async () => {
        await user.click(screen.getByRole('button', GUIDED))
      })

      expect(screen.getByText(/let's start with step 1/i)).toBeInTheDocument()
    })

    it('orients on the welcome card before asking for anything', async () => {
      const user = userEvent.setup()
      await renderIntro()

      await act(async () => {
        await user.click(screen.getByRole('button', GUIDED))
      })

      expect(useAdminWorkflowStore.getState().isGuidedSetup).toBe(true)
      expect(screen.getByText(/let's start with step 1/i)).toBeInTheDocument()
      expect(useAdminWorkflowStore.getState().createOrEditData).toBeNull()
    })

    it('paces the step one decision at a time after the welcome card', async () => {
      const user = userEvent.setup()
      await renderIntro()

      await act(async () => {
        await user.click(screen.getByRole('button', GUIDED))
      })
      await act(async () => {
        await user.click(screen.getByRole('button', { name: /let's go/i }))
      })
      await waitFor(() =>
        expect(screen.getAllByTestId(SPOTLIGHT_TEST_ID)).toHaveLength(1),
      )

      expect(
        screen.getByRole('button', { name: /^continue$/i }),
      ).toBeInTheDocument()
    })

    it('opens every section at once from manual setup', async () => {
      const user = userEvent.setup()
      await renderIntro()

      await act(async () => {
        await user.click(screen.getByRole('button', MANUAL))
      })

      expect(useAdminWorkflowStore.getState().isGuidedSetup).toBe(false)
      expect(screen.queryAllByTestId(SPOTLIGHT_TEST_ID)).toHaveLength(0)
      expect(
        screen.queryByRole('button', { name: /^continue$/i }),
      ).not.toBeInTheDocument()
    })

    it('leaves manual setup without completion reports', async () => {
      const user = userEvent.setup()
      await renderIntro()

      await act(async () => {
        await user.click(screen.getByRole('button', MANUAL))
      })
      await act(async () => {
        useAdminWorkflowStore.getState().setCompletedStep(0)
        useAdminWorkflowStore.getState().setToInactive()
      })

      expect(
        screen.queryByText(/step 1 is the public-facing step/i),
      ).not.toBeInTheDocument()
    })
  })

  describe('while the form is open', () => {
    it.each([
      ['guided', GUIDED],
      ['manual', MANUAL],
    ])(
      'asks the admin to close the form instead of starting %s setup',
      async (_label, button) => {
        const user = userEvent.setup()
        await mountIntro(pageStories.NoWorkflowFormOpen)

        await act(async () => {
          await user.click(screen.getByRole('button', button))
        })

        expect(
          await screen.findByText(
            /you can only edit your workflow when your form is closed/i,
          ),
        ).toBeInTheDocument()
        expect(
          screen.getByRole('button', { name: /go to settings/i }),
        ).toBeInTheDocument()
        expect(useAdminWorkflowStore.getState().createOrEditData).toBeNull()
        expect(
          screen.queryByText(/let's start with step 1/i),
        ).not.toBeInTheDocument()
      },
    )
  })

  it('starts a step straight away from manual setup', async () => {
    const user = userEvent.setup()
    await renderIntro()

    await act(async () => {
      await user.click(screen.getByRole('button', MANUAL))
    })

    expect(useAdminWorkflowStore.getState().createOrEditData).toEqual({
      state: AdminEditWorkflowState.CreatingStep,
    })
  })
})
