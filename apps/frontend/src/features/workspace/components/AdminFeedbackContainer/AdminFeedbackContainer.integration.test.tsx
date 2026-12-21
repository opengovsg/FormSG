import { act, fireEvent, render, screen } from '@testing-library/react'

import { ADMIN_FEEDBACK_HISTORY_PREFIX } from '~constants/localStorage'

import { logAnalyticsEvent } from '~features/analytics/AnalyticsEventService'

import { AdminFeedbackContainer } from './AdminFeedbackContainer'
import { useAdminFeedbackStore } from './adminFeedbackStore'

const config = vi.hoisted(() => ({
  easeEnabled: true,
  env: { adminFeedbackDisplayFrequency: 28 * 24 * 60 * 60 * 1000 },
}))
vi.mock('~features/analytics/AnalyticsEventService', () => ({
  logAnalyticsEvent: vi.fn(),
}))
vi.mock('@growthbook/growthbook-react', () => ({
  useFeatureIsOn: () => config.easeEnabled,
}))
vi.mock('~features/env/queries', () => ({
  useEnv: () => ({ data: config.env }),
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

beforeEach(() => {
  config.easeEnabled = true
  localStorage.clear()
  vi.clearAllMocks()
})
afterEach(() => {
  useAdminFeedbackStore.getState().reset()
  localStorage.clear()
})

it.each([
  [true, 'paired'],
  [false, 'csat'],
] as const)(
  'freezes %s rollout at display and starts the shared cooldown',
  async (enabled, question) => {
    config.easeEnabled = enabled
    const view = render(<AdminFeedbackContainer userId={userId} />)
    act(() => useAdminFeedbackStore.getState().setEligible('publish', 'form-a'))
    const prompt = await screen.findByRole('button', {
      name: question + ' publish',
    })
    expect(localStorage.getItem(historyKey)).toBeTruthy()
    expect(logAnalyticsEvent).toHaveBeenCalledTimes(enabled ? 1 : 0)
    if (enabled)
      expect(logAnalyticsEvent).toHaveBeenCalledWith('form-a', {
        type: 'admin.feedback.paired.displayed',
        content: { displayId: expect.any(String), triggerSource: 'publish' },
      })

    config.easeEnabled = !enabled
    view.rerender(<AdminFeedbackContainer userId={userId} />)
    expect(screen.getByRole('button', { name: question + ' publish' })).toBe(
      prompt,
    )
    expect(logAnalyticsEvent).toHaveBeenCalledTimes(enabled ? 1 : 0)
    fireEvent.click(prompt)
    act(() =>
      useAdminFeedbackStore.getState().setEligible('workflow', 'form-b'),
    )
    expect(screen.queryByRole('button')).toBeNull()
  },
)

it('records a background prompt only once it becomes visible', async () => {
  const visibility = vi
    .spyOn(document, 'visibilityState', 'get')
    .mockReturnValue('hidden')
  try {
    render(<AdminFeedbackContainer userId={userId} />)
    act(() => useAdminFeedbackStore.getState().setEligible('publish', 'form-a'))
    await screen.findByRole('button', { name: 'paired publish' })
    expect(logAnalyticsEvent).not.toHaveBeenCalled()
    visibility.mockReturnValue('visible')
    fireEvent(document, new Event('visibilitychange'))
    fireEvent(document, new Event('visibilitychange'))
    expect(logAnalyticsEvent).toHaveBeenCalledTimes(1)
  } finally {
    visibility.mockRestore()
  }
})
