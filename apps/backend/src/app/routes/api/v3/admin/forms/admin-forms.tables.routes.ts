import { Router } from 'express'

import * as TablesConnectionController from '../../../../../modules/tables/tables.connection.controller'
import { skipWithoutTables } from '../../../../../modules/tables/tables.middleware'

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
