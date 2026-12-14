import { useEffect, useRef, useState } from 'react'
import { useFeatureIsOn } from '@growthbook/growthbook-react'

import { featureFlags } from 'formsg-shared/constants'
import type { AdminFeedbackTriggerSource } from 'formsg-shared/types'

import { ADMIN_FEEDBACK_HISTORY_PREFIX } from '~constants/localStorage'
import { useLocalStorage } from '~hooks/useLocalStorage'

import { useEnv } from '~features/env/queries'

import AdminFeedbackBox from '../AdminFeedbackBox'

import {
  formIdSelector,
  isEligibleSelector,
  resetSelector,
  triggerSourceSelector,
  useAdminFeedbackStore,
} from './adminFeedbackStore'

type Prompt = {
  question: 'csat' | 'paired'
  triggerSource: AdminFeedbackTriggerSource
  formId?: string
}

const AdminFeedbackForUser = ({ userId }: { userId: string }) => {
  const { data: { adminFeedbackDisplayFrequency } = {} } = useEnv()
  const rolloutEnabled = useFeatureIsOn(featureFlags.adminFeedbackEaseOfUse)
  const easeEnabled =
    rolloutEnabled ||
    (import.meta.env.DEV && import.meta.env.VITE_ADMIN_EASE_OF_USE === 'true')
  const [prompt, setPrompt] = useState<Prompt | null>(null)

  const adminFeedbackKey = ADMIN_FEEDBACK_HISTORY_PREFIX + userId
  const [lastFeedbackTime, setLastFeedbackTime] =
    useLocalStorage<number>(adminFeedbackKey)
  const isAdminFeedbackEligible = useAdminFeedbackStore(isEligibleSelector)
  const triggerSource = useAdminFeedbackStore(triggerSourceSelector)
  const feedbackFormId = useAdminFeedbackStore(formIdSelector)
  const resetAdminFeedbackEligible = useAdminFeedbackStore(resetSelector)

  const currentTime = useRef(Date.now())
  const showAdminFeedback =
    isAdminFeedbackEligible &&
    (!lastFeedbackTime ||
      (!!adminFeedbackDisplayFrequency &&
        currentTime.current - lastFeedbackTime > adminFeedbackDisplayFrequency))

  useEffect(() => {
    if (!showAdminFeedback || !triggerSource || prompt) return
    setPrompt({
      question: easeEnabled ? 'paired' : 'csat',
      triggerSource,
      formId: feedbackFormId ?? undefined,
    })
    setLastFeedbackTime(currentTime.current)
    resetAdminFeedbackEligible()
  }, [
    showAdminFeedback,
    triggerSource,
    feedbackFormId,
    easeEnabled,
    prompt,
    setLastFeedbackTime,
    resetAdminFeedbackEligible,
  ])

  if (!prompt) return null
  return <AdminFeedbackBox {...prompt} onClose={() => setPrompt(null)} />
}

export const AdminFeedbackContainer = ({ userId }: { userId: string }) => (
  <AdminFeedbackForUser key={userId} userId={userId} />
)
