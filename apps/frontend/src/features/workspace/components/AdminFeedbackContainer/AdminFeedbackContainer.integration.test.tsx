import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'

import { ADMIN_FEEDBACK_HISTORY_PREFIX } from '~constants/localStorage'
import { logFeedbackDisplay } from '~features/analytics/AnalyticsEventService'

import { AdminFeedbackContainer } from './AdminFeedbackContainer'
import { useAdminFeedbackStore } from './adminFeedbackStore'
import { singaporeQuarter } from './feedbackQuestion'

const config = vi.hoisted(() => ({
  easeEnabled: true,
  env: { adminFeedbackDisplayFrequency: 28 * 24 * 60 * 60 * 1000 },
}))
vi.mock('@growthbook/growthbook-react', () => ({
  useFeatureIsOn: () => config.easeEnabled,
}))
vi.mock('~features/env/queries', () => ({
  useEnv: () => ({ data: config.env }),
}))
vi.mock('~features/analytics/AnalyticsEventService', () => ({
  logFeedbackDisplay: vi.fn(),
}))
// Exercise actual container, trigger store, local history and React commits.
// The child exposes the selected question so a flag update can be observed.
vi.mock('../AdminFeedbackBox', () => ({
  default: ({
    question,
    triggerSource,
    onClose,
  }: {
    question: string
    triggerSource: string
    onClose: () => void
  }) => (
    <button onClick={onClose}>
      {question} {triggerSource}
    </button>
  ),
}))

const userId = 'test-admin'
const historyKey = ADMIN_FEEDBACK_HISTORY_PREFIX + userId
const quarterKey = historyKey + '-question-quarter'

beforeEach(() => {
  config.easeEnabled = true
  localStorage.clear()
  vi.clearAllMocks()
  Object.defineProperty(navigator, 'locks', {
    configurable: true,
    value: {
      request: (_key: string, _options: LockOptions, grant: () => void) =>
        Promise.resolve().then(grant),
    },
  })
})
afterEach(() => {
  cleanup()
  useAdminFeedbackStore.getState().reset()
  localStorage.clear()
  Reflect.deleteProperty(navigator, 'locks')
})

it('keeps the visible ease question and logs only once when rollout switches off', async () => {
  localStorage.setItem(quarterKey, String(singaporeQuarter(Date.now())))
  const view = render(<AdminFeedbackContainer userId={userId} />)
  act(() => useAdminFeedbackStore.getState().setEligible('publish', 'form-a'))
  const prompt = await screen.findByRole('button', {
    name: 'easeOfUse publish',
  })
  expect(logFeedbackDisplay).toHaveBeenCalledWith(
    'form-a',
    expect.objectContaining({
      questionType: 'easeOfUse',
      triggerSource: 'publish',
      promptPosition: 'later',
    }),
  )
  config.easeEnabled = false
  view.rerender(<AdminFeedbackContainer userId={userId} />)
  expect(screen.getByRole('button', { name: 'easeOfUse publish' })).toBe(prompt)
  fireEvent.click(prompt)
  act(() => useAdminFeedbackStore.getState().setEligible('workflow', 'form-b'))
  await waitFor(() =>
    expect(useAdminFeedbackStore.getState().isEligible).toBe(false),
  )
  expect(screen.queryByRole('button')).toBeNull()
  expect(logFeedbackDisplay).toHaveBeenCalledTimes(1)
})

it('an off-path display starts cooldown but leaves the quarterly opportunity available', async () => {
  config.easeEnabled = false
  const view = render(<AdminFeedbackContainer userId={userId} />)
  act(() => useAdminFeedbackStore.getState().setEligible('publish', 'form-a'))
  fireEvent.click(await screen.findByRole('button', { name: 'csat publish' }))
  expect(localStorage.getItem(historyKey)).toBeTruthy()
  expect(localStorage.getItem(quarterKey)).toBeNull()
  expect(vi.mocked(logFeedbackDisplay).mock.calls[0][1]).not.toHaveProperty(
    'promptPosition',
  )
  localStorage.setItem(
    historyKey,
    String(Date.now() - config.env.adminFeedbackDisplayFrequency - 1),
  )
  config.easeEnabled = true
  view.rerender(<AdminFeedbackContainer userId={userId} />)
  act(() => useAdminFeedbackStore.getState().setEligible('workflow', 'form-b'))
  await waitFor(() => expect(logFeedbackDisplay).toHaveBeenCalledTimes(2))
  expect(logFeedbackDisplay).toHaveBeenLastCalledWith(
    'form-b',
    expect.objectContaining({
      triggerSource: 'workflow',
      promptPosition: 'first',
    }),
  )
})

it('a pending claim cannot transfer the old trigger to another admin', async () => {
  const grants: Array<() => void> = []
  Object.defineProperty(navigator, 'locks', {
    configurable: true,
    value: {
      request: (_key: string, _options: LockOptions, grant: () => void) =>
        new Promise<void>((resolve) => {
          grants.push(() => {
            grant()
            resolve()
          })
        }),
    },
  })
  const view = render(<AdminFeedbackContainer userId="first-admin" />)
  act(() =>
    useAdminFeedbackStore.getState().setEligible('publish', 'first-form'),
  )
  expect(grants.length).toBeGreaterThan(0)
  view.rerender(<AdminFeedbackContainer userId="next-admin" />)
  await act(async () => {
    for (const grant of grants.splice(0)) grant()
  })
  expect(screen.queryByRole('button')).toBeNull()
  expect(logFeedbackDisplay).not.toHaveBeenCalled()
  act(() =>
    useAdminFeedbackStore.getState().setEligible('workflow', 'next-form'),
  )
  await act(async () => {
    for (const grant of grants.splice(0)) grant()
  })
  expect(await screen.findByRole('button', { name: /workflow/ })).toBeVisible()
  expect(logFeedbackDisplay).toHaveBeenCalledTimes(1)
  expect(logFeedbackDisplay).toHaveBeenCalledWith(
    'next-form',
    expect.anything(),
  )
})

it('discards a background completion even if the admin returns before the layout mounts', () => {
  const visibility = vi
    .spyOn(document, 'visibilityState', 'get')
    .mockReturnValue('hidden')
  try {
    useAdminFeedbackStore.getState().setEligible('download-v2', 'form-a')
    visibility.mockReturnValue('visible')
    render(<AdminFeedbackContainer userId={userId} />)
    expect(useAdminFeedbackStore.getState().isEligible).toBe(false)
    expect(screen.queryByRole('button')).toBeNull()
    expect(logFeedbackDisplay).not.toHaveBeenCalled()
  } finally {
    visibility.mockRestore()
  }
})
