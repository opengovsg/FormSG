import { MultirespondentFormSettings } from 'formsg-shared/types/form'
import { getCompletionEmailFieldIds } from 'formsg-shared/utils/completion-email-fields'

import { useOptionalAdminEmailValidationRules } from '~utils/formValidation'
import { EmailSources } from '~components/EmailSourceInput'

export const completionSources = (
  settings: MultirespondentFormSettings,
): EmailSources => ({
  emails: settings.emails ?? [],
  emailFields: getCompletionEmailFieldIds(settings),
  dropdownFields: [],
  workflowSteps: settings.stepsToNotify ?? [],
})

export const toCompletionRecipientSettings = (sources: EmailSources) => ({
  emails: sources.emails,
  stepsToNotify: sources.workflowSteps ?? [],
  stepOneEmailNotificationFieldId: sources.emailFields[0] ?? '',
  stepOneEmailNotificationFieldIds: sources.emailFields,
})

export const useCompletionEmailValidator = () => {
  const { validate } = useOptionalAdminEmailValidationRules()
  return (emails: string[]) =>
    Object.values(validate)
      .map((rule) => rule(emails))
      .find((result) => typeof result === 'string')
}
