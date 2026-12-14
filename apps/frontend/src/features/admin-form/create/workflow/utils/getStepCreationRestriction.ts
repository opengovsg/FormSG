import { PLUMBER_WEBHOOK_URL_REGEX } from 'formsg-shared/constants'
import { AdminFormDto, FormResponseMode } from 'formsg-shared/types'

/** The first step is allowed with a legacy webhook. Payments block all steps. */
export const getStepCreationRestriction = (
  form: AdminFormDto | undefined,
  stepNumber?: number,
) => {
  if (form?.responseMode !== FormResponseMode.Multirespondent) return
  if (form.payments_field?.enabled) return 'payment'
  if (
    (stepNumber ?? form.workflow?.length ?? 0) > 0 &&
    form.webhook?.url &&
    !PLUMBER_WEBHOOK_URL_REGEX.test(form.webhook.url) &&
    form.webhook.webhookFormat !== 'v4'
  )
    return 'webhook'
}

export const STEP_CREATION_ERROR_KEYS = {
  payment: 'features.adminForm.sidebar.workflow.paymentEnabledNoSteps',
  webhook:
    'features.adminForm.sidebar.fields.loginIdentity.setup.webhookBlocked',
} as const
