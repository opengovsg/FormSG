import type { AdminFeedbackQuestionType } from 'formsg-shared/types'

import { ADMIN_FEEDBACK_HISTORY_PREFIX } from '~constants/localStorage'

import { chooseQuestion, singaporeQuarter } from './feedbackQuestion'

type Selection = {
  questionType: AdminFeedbackQuestionType
  promptPosition?: 'first' | 'later'
}

type DisplayOptions = {
  userId: string
  triggeredAt: number
  frequency: number
  easeEnabled: boolean
  signal: AbortSignal
  show: (selection: Selection) => boolean
  dismiss: () => void
  onDisplayed: (selection: Selection, timestamp: number) => void
}

// Read the original numeric timestamp so older clients' displays still count.
function readNumber(key: string): number | undefined {
  const raw = localStorage.getItem(key)
  if (raw === null) return undefined
  const value: unknown = JSON.parse(raw)
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new Error('Invalid admin feedback history')
  }
  return value
}

export async function displayAdminFeedback(
  options: DisplayOptions,
): Promise<void> {
  const {
    userId,
    triggeredAt,
    frequency,
    easeEnabled,
    signal,
    show,
    dismiss,
    onDisplayed,
  } = options
  const historyKey = ADMIN_FEEDBACK_HISTORY_PREFIX + userId
  const quarterKey = historyKey + '-question-quarter'
  const canDisplay = () =>
    !signal.aborted && document.visibilityState === 'visible'
  if (!canDisplay()) return

  const display = () => {
    if (!canDisplay()) return
    const lastShown = readNumber(historyKey)
    if (
      lastShown !== undefined &&
      (!frequency || triggeredAt - lastShown < frequency)
    )
      return
    const quarter = singaporeQuarter(triggeredAt)
    const lastQuarter = easeEnabled ? readNumber(quarterKey) : undefined
    const selection: Selection = easeEnabled
      ? {
          questionType: chooseQuestion(userId, quarter, lastQuarter),
          promptPosition: quarter === lastQuarter ? 'later' : 'first',
        }
      : { questionType: 'csat' }

    // show commits React synchronously under the lock. An unmounted or hidden
    // prompt consumes neither the cooldown nor the quarterly opportunity.
    if (!show(selection)) return
    if (!canDisplay()) {
      dismiss()
      return
    }
    const now = Date.now()
    try {
      localStorage.setItem(historyKey, JSON.stringify(now))
      if (easeEnabled && lastQuarter !== quarter) {
        try {
          localStorage.setItem(quarterKey, JSON.stringify(quarter))
        } catch (error) {
          if (lastShown === undefined) localStorage.removeItem(historyKey)
          else localStorage.setItem(historyKey, JSON.stringify(lastShown))
          throw error
        }
      }
    } catch {
      dismiss()
      return
    }
    onDisplayed(selection, now)
  }

  try {
    if (navigator.locks) {
      await navigator.locks.request(historyKey, { signal }, display)
    } else if (!easeEnabled) {
      // Retain legacy CSAT on browsers without Web Locks. Defer until after
      // the React effect so the synchronous display commit can run safely.
      await Promise.resolve()
      display()
    }
  } catch {
    // Cancellation, unavailable storage and malformed history skip this
    // trigger. The next trigger reads fresh state and tries again.
  }
}
