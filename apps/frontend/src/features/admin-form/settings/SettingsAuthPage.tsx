import { useTranslation } from 'react-i18next'

import { FormResponseMode } from 'formsg-shared/types'

import { useAdminForm } from '~features/admin-form/common/queries'
import { WorkflowStepNavigation } from '~features/admin-form/create/workflow/components/WorkflowStepNavigation'
import { useIsMrfStepLoginEnabled } from '~features/admin-form/create/workflow/hooks/useIsMrfStepLoginEnabled'
import { useUsesStepLoginRules } from '~features/admin-form/create/workflow/hooks/useUsesStepLoginRules'
import { isLaterStepLoginAvailable } from '~features/admin-form/create/workflow/utils/stepLoginAvailability'

import AuthSettingsSection from './components/AuthSettingsSection'
import { CategoryHeader } from './components/CategoryHeader'

export const SettingsAuthPage = (): JSX.Element => {
  const { t } = useTranslation()
  const usesStepLoginRules = useUsesStepLoginRules()

  const { data: form } = useAdminForm()
  const isStepLoginOn = useIsMrfStepLoginEnabled()
  const steps =
    form?.responseMode === FormResponseMode.Multirespondent &&
    isLaterStepLoginAvailable(form, isStepLoginOn)
      ? form.workflow
      : undefined

  return (
    <WorkflowStepNavigation steps={steps}>
      <CategoryHeader>
        {usesStepLoginRules
          ? t('features.adminForm.settings.singpass.loginTitle')
          : t('features.adminForm.settings.singpass.title')}
      </CategoryHeader>
      <AuthSettingsSection />
    </WorkflowStepNavigation>
  )
}
