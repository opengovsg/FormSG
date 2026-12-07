import { AdminFormDto, FormResponseMode, FormStatus } from 'formsg-shared/types'
import {
  getResultingLoginIssues,
  usesStepLoginRules,
} from 'formsg-shared/utils/step-login'

import { useIsMrfStepLoginEnabled } from '../workflow/hooks/useIsMrfStepLoginEnabled'

/**
 * Draft warnings use the same field rules that the server checks on publish.
 * The missing step e-service ID is left out: the form status toggle passes it
 * to the notice itself. Without step login rules there are none, as before.
 */
export const useAuthenticationPublishErrors = (form?: AdminFormDto) => {
  const flag = useIsMrfStepLoginEnabled()
  const workflow =
    form?.responseMode === FormResponseMode.Multirespondent
      ? form.workflow
      : undefined
  const issues =
    usesStepLoginRules(workflow, flag) &&
    form &&
    form.status !== FormStatus.Public
      ? getResultingLoginIssues(form)
      : []
  const stepIndex = issues.find(
    (issue) => issue.stepIndex !== undefined,
  )?.stepIndex
  return {
    messages: issues.map(({ message }) => message),
    firstStepId:
      stepIndex === undefined ? undefined : workflow?.[stepIndex]?._id,
  }
}
