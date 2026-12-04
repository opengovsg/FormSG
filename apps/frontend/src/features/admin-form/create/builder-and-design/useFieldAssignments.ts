import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { FormResponseMode } from 'formsg-shared/types'

import { getWorkflowStepLabel } from '~features/admin-form/create/workflow/utils/getWorkflowStepLabel'

import { useCreateTabForm } from './useCreateTabForm'

export const useFieldAssignments = () => {
  const { data: form } = useCreateTabForm()
  const { t } = useTranslation()
  const workflow =
    form?.responseMode === FormResponseMode.Multirespondent
      ? form.workflow
      : undefined
  const stepWord = t('features.common.entities.step')
  return useMemo(() => {
    if (!workflow?.length) return undefined
    const assignments = new Map<string, string[]>()
    workflow.forEach((step, index) => {
      const label = getWorkflowStepLabel({
        stepNumber: index,
        stepName: step.step_name,
        stepWord,
      })
      for (const fieldId of step.edit) {
        const labels = assignments.get(fieldId)
        if (labels) labels.push(label)
        else assignments.set(fieldId, [label])
      }
    })
    return assignments
  }, [workflow, stepWord])
}
