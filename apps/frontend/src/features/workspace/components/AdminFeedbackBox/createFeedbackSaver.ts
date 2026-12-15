import type {
  AdminFeedbackQuestionType,
  AdminFeedbackRatingValue,
  AdminFeedbackScore,
} from 'formsg-shared/types'

export type Ratings = Partial<
  Record<AdminFeedbackQuestionType, AdminFeedbackRatingValue>
>
type SaveOperations = {
  create: (score: AdminFeedbackScore) => Promise<string>
  update: (id: string, score: Ratings, comment?: string) => Promise<void>
}

/** Queue writes for a single prompt, including Submit retries. */
export function createFeedbackSaver({ create, update }: SaveOperations) {
  let id: string | undefined
  const confirmed: Ratings = {}
  let pending: Promise<void> = Promise.resolve()

  return (ratings: Ratings, comment?: string): Promise<void> => {
    const write = pending.then(async () => {
      for (const key of ['easeOfUse', 'csat'] as const) {
        const rating = ratings[key]
        if (!rating || rating === confirmed[key]) continue
        const score =
          key === 'easeOfUse' ? { easeOfUse: rating } : { csat: rating }
        // A failed reply leaves the server's value uncertain. Retry even if
        // the next edit restores the last successfully confirmed score.
        delete confirmed[key]
        if (id) await update(id, score)
        else id = await create(score)
        confirmed[key] = rating
      }
      if (comment && id) await update(id, {}, comment)
    })
    pending = write.catch(() => undefined)
    return write
  }
}
