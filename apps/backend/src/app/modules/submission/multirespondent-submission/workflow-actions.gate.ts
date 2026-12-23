import { GrowthBook } from '@growthbook/growthbook'
import {
  DEFAULT_SEND_BACK_ALLOWED_PLATFORMS,
  featureFlags,
  isSendBackBlockedByWebhook,
  sendBackMiscAllowsClearAnswers,
  sendBackMiscAllowsFixStep,
  WorkflowActionsSendBackMiscValue,
} from 'formsg-shared/constants'
import { FormResponseMode } from 'formsg-shared/types'
import { err, errAsync, ok, okAsync } from 'neverthrow'

import * as AuthService from '../../auth/auth.service'
import { PermissionLevel } from '../../form/admin-form/admin-form.types'
import { FormInvalidResponseModeError } from '../../form/form.errors'
import * as UserService from '../../user/user.service'
import { MrfWorkflowActionsUnavailableError } from '../submission.errors'

export const checkWorkflowActionAllowed = ({
  userId,
  formId,
  growthbook,
  flag = featureFlags.workflowActions,
}: {
  userId: string
  formId: string
  growthbook?: GrowthBook
  flag?: string
}) =>
  UserService.getPopulatedUserById(userId)
    .andThen((user) =>
      AuthService.getFormAfterPermissionChecks({
        user,
        formId,
        level: PermissionLevel.Write,
      }).map((form) => ({ form, user })),
    )
    .andThen(({ form, user }) => {
      if (form.responseMode !== FormResponseMode.Multirespondent) {
        return errAsync(new FormInvalidResponseModeError())
      }
      void growthbook?.setAttributes({
        ...growthbook.getAttributes(),
        formId,
        adminEmail: user.email,
        adminAgency: user.agency?.shortName,
      })
      if (!growthbook?.isOn(flag)) {
        return errAsync(new MrfWorkflowActionsUnavailableError())
      }
      return okAsync({ form, user })
    })

export const checkSendBackMiscAllowed = <T>(
  allowed: T,
  {
    growthbook,
    fixStep,
    clearResponses,
  }: {
    growthbook?: GrowthBook
    fixStep: boolean
    clearResponses: boolean
  },
) => {
  const value = growthbook?.getFeatureValue<string>(
    featureFlags.workflowActionsSendBackMisc,
    WorkflowActionsSendBackMiscValue.OFF,
  )
  if (
    (fixStep && !sendBackMiscAllowsFixStep(value)) ||
    (clearResponses && !sendBackMiscAllowsClearAnswers(value))
  ) {
    return err(new MrfWorkflowActionsUnavailableError())
  }
  return ok(allowed)
}

export const checkSendBackWebhookAllowed = <
  T extends { form: { webhook?: { url?: string } } },
>(
  allowed: T,
  growthbook?: GrowthBook,
) =>
  isSendBackBlockedByWebhook(
    growthbook?.getFeatureValue<Record<string, string>>(
      featureFlags.workflowActionsSendBackAllowedPlatforms,
      DEFAULT_SEND_BACK_ALLOWED_PLATFORMS,
    ) ?? DEFAULT_SEND_BACK_ALLOWED_PLATFORMS,
    allowed.form.webhook?.url,
  )
    ? err(
        new MrfWorkflowActionsUnavailableError(
          'Send back is not available yet for forms with a webhook. Contact us to request it.',
        ),
      )
    : ok(allowed)
