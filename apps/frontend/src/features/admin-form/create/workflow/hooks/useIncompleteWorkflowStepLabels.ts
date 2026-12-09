import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import {
  AdminFormDto,
  FormFieldDto,
  FormResponseMode,
} from 'formsg-shared/types'
import { getIncompleteStepNumbers } from 'formsg-shared/utils/workflow-step-completion'

import { getWorkflowStepLabel } from '../utils/getWorkflowStepLabel'

export const useIncompleteWorkflowStepLabels = (form?: AdminFormDto) => {
  const { t } = useTranslation()
  const formWorkflow =
    form?.responseMode === FormResponseMode.Multirespondent
      ? form.workflow
      : undefined
  const formFields = form?.form_fields
  const stepWord = t('features.common.entities.step')

  return useMemo(() => {
    if (!formWorkflow) return { labels: [], firstStepId: undefined }

    const numbers = getIncompleteStepNumbers(
      formWorkflow,
      (formFields ?? []) as FormFieldDto[],
    )
    const labels = numbers.map((stepNumber) =>
      getWorkflowStepLabel({
        stepNumber,
        stepName: formWorkflow[stepNumber]?.step_name,
        stepWord,
      }),
    )
    return { labels, firstStepId: formWorkflow[numbers[0]]?._id }
  }, [formWorkflow, formFields, stepWord])
}
