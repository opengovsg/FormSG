import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ADMIN_FEEDBACK_HISTORY_PREFIX } from '~constants/localStorage'

import { useAdminFeedbackStore } from './adminFeedbackStore'
import { displayAdminFeedback } from './displayAdminFeedback'
import { singaporeQuarter } from './feedbackQuestion'

const userId = 'review-admin'
const historyKey = ADMIN_FEEDBACK_HISTORY_PREFIX + userId
const quarterKey = historyKey + '-question-quarter'
const time = Date.parse('2026-10-01T00:00:00+08:00')

const options = () => ({
  userId,
  triggeredAt: Date.now(),
  frequency: 100,
  easeEnabled: true,
  signal: new AbortController().signal,
  show: vi.fn(() => true),
  dismiss: vi.fn(),
  onDisplayed: vi.fn(),
})

describe('admin feedback display', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(time)
    localStorage.clear()
    let queue = Promise.resolve()
    vi.stubGlobal('navigator', {
      locks: {
        request: (_name: string, _options: unknown, run: () => void) => {
          queue = queue.then(run)
          return queue
        },
      },
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    vi.useRealTimers()
    localStorage.clear()
    useAdminFeedbackStore.getState().reset()
  })

  it('serializes two tabs through visible commit and records one display', async () => {
    const a = options()
    const b = options()
    await Promise.all([displayAdminFeedback(a), displayAdminFeedback(b)])
    expect(a.show).toHaveBeenCalledOnce()
    expect(b.show).not.toHaveBeenCalled()
    expect(a.onDisplayed).toHaveBeenCalledWith(
      expect.objectContaining({ promptPosition: 'first' }),
      time,
    )
    expect(b.onDisplayed).not.toHaveBeenCalled()
    expect(Number(localStorage.getItem(historyKey))).toBe(time)
    expect(Number(localStorage.getItem(quarterKey))).toBe(
      singaporeQuarter(time),
    )
  })

  it('leaves history available to another tab if the first prompt never mounts', async () => {
    const a = options()
    a.show.mockReturnValue(false)
    const b = options()
    await Promise.all([displayAdminFeedback(a), displayAdminFeedback(b)])
    expect(a.onDisplayed).not.toHaveBeenCalled()
    expect(b.onDisplayed).toHaveBeenCalledOnce()
    expect(b.show).toHaveBeenCalledWith(
      expect.objectContaining({ promptPosition: 'first' }),
    )
  })

  it('reads legacy cooldown and measures eligibility against the actual trigger time', async () => {
    localStorage.setItem(historyKey, JSON.stringify(time - 50))
    const a = options()
    vi.setSystemTime(time + 1000)
    await displayAdminFeedback(a)
    expect(a.show).not.toHaveBeenCalled()
    const b = options()
    await displayAdminFeedback(b)
    expect(b.show).toHaveBeenCalledOnce()
    useAdminFeedbackStore.getState().setEligible('workflow')
    expect(useAdminFeedbackStore.getState().triggeredAt).toBe(time + 1000)
  })

  it('allows a display at the exact end of the cooldown', async () => {
    localStorage.setItem(historyKey, JSON.stringify(time - 100))
    const a = options()
    await displayAdminFeedback(a)
    expect(a.show).toHaveBeenCalledOnce()
  })

  it('uses trigger quarter even when the lock is granted in the next quarter', async () => {
    const a = { ...options(), triggeredAt: time - 1 }
    await displayAdminFeedback(a)
    expect(Number(localStorage.getItem(quarterKey))).toBe(
      singaporeQuarter(time - 1),
    )
    vi.setSystemTime(time + 101)
    const b = options()
    await displayAdminFeedback(b)
    expect(b.show).toHaveBeenCalledWith(
      expect.objectContaining({ promptPosition: 'first' }),
    )
  })

  it('remembers the active quarter through rollout toggles', async () => {
    const a = options()
    a.easeEnabled = false
    await displayAdminFeedback(a)
    expect(a.show).toHaveBeenCalledWith({ questionType: 'csat' })
    expect(localStorage.getItem(quarterKey)).toBeNull()
    vi.setSystemTime(time + 101)
    const b = options()
    await displayAdminFeedback(b)
    expect(b.show).toHaveBeenCalledWith(
      expect.objectContaining({ promptPosition: 'first' }),
    )
    vi.setSystemTime(time + 202)
    await displayAdminFeedback({ ...options(), easeEnabled: false })
    vi.setSystemTime(time + 303)
    const c = options()
    await displayAdminFeedback(c)
    expect(c.show).toHaveBeenCalledWith({
      questionType: 'easeOfUse',
      promptPosition: 'later',
    })
  })

  it('keeps history intact when hidden, aborted or storage is unavailable', async () => {
    const visibility = vi
      .spyOn(document, 'visibilityState', 'get')
      .mockReturnValue('hidden')
    const a = options()
    await displayAdminFeedback(a)
    expect(a.show).not.toHaveBeenCalled()
    visibility.mockReturnValue('visible')
    const controller = new AbortController()
    const pending = displayAdminFeedback({ ...a, signal: controller.signal })
    controller.abort()
    await pending
    expect(a.show).not.toHaveBeenCalled()
    const failure = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw Error('unavailable')
      })
    await displayAdminFeedback(a)
    expect(a.dismiss).toHaveBeenCalledOnce()
    expect(a.onDisplayed).not.toHaveBeenCalled()
    failure.mockRestore()
    expect(localStorage.getItem(historyKey)).toBeNull()
    await displayAdminFeedback(a)
    expect(a.onDisplayed).toHaveBeenCalledOnce()
  })

  it('rolls back the cooldown if the quarterly write fails', async () => {
    const original = Storage.prototype.setItem
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key,
      value,
    ) {
      if (key === quarterKey) throw Error('out of space')
      return original.call(this, key, value)
    })
    const a = options()
    await displayAdminFeedback(a)
    expect(a.dismiss).toHaveBeenCalledOnce()
    expect(a.onDisplayed).not.toHaveBeenCalled()
    expect(localStorage.getItem(historyKey)).toBeNull()
  })

  it('rechecks visibility after mounting and retains a confirmed display if telemetry fails', async () => {
    const visibility = vi
      .spyOn(document, 'visibilityState', 'get')
      .mockReturnValue('visible')
    const a = options()
    a.show.mockImplementation(() => {
      visibility.mockReturnValue('hidden')
      return true
    })
    await displayAdminFeedback(a)
    expect(a.dismiss).toHaveBeenCalledOnce()
    expect(localStorage.getItem(historyKey)).toBeNull()
    visibility.mockReturnValue('visible')
    const b = options()
    b.onDisplayed.mockImplementation(() => {
      throw Error('analytics failure')
    })
    await displayAdminFeedback(b)
    expect(Number(localStorage.getItem(historyKey))).toBe(time)
    const c = options()
    await displayAdminFeedback(c)
    expect(c.show).not.toHaveBeenCalled()
  })

  it('retains legacy CSAT without Web Locks and skips experiment prompts', async () => {
    vi.stubGlobal('navigator', {})
    const a = options()
    await displayAdminFeedback(a)
    expect(a.show).not.toHaveBeenCalled()
    const b = { ...options(), easeEnabled: false }
    await displayAdminFeedback(b)
    expect(b.show).toHaveBeenCalledWith({ questionType: 'csat' })
  })
})
