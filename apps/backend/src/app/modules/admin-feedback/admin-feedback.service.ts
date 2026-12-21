import { AdminFeedbackRatingValue } from 'formsg-shared/types'
import { isEmpty } from 'lodash'
import mongoose from 'mongoose'
import { errAsync, okAsync, ResultAsync } from 'neverthrow'

import { createLoggerWithLabel } from '../../config/logger'
import getAdminFeedbackModel from '../../models/admin_feedback.server.model'
import { DatabaseError } from '../core/core.errors'

import { MissingAdminFeedbackError } from './admin-feedback.errors'

const AdminFeedbackModel = getAdminFeedbackModel(mongoose)
const logger = createLoggerWithLabel(module)

export type Feedback = {
  comment?: string
  /** @deprecated Legacy thumbs (0/1). New rows write `csat`. */
  rating?: number
  easeOfUse?: AdminFeedbackRatingValue
  csat?: AdminFeedbackRatingValue
  /** True if the feedback was edited (score or comment) after creation. */
  feedbackChanged?: boolean
}

/**
 * Inserts given admin feedback to the database.
 * The first rating creates the record. Only paired surveys can add the other
 * star rating to this same record later.
 * @param userId the userId of the admin that provided the feedback
 * @param rating the legacy thumbs score (0 for down, 1 for up)
 * @param csat the 1-5 star satisfaction score to insert
 * @param comment the feedback comment to insert if available
 * @returns ok(IAdminFeedbackSchema) if successfully inserted
 * @returns err(DatabaseError) on database error
 */
export const insertAdminFeedback = ({
  userId,
  rating,
  easeOfUse,
  csat,
  comment,
  triggerSource,
  surveyVersion,
  displayId,
  formId,
}: {
  userId: string
  rating?: number
  easeOfUse?: AdminFeedbackRatingValue
  csat?: AdminFeedbackRatingValue
  comment?: string
  triggerSource?: string
  surveyVersion?: 'paired'
  displayId?: string
  formId?: string
}) => {
  return ResultAsync.fromPromise(
    AdminFeedbackModel.create({
      userId,
      rating,
      csat,
      easeOfUse,
      comment,
      triggerSource,
      surveyVersion,
      displayId,
      formId,
    }),
    (error) => {
      logger.error({
        message: 'Database error when creating admin feedback document',
        meta: {
          action: 'insertAdminFeedback',
          userId,
        },
        error,
      })

      return new DatabaseError('Admin feedback could not be created')
    },
  )
}

/**
 * Updates admin feedback in the database.
 * Will not update a previous value if that field is undefined.
 * @param feedbackId the id of the admin feedback to update
 * @param userId the id of the admin
 * @param comment the feedback comment to insert
 * @param rating the legacy thumbs score (0 for down, 1 for up)
 * @param csat the 1-5 star satisfaction score to insert
 * @returns ok(IAdminFeedbackSchema) if successfully inserted
 * @returns err(MissingAdminFeedbackError) if feedback document with the same feedbackId and userId is not found
 * @returns err(DatabaseError) on database error
 */
export const updateAdminFeedback = ({
  feedbackId,
  userId,
  comment,
  rating,
  easeOfUse,
  csat,
}: {
  feedbackId: string
  userId: string
  comment?: string
  rating?: number
  easeOfUse?: AdminFeedbackRatingValue
  csat?: AdminFeedbackRatingValue
}) => {
  const updateObj: Partial<Feedback> = {
    ...(comment !== undefined && { comment }),
    ...(rating !== undefined && { rating }),
    ...(easeOfUse !== undefined && { easeOfUse }),
    ...(csat !== undefined && { csat }),
  }
  if (isEmpty(updateObj)) return okAsync(null)
  updateObj.feedbackChanged = true

  // A historical single-question record may only change its existing score.
  const starField = easeOfUse !== undefined ? 'easeOfUse' : 'csat'
  const updatingStar = easeOfUse !== undefined || csat !== undefined

  return ResultAsync.fromPromise(
    AdminFeedbackModel.findOneAndUpdate(
      {
        _id: feedbackId,
        userId,
        ...(updatingStar && {
          $or: [
            { surveyVersion: 'paired' },
            { [starField]: { $exists: true } },
          ],
        }),
        ...(rating !== undefined && { rating: { $exists: true } }),
      },
      { $set: updateObj },
      { returnDocument: 'before', projection: { csat: 1, triggerSource: 1 } },
    ),
    (error) => {
      logger.error({
        message: 'Database error when updating admin feedback document',
        meta: {
          action: 'updateAdminFeedback',
          feedbackId,
          userId,
        },
        error,
      })

      return new DatabaseError('Admin feedback could not be updated')
    },
  ).andThen((previousFeedback) => {
    if (!previousFeedback) {
      logger.error({
        message: 'Unable to retrieve feedback document',
        meta: {
          action: 'updateAdminFeedback',
          feedbackId,
          userId,
        },
      })
      return errAsync(new MissingAdminFeedbackError())
    }
    return okAsync(previousFeedback)
  })
}
