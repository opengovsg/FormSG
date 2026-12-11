import create from 'zustand'
import { devtools } from 'zustand/middleware'

import { AdminFeedbackTriggerSource } from 'formsg-shared/types'

type AdminFeedbackStore = {
  triggeredAt: number | null
  isEligible: boolean
  triggerSource: AdminFeedbackTriggerSource | null
  formId: string | null
  setEligible: (source: AdminFeedbackTriggerSource, formId?: string) => void
  reset: () => void
}

const INITIAL_STATE = {
  triggeredAt: null,
  isEligible: false,
  triggerSource: null,
  formId: null,
}

export const useAdminFeedbackStore = create<AdminFeedbackStore>()(
  devtools((set) => ({
    ...INITIAL_STATE,
    setEligible: (source, formId) => {
      // A background task can finish before the layout or environment is ready.
      if (document.visibilityState !== 'visible') return
      set({
        triggeredAt: Date.now(),
        isEligible: true,
        triggerSource: source,
        formId: formId ?? null,
      })
    },
    reset: () => set(INITIAL_STATE),
  })),
)
