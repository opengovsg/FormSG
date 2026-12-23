import { Router } from 'express'

import { rateLimitConfig } from '../../../../../../config/config'
import {
  authenticateTablesApiKey,
  validatePlatformUserEmailParams,
} from '../../../../../../modules/auth/auth.middlewares'
import * as TablesController from '../../../../../../modules/tables/tables.controller'
import * as TablesMiddleware from '../../../../../../modules/tables/tables.middleware'
import { limitRate } from '../../../../../../utils/limit-rate'

const formPath = '/:formId([a-fA-F0-9]{24})/tables'

/**
 * Lets Tables connect a form for a user who can edit it. These are the only
 * routes that accept an API key that is limited to Tables.
 * All routes answer
 * - 400 without userEmail, or when another part of the body is not valid
 * - 401 when the API key is not valid
 * - 403 when the API key is not a platform key, or the user cannot edit the form
 * - 404 or 410 when the form does not exist, is archived or cannot be connected
 * - 422 when there is no user with this email
 * - 429 when there are too many requests
 */
export const AdminFormsTablesPublicRouter = Router()

AdminFormsTablesPublicRouter.use(
  ['/tables', formPath],
  TablesMiddleware.skipWithoutTables,
  validatePlatformUserEmailParams,
  TablesMiddleware.logUse,
  authenticateTablesApiKey,
  TablesMiddleware.actAsEmailUser,
  limitRate({ max: rateLimitConfig.platformApi }),
)

AdminFormsTablesPublicRouter.post(
  '/tables/list',
  TablesController.handleListForms,
)
AdminFormsTablesPublicRouter.post(
  `${formPath}/questions`,
  TablesController.handleGetQuestions,
)
AdminFormsTablesPublicRouter.post(
  `${formPath}/connect`,
  TablesController.handleConnect,
)
AdminFormsTablesPublicRouter.post(
  `${formPath}/disconnect`,
  TablesController.handleDisconnect,
)
AdminFormsTablesPublicRouter.post(
  `${formPath}/test`,
  TablesController.handleSendTest,
)
AdminFormsTablesPublicRouter.use(TablesMiddleware.removeApiKey)
