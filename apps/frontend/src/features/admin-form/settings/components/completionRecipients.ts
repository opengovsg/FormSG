import { MultirespondentFormSettings } from 'formsg-shared/types/form'

import { useOptionalAdminEmailValidationRules } from '~utils/formValidation'
import { EmailSources } from '~components/EmailSourceInput'

export const completionSources = (
  settings: MultirespondentFormSettings,
): EmailSources => ({
  emails: settings.emails ?? [],
  emailFields: settings.stepOneEmailNotificationFieldId
    ? [settings.stepOneEmailNotificationFieldId]
    : [],
  dropdownFields: [],
  workflowSteps: settings.stepsToNotify ?? [],
})

export const useCompletionEmailValidator = () => {
  const { validate } = useOptionalAdminEmailValidationRules()
  return (emails: string[]) =>
    Object.values(validate)
      .map((rule) => rule(emails))
      .find((result) => typeof result === 'string')
}
