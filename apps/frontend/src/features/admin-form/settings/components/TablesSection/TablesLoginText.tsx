import { Trans, useTranslation } from 'react-i18next'
import { Link as RouterLink, useParams } from 'react-router'

import {
  ADMINFORM_ROUTE,
  ADMINFORM_SETTINGS_SINGPASS_SUBROUTE,
} from '~constants/routes'
import Link from '~components/Link'

import { useAdminForm } from '~features/admin-form/common/queries'
import { useUsesStepLoginRules } from '~features/admin-form/create/workflow/hooks/useUsesStepLoginRules'
import { isFormPaymentsEnabled } from '~features/form/utils'

type LoginTextKey =
  | 'needsSingpass'
  | 'cannotUpdate.olderSingpass'
  | 'cannotUpdate.olderSingpassInSteps'

/** Links to the login settings, by the name that their tab has now. */
const LoginText = ({ i18nKey }: { i18nKey: LoginTextKey }) => {
  const { t } = useTranslation()
  const { formId } = useParams()
  const usesStepLoginRules = useUsesStepLoginRules()
  return (
    <Trans
      t={t}
      i18nKey={`features.adminForm.settings.webhooks.tablesPrefill.${i18nKey}`}
      values={{
        tab: t(
          usesStepLoginRules
            ? 'features.adminForm.settings.singpass.loginTitle'
            : 'features.adminForm.settings.singpass.title',
        ),
      }}
      components={{
        settingsLink: (
          <Link
            as={RouterLink}
            to={`${ADMINFORM_ROUTE}/${formId}/${ADMINFORM_SETTINGS_SINGPASS_SUBROUTE}`}
          />
        ),
      }}
    />
  )
}

export const NeedsSingpassText = () => <LoginText i18nKey="needsSingpass" />

/**
 * Why responses of a form with Singpass login cannot update rows. Without
 * payments, it is a multi-respondent form whose login is SP and not MyInfo.
 */
export const CannotUpdateText = () => {
  const { t } = useTranslation()
  const { data: form } = useAdminForm({ enabled: false })
  const usesStepLoginRules = useUsesStepLoginRules()
  if (isFormPaymentsEnabled(form)) {
    return (
      <>
        {t(
          'features.adminForm.settings.webhooks.tablesPrefill.cannotUpdate.payments',
        )}
      </>
    )
  }
  // With step logins, SP is shown as the chosen Singpass, so choosing it again
  // changes nothing. It is offered until the settings are opened without it.
  return (
    <LoginText
      i18nKey={
        usesStepLoginRules
          ? 'cannotUpdate.olderSingpassInSteps'
          : 'cannotUpdate.olderSingpass'
      }
    />
  )
}
