import type { AdminFeedbackRatingValue } from 'formsg-shared/types'

type SaveOperations = {
  create: (
    rating: AdminFeedbackRatingValue,
    comment?: string,
  ) => Promise<string>
  update: (
    id: string,
    rating: AdminFeedbackRatingValue,
    comment?: string,
  ) => Promise<void>
}

/** Serialise changes within one displayed prompt so a slow edit cannot overwrite Submit. */
export function createFeedbackSaver({ create, update }: SaveOperations) {
  let id: string | undefined
  let confirmedRating: AdminFeedbackRatingValue | undefined
  let pending: Promise<void> = Promise.resolve()

  return (
    rating: AdminFeedbackRatingValue,
    comment?: string,
  ): Promise<void> => {
    const write = pending.then(async () => {
      if (!id) {
        id = await create(rating, comment)
      } else if (rating !== confirmedRating || comment) {
        // Reconfirm the visible score alongside any submitted comment.
        confirmedRating = undefined
        await update(id, rating, comment)
      }
      confirmedRating = rating
    })
    // A failed write still lets the next edit or explicit submission run.
    pending = write.catch(() => undefined)
    return write
  }
}
