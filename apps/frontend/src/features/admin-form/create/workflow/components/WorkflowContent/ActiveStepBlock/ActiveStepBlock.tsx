import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

import {
  FormWorkflowStepDto,
  FormWorkflowStepWriteDto,
} from 'formsg-shared/types'

import { datadogRum } from '~utils/datadog'

import {
  cancelPendingSwitchSelector,
  completeSaveSelector,
  useAdminWorkflowStore,
} from '../../../adminWorkflowStore'
import { useWorkflowMutations } from '../../../mutations'
import { EditStepBlock } from '../EditStepBlock'

export interface ActiveStepBlockProps {
  stepNumber: number
  step: FormWorkflowStepDto
  handleOpenDeleteModal: () => void
}

const handleTracking = (step: FormWorkflowStepWriteDto, stepNumber: number) => {
  if (stepNumber === 0) {
    const hasFieldsSelected = step.edit.length > 0
    if (hasFieldsSelected) {
      datadogRum.addAction(
        'workflow_builder.active_step_block.step_one_save_action',
      )
    }
  }

  if (stepNumber === 1) {
    const hasFieldsSelected = step.edit.length > 0
    if (hasFieldsSelected) {
      datadogRum.addAction(
        'workflow_builder.active_step_block.step_two_save_action',
      )
    }
  }
}

export const ActiveStepBlock = ({
  stepNumber,
  step,
  handleOpenDeleteModal,
}: ActiveStepBlockProps): JSX.Element => {
  const { t } = useTranslation()
  const { updateStepMutation } = useWorkflowMutations()
  const completeSave = useAdminWorkflowStore(completeSaveSelector)
  const cancelPendingSwitch = useAdminWorkflowStore(cancelPendingSwitchSelector)

  const handleSubmit = useCallback(
    async (step: FormWorkflowStepWriteDto, afterSave?: () => Promise<void>) => {
      handleTracking(step, stepNumber)
      try {
        await updateStepMutation.mutateAsync({
          stepNumber,
          updateStepBody: step,
        })
        await afterSave?.()
        completeSave()
      } catch (error) {
        cancelPendingSwitch()
        throw error
      }
    },
    [updateStepMutation, stepNumber, completeSave, cancelPendingSwitch],
  )

  return (
    <EditStepBlock
      stepNumber={stepNumber}
      isLoading={updateStepMutation.isLoading}
      handleOpenDeleteModal={handleOpenDeleteModal}
      onSubmit={handleSubmit}
      defaultValues={step}
      submitButtonLabel={t(
        'features.adminForm.sidebar.workflow.activeStep.saveStep',
      )}
    />
  )
}
