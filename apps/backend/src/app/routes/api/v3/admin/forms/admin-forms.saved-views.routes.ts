import { Router } from 'express'

import * as AdminFormController from '../../../../../modules/form/admin-form/admin-form.controller'
import { ensureFormNotArchivePending } from '../../../../../modules/form/archive/form-archive.middleware'
import { ErrorPrefix } from '../../../../../utils/i18n/prefix'

export const AdminFormsSavedViewsRouter = Router()

const blockIfArchivePending = ensureFormNotArchivePending(ErrorPrefix.AdminForm)

/**
 * Creates a saved view.
 * @route POST /admin/forms/:formId/saved-views
 * @group admin
 * @produces application/json
 * @consumes application/json
 * @returns 200 with the form's saved views when successfully created
 * @returns 403 when user does not have permissions to edit the form
 * @returns 404 when form cannot be found
 * @returns 422 when user in session cannot be retrieved from the database
 * @returns 500 when database error occurs
 */
AdminFormsSavedViewsRouter.route('/:formId([a-fA-F0-9]{24})/saved-views').post(
  blockIfArchivePending,
  AdminFormController.handleCreateSavedView,
)

/**
 * Replaces a saved view's name, filter, sort and columns, keeping its id.
 * @route PUT /admin/forms/:formId/saved-views/:savedViewId
 * @group admin
 * @produces application/json
 * @consumes application/json
 * @returns 200 with the form's saved views when successfully updated
 * @returns 403 when user does not have permissions to edit the form
 * @returns 404 when form or saved view cannot be found
 * @returns 422 when user in session cannot be retrieved from the database
 * @returns 500 when database error occurs
 */
AdminFormsSavedViewsRouter.route(
  '/:formId([a-fA-F0-9]{24})/saved-views/:savedViewId([a-fA-F0-9]{24})',
).put(blockIfArchivePending, AdminFormController.handleUpdateSavedView)

/**
 * Deletes a saved view.
 * @route DELETE /admin/forms/:formId/saved-views/:savedViewId
 * @group admin
 * @produces application/json
 * @returns 200 with the form's remaining saved views when successfully deleted
 * @returns 403 when user does not have permissions to edit the form
 * @returns 404 when form cannot be found
 * @returns 422 when user in session cannot be retrieved from the database
 * @returns 500 when database error occurs
 */
AdminFormsSavedViewsRouter.route(
  '/:formId([a-fA-F0-9]{24})/saved-views/:savedViewId([a-fA-F0-9]{24})',
).delete(blockIfArchivePending, AdminFormController.handleDeleteSavedView)
