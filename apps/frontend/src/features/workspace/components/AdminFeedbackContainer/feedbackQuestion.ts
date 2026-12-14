import type { AdminFeedbackTriggerSource } from 'formsg-shared/types'

export const easeTask = {
  'field-edit': 'building',
  publish: 'publishing',
  workflow: 'workflow',
  'download-v1': 'responses',
  'download-v2': 'responses',
} as const satisfies Record<AdminFeedbackTriggerSource, string>
