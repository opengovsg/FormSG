import { celebrate, Joi, Segments } from 'celebrate'
import {
  PublicSubmittedStep,
  StatusTrackerData,
  StrippedFormWorkflowDto,
} from 'formsg-shared/types'
import { stripWorkflowEmails } from 'formsg-shared/utils/strip-workflow-emails'
import { StatusCodes } from 'http-status-codes'
import { okAsync } from 'neverthrow'

import { createLoggerWithLabel } from '../../config/logger'
import { buildErrorDto } from '../../utils/i18n-error'
import { createReqMeta } from '../../utils/request'
import { ControllerHandler } from '../core/core.types'
import { getMultirespondentSubmission } from '../submission/multirespondent-submission/multirespondent-submission.service'
import { mapRouteError } from '../submission/submission.utils'
import { projectSubmittedStepForPublic } from '../submission/submitted-step-visibility'

const logger = createLoggerWithLabel(module)

const validateGetStatusTrackerParams = celebrate({
  [Segments.BODY]: Joi.object().keys({
    submissionId: Joi.string().required(),
  }),
})

const getStatusTrackerSubmissionData: ControllerHandler<
  { submissionId: string },
  StatusTrackerData | { message: string },
  undefined // no req.body
> = async (req, res) => {
  const { submissionId } = req.params
  const logMeta = {
    action: 'getStatusTrackerSubmissionData',
    ...createReqMeta(req),
    submissionId,
  }

  return okAsync(submissionId)
    .andThen((submissionId) => getMultirespondentSubmission(submissionId))
    .map((submissionData) => {
      // strip emails from submitted steps and workflow
      // drop mongoose internals to extract documentFields (e.g. submittedAt, etc.)
      const strippedSubmittedSteps: PublicSubmittedStep[] | undefined =
        submissionData.submittedSteps?.map(projectSubmittedStepForPublic)

      const strippedWorkflow: StrippedFormWorkflowDto = stripWorkflowEmails(
        submissionData.workflow,
      )

      const statusTrackerData: StatusTrackerData = {
        submittedSteps: strippedSubmittedSteps,
        workflow: strippedWorkflow,
        responseId: submissionData.id,
        form: submissionData.form,
        stoppedAt: submissionData.stoppedAt?.toISOString(),
      }

      // Return relevant data in response
      res.status(StatusCodes.OK).json(statusTrackerData)
    })
    .mapErr((error) => {
      logger.error({
        message: 'Failed to get status tracker submission data',
        meta: { ...logMeta, error: error },
      })

      const { statusCode, ...errorResponse } = mapRouteError(error)
      return res.status(statusCode).json(buildErrorDto(errorResponse))
    })
}

export const handleGetStatusTracker = [
  validateGetStatusTrackerParams,
  getStatusTrackerSubmissionData,
] as ControllerHandler[]
