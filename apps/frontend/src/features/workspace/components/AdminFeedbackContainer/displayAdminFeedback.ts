import { ADMIN_FEEDBACK_HISTORY_PREFIX } from '~constants/localStorage'

type Selection = {
  questionType: 'csat' | 'paired'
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
    const selection: Selection = {
      questionType: easeEnabled ? 'paired' : 'csat',
    }

    // Commit the visible prompt before consuming the shared cooldown.
    if (!show(selection)) return
    if (!canDisplay()) {
      dismiss()
      return
    }
    const now = Date.now()
    try {
      localStorage.setItem(historyKey, JSON.stringify(now))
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
