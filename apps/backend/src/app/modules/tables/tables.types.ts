export type TablesAnswer = string | string[] | string[][]

export type TablesQuestion = {
  id: string
  title: string
  type: string
  options?: string[]
  columns?: string[]
  /** Missing when the respondent did not see the question. */
  answer?: TablesAnswer
  /** Set on a question that is no longer in the form. */
  deleted?: true
}

/** The answers to the questions that the respondent saw, by field ID. */
export type ShownAnswers = Map<string, TablesAnswer>

export type TablesSubmission = {
  id: string
  step: number
  /** ISO 8601 in UTC, with milliseconds. */
  submittedAt: string
}
