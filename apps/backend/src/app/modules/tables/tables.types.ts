import { TablesFilledIn } from 'formsg-shared/types'

export type TablesAnswer = string | string[] | string[][]

export type TablesQuestion = {
  id: string
  title: string
  type: string
  options?: string[]
  columns?: string[]
  /** Missing when the respondent did not see the question. */
  answer?: TablesAnswer
  /** The respondent removed the answer that Tables had filled in. */
  cleared?: true
  /** Set on a question that is no longer in the form. */
  deleted?: true
}

/** The answers to the questions that the respondent saw, by field ID. */
export type ShownAnswers = Map<string, TablesAnswer>

/** The person who made a submission, and what the browser says they saw. */
export type TablesSubmitter = {
  /** From the login that the server verified, and nothing else. */
  nric?: string
  filledIn?: TablesFilledIn
}

/** Whose row to update, and the questions that they saw an answer in. */
export type TablesUpdate = {
  prefillId: string
  nric: string
  filledInIds: Set<string>
}

export type TablesSubmission = {
  id: string
  step: number
  /** ISO 8601 in UTC, with milliseconds. */
  submittedAt: string
}
