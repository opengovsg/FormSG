import { Router } from 'express'

import { rateLimitConfig } from '../../../../../config/config'
import {
  handleTextPrompt,
  handleVisionPrompt,
} from '../../../../../modules/form/admin-form/admin-form.assistance.controller'
import { ensureFormNotArchivePending } from '../../../../../modules/form/archive/form-archive.middleware'
import { ErrorPrefix } from '../../../../../utils/i18n/prefix'
import { limitRate } from '../../../../../utils/limit-rate'

export const AdminFormsAssistanceRouter = Router()

const blockIfArchivePending = ensureFormNotArchivePending(ErrorPrefix.AdminForm)

AdminFormsAssistanceRouter.post(
  '/:formId([a-fA-F0-9]{24})/assistance/text-prompt',
  limitRate({ max: rateLimitConfig.makeTextPrompt }),
  blockIfArchivePending,
  handleTextPrompt,
)

AdminFormsAssistanceRouter.post(
  '/:formId([a-fA-F0-9]{24})/assistance/vision-prompt',
  limitRate({ max: rateLimitConfig.makeVisionPrompt }),
  blockIfArchivePending,
  handleVisionPrompt,
)
