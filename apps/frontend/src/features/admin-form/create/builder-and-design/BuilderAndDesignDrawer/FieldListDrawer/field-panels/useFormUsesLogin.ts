import { useCallback } from 'react'

import { FormAuthType, FormResponseMode } from 'formsg-shared/types'
import {
  getLoginIdentityAttrsForAuthType,
  LoginIdentityAttribute,
} from 'formsg-shared/utils/login-identity'

import { useIsMrfStepLoginEnabled } from '~features/admin-form/create/workflow/hooks/useIsMrfStepLoginEnabled'
import {
  formUsesLogin,
  isLaterStepLoginAvailable,
} from '~features/admin-form/create/workflow/utils/stepLoginAvailability'

import { useCreateTabForm } from '../../../useCreateTabForm'

const STEP_LOGIN_TYPES = [FormAuthType.MyInfo, FormAuthType.CP] as const

/** Where the field picker sends an admin whose form lacks the field's login. */
export type LoginSetupDestination = 'settings' | 'workflow' | 'manualSetup'

const getSetupDestination = (
  form: ReturnType<typeof useCreateTabForm>['data'],
  isFlagOn: boolean,
): LoginSetupDestination | undefined => {
  if (!isLaterStepLoginAvailable(form, isFlagOn)) return undefined
  if (form?.responseMode !== FormResponseMode.Multirespondent) return undefined
  if (form.workflow?.length) return 'workflow'
  return form.authType === FormAuthType.NIL ? 'settings' : 'manualSetup'
}

/**
 * Whether any step of the form logs in with the given login. The builder
 * offers a login's fields once one step can fill them; the workflow editor
 * then decides which step gets each field.
 */
export const useFormUsesLogin = () => {
  const { data: form } = useCreateTabForm()
  const isFlagOn = useIsMrfStepLoginEnabled()

  const usesLogin = useCallback(
    (authType: FormAuthType): boolean =>
      formUsesLogin({ form, authType, isFlagOn }),
    [form, isFlagOn],
  )

  const offersIdentityAttr = useCallback(
    (attr: LoginIdentityAttribute): boolean =>
      STEP_LOGIN_TYPES.some(
        (authType) =>
          usesLogin(authType) &&
          getLoginIdentityAttrsForAuthType(authType).includes(attr),
      ),
    [usesLogin],
  )

  return {
    usesLogin,
    offersIdentityAttr,
    setupDestination: getSetupDestination(form, isFlagOn),
  }
}
