import type {
  AdminFeedbackQuestionType,
  AdminFeedbackTriggerSource,
} from 'formsg-shared/types'

export const easeTask = {
  'field-edit': 'building',
  publish: 'publishing',
  workflow: 'workflow',
  'download-v1': 'responses',
  'download-v2': 'responses',
} as const satisfies Record<AdminFeedbackTriggerSource, string>

export function singaporeQuarter(timestamp: number) {
  const date = new Date(timestamp + 8 * 60 * 60 * 1000)
  return date.getUTCFullYear() * 4 + Math.floor(date.getUTCMonth() / 3)
}

export function chooseQuestion(
  userId: string,
  quarter: number,
  lastQuarter?: number,
): AdminFeedbackQuestionType {
  if (quarter === lastQuarter) return 'easeOfUse'
  // Stable allocation makes refreshes and retries repeatable.
  let hash = 2166136261
  for (const char of userId + ':' + quarter) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  }
  return (hash >>> 0) % 100 < 20 ? 'csat' : 'easeOfUse'
}
