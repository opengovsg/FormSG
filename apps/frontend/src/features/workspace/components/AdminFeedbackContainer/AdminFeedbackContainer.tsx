import { useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useFeatureIsOn } from '@growthbook/growthbook-react'

import { featureFlags } from 'formsg-shared/constants'
import type {
  AdminFeedbackQuestionType,
  AdminFeedbackTriggerSource,
} from 'formsg-shared/types'

import { logFeedbackDisplay } from '~features/analytics/AnalyticsEventService'
import { useEnv } from '~features/env/queries'

import AdminFeedbackBox from '../AdminFeedbackBox'

import { useAdminFeedbackStore } from './adminFeedbackStore'
import { displayAdminFeedback } from './displayAdminFeedback'

type Prompt = {
  question: AdminFeedbackQuestionType
  triggerSource: AdminFeedbackTriggerSource
  formId?: string
}

// Every trigger creates a new immutable store snapshot. Keep its owner across
// unmounts and Strict Mode replays without retaining old snapshots.
const triggerOwners = new WeakMap<
  ReturnType<typeof useAdminFeedbackStore.getState>,
  string
>()

function AdminFeedbackForUser({ userId }: { userId: string }) {
  const { data: env } = useEnv()
  const rolloutEnabled = useFeatureIsOn(featureFlags.adminFeedbackEaseOfUse)
  const easeEnabled =
    rolloutEnabled ||
    (import.meta.env.DEV && import.meta.env.VITE_ADMIN_EASE_OF_USE === 'true')
  const trigger = useAdminFeedbackStore()
  const [prompt, setPrompt] = useState<Prompt | null>(null)
  const promptElement = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const { triggerSource, triggeredAt, formId } = trigger
    if (!triggerSource || triggeredAt === null) return
    const finishTrigger = () => {
      if (useAdminFeedbackStore.getState() === trigger) trigger.reset()
    }
    const owner = triggerOwners.get(trigger)
    if ((owner !== undefined && owner !== userId) || promptElement.current) {
      finishTrigger()
      return
    }

    triggerOwners.set(trigger, userId)
    if (!env) return
    const controller = new AbortController()
    void displayAdminFeedback({
      userId,
      triggeredAt,
      frequency: env.adminFeedbackDisplayFrequency,
      easeEnabled,
      signal: controller.signal,
      show: ({ questionType }) => {
        if (useAdminFeedbackStore.getState() !== trigger) return false
        flushSync(() =>
          setPrompt({
            question: questionType,
            triggerSource,
            formId: formId ?? undefined,
          }),
        )
        return !!promptElement.current?.isConnected
      },
      dismiss: () => flushSync(() => setPrompt(null)),
      onDisplayed: (selection, timestamp) => {
        if (formId)
          void logFeedbackDisplay(formId, {
            ...selection,
            triggerSource,
            displayedAt: new Date(timestamp).toISOString(),
          })
      },
    }).finally(() => {
      if (!controller.signal.aborted) finishTrigger()
    })
    return () => controller.abort()
  }, [userId, trigger, easeEnabled, env])

  if (!prompt) return null
  return (
    <div ref={promptElement} style={{ display: 'contents' }}>
      <AdminFeedbackBox {...prompt} onClose={() => setPrompt(null)} />
    </div>
  )
}

export const AdminFeedbackContainer = ({ userId }: { userId: string }) => (
  <AdminFeedbackForUser key={userId} userId={userId} />
)
