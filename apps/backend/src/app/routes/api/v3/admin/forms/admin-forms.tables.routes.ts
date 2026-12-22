import { Router } from 'express'

import * as TablesConnectionController from '../../../../../modules/tables/tables.connection.controller'
import * as TablesDropdownController from '../../../../../modules/tables/tables.dropdown.controller'
import { skipWithoutTables } from '../../../../../modules/tables/tables.middleware'
import * as TablesPrefillController from '../../../../../modules/tables/tables.prefill.controller'

const formPath = '/:formId([a-fA-F0-9]{24})/tables'

/** For everyone who can edit the form, also without access to its database. */
export const AdminFormsTablesRouter = Router()

AdminFormsTablesRouter.use(
  formPath,
  skipWithoutTables,
  TablesConnectionController.skipWithoutTablesForm,
)

/**
 * Get the form's connection to Tables
 * @route GET /:formId/tables
 * @security session
 */
AdminFormsTablesRouter.get(
  formPath,
  TablesConnectionController.handleGetConnection,
)

/**
 * End the form's connection to Tables
 * @route POST /:formId/tables/disconnect
 * @security session
 */
AdminFormsTablesRouter.post(
  `${formPath}/disconnect`,
  TablesConnectionController.handleEndConnection,
)

/**
 * Get, set up or change what fills in the form from Tables
 * @route GET /:formId/tables/prefill
 * @route POST /:formId/tables/prefill
 * @security session
 */
AdminFormsTablesRouter.route(`${formPath}/prefill`)
  .get(TablesPrefillController.handleGetPrefill)
  .post(TablesPrefillController.handleSavePrefill)

/**
 * Stop filling in the form from Tables
 * @route POST /:formId/tables/prefill/remove
 * @security session
 */
AdminFormsTablesRouter.post(
  `${formPath}/prefill/remove`,
  TablesPrefillController.handleRemovePrefill,
)

/**
 * List the tables that the user can fill in the form from
 * @route GET /:formId/tables/prefill/options
 * @security session
 */
AdminFormsTablesRouter.get(
  `${formPath}/prefill/options`,
  TablesPrefillController.handleListTables,
)

/**
 * List the columns of one of these tables
 * @route GET /:formId/tables/prefill/options/:tableId
 * @security session
 */
AdminFormsTablesRouter.get(
  `${formPath}/prefill/options/:tableId`,
  TablesPrefillController.handleListColumns,
)

const dropdownPath = `${formPath}/dropdowns/:fieldId([a-fA-F0-9]{24})`

/**
 * Get, choose or change the column that the options of a dropdown come from
 * @route GET /:formId/tables/dropdowns/:fieldId
 * @route POST /:formId/tables/dropdowns/:fieldId
 * @security session
 */
AdminFormsTablesRouter.route(dropdownPath)
  .get(TablesDropdownController.handleGetDropdown)
  .post(TablesDropdownController.handleSaveDropdown)

/**
 * Keep the options of a dropdown as they are, and stop taking them from Tables
 * @route POST /:formId/tables/dropdowns/:fieldId/remove
 * @security session
 */
AdminFormsTablesRouter.post(
  `${dropdownPath}/remove`,
  TablesDropdownController.handleRemoveDropdown,
)
