import { celebrate, Joi, Segments } from 'celebrate'
import { AuthedSessionData } from 'express-session'
import { MAX_WORKFLOW_REMARKS_LENGTH } from 'formsg-shared/constants'
import moment from 'moment-timezone'

import { createLoggerWithLabel } from '../../../config/logger'
import MailService from '../../../services/mail/mail.service'
import { createReqMeta } from '../../../utils/request'
import { ControllerHandler } from '../../core/core.types'
import { mapRouteError, sendRouteError } from '../submission.utils'

import { stopMultirespondentSubmission } from './multirespondent-submission.service'
import { checkWorkflowActionAllowed } from './workflow-actions.gate'

const logger = createLoggerWithLabel(module)

export const MAX_STOP_NOTIFIED_EMAILS = 30

const validateStopBody = celebrate({
  [Segments.BODY]: Joi.object({
    emails: Joi.array()
      .items(Joi.string().email().lowercase())
      .unique()
      .max(MAX_STOP_NOTIFIED_EMAILS)
      .required(),
    remarks: Joi.string()
      .trim()
      .allow('')
      .max(MAX_WORKFLOW_REMARKS_LENGTH)
      .optional(),
  }),
})

const stopPendingMrfSubmission: ControllerHandler<
  { formId: string; submissionId: string },
  unknown,
  { emails: string[]; remarks?: string }
> = async (req, res) => {
  const { formId, submissionId } = req.params
  const { emails, remarks } = req.body
  const authedUserId = (req.session as AuthedSessionData).user._id
  const logMeta = {
    action: 'stopPendingMrfSubmission',
    formId,
    submissionId,
    ...createReqMeta(req),
  }

  return checkWorkflowActionAllowed({
    userId: authedUserId,
    formId,
    growthbook: req.growthbook,
  })
    .andThen(({ form, user }) =>
      stopMultirespondentSubmission({
        formId,
        formPublicKey: form.publicKey as string,
        submissionId,
        actor: user,
        emails,
        remarks: remarks || undefined,
      }).map((submission) => ({ form, user, submission })),
    )
    .map(async ({ form, submission }) => {
      const stoppedAt = submission.stoppedAt as Date
      logger.info({ message: 'Workflow stopped', meta: logMeta })

      if (emails.length > 0) {
        await MailService.sendMrfWorkflowStoppedEmail({
          emails,
          formId,
          formTitle: form.title,
          responseId: submissionId,
          submissionId,
          timestamp: moment(stoppedAt)
            .tz('Asia/Singapore')
            .format('ddd, DD MMM YYYY hh:mm:ss A'),
          remarks: remarks || undefined,
        }).mapErr((error) =>
          logger.error({
            message: 'Failed to send workflow stopped email',
            meta: logMeta,
            error,
          }),
        )
      }

      return res.json({ stoppedAt: stoppedAt.toISOString() })
    })
    .mapErr((error) => {
      logger.warn({
        message: 'Failed to stop workflow',
        meta: logMeta,
        error,
      })
      return sendRouteError(res, mapRouteError(error))
    })
}

export const handleStopPendingMrfSubmission = [
  validateStopBody,
  stopPendingMrfSubmission,
] as ControllerHandler[]
