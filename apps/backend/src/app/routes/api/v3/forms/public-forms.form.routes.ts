import { Router } from 'express'

import { withUserAuthentication } from '../../../../modules/auth/auth.middlewares'
import { ensureFormNotArchivePending } from '../../../../modules/form/archive/form-archive.middleware'
import * as PublicFormController from '../../../../modules/form/public-form/public-form.controller'
import * as WogaaController from '../../../../modules/wogaa/wogaa.controller'
import { ErrorPrefix } from '../../../../utils/i18n/prefix'

import { authAndInjectFeedbackFormUrl } from './public-form.middleware'

export const PublicFormsFormRouter = Router()

const blockIfArchivePending = ensureFormNotArchivePending(
  ErrorPrefix.PublicForm,
)

/**
 * Returns the specified form to the user, along with any
 * identify information obtained from Singpass/Corppass/MyInfo.
 *
 * WARNING: TemperatureSG batch jobs rely on this endpoint to
 * retrieve the master list of personnel for daily reporting.
 * Please strictly ensure backwards compatibility.
 * @route GET /:formId
 *
 * @returns 200 with form when form exists and is public
 * @returns 404 when form is private or form with given ID does not exist
 * @returns 410 when form is archived
 * @returns 500 when database error occurs
 */
PublicFormsFormRouter.route('/:formId([a-fA-F0-9]{24})').get(
  blockIfArchivePending,
  WogaaController.handleFormView,
  PublicFormController.handleGetPublicForm,
)

/**
 * Returns a sample submission response of the specified form to the user
 *
 * @route GET /:formId/sample-submission
 *
 * @returns 200 with form when form exists and is public
 * @returns 404 when form is private or form with given ID does not exist
 * @returns 410 when form is archived
 * @returns 500 when database error occurs
 */
PublicFormsFormRouter.route('/:formId([a-fA-F0-9]{24})/sample-submission').get(
  PublicFormController.handleGetPublicFormSampleSubmission,
)
/**
 * TODO: (Kill Email Mode) Remove this route after kill email mode is fully implemented.
 *
 * @route GET /admin-use-email-feedback
 *
 * @returns 200 with form when form exists and is public
 * @returns 401 when user is not logged in
 * @returns 404 when form is private or form with given ID does not exist
 * @returns 410 when form is archived
 * @returns 500 when database error occurs
 */
PublicFormsFormRouter.route('/admin-use-email-feedback').get(
  withUserAuthentication,
  authAndInjectFeedbackFormUrl,
  PublicFormController.handleGetPublicForm,
)
