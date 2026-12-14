import { UserDto } from './user'

export type AdminFeedbackTriggerSource =
  | 'field-edit'
  | 'publish'
  | 'workflow'
  | 'download-v1'
  | 'download-v2'

/** The shared 1-5 scale for satisfaction and task ease. Deliberately distinct from the legacy thumbs data. */
export type AdminFeedbackRatingValue = 1 | 2 | 3 | 4 | 5

export type AdminFeedbackScore =
  | { csat: AdminFeedbackRatingValue; easeOfUse?: never }
  | { easeOfUse: AdminFeedbackRatingValue; csat?: never }

export type AdminFeedbackQuestionType = keyof AdminFeedbackScore

export type AdminFeedbackBase = {
  surveyVersion?: 'paired'
  displayId?: string
  /** @deprecated Legacy thumbs (0/1) key. Kept for historical rows; new rows use `csat`. */
  rating?: number
  /** CSAT: the 1-5 star satisfaction score. Own key so it never mixes with legacy `rating`. */
  csat?: AdminFeedbackRatingValue
  easeOfUse?: AdminFeedbackRatingValue
  comment?: string
  triggerSource?: AdminFeedbackTriggerSource
  formId?: string
  /** True if the feedback was edited (star or comment) after creation. */
  feedbackChanged?: boolean
  userId?: UserDto['_id']
  created?: Date
  lastModified?: Date
}

export type AdminFeedbackDto = AdminFeedbackBase & { _id: string }
