import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { FormResponseMode, FormStatus } from 'formsg-shared/types'

import { useToast } from '~hooks/useToast'

import { useAdminForm } from '~features/admin-form/common/queries'

import { useAdminWorkflowStore } from '../adminWorkflowStore'
import { useAdminFormWorkflow } from '../hooks/useAdminFormWorkflow'
import { useGuidedSetupPreference } from '../hooks/useGuidedSetupPreference'
import { useIsMrfStepLoginEnabled } from '../hooks/useIsMrfStepLoginEnabled'
import { FieldLoginHandoff } from '../types'
import { isLaterStepLoginAvailable } from '../utils/stepLoginAvailability'

import { CloseFormToEditModal } from './CloseFormToEditModal'

/** Resolve the saved ID against fresh form data when the Workflow tab opens. */
export const FieldLoginHandoffOnArrival = ({
  handoff,
  onHandled,
}: {
  handoff: FieldLoginHandoff
  onHandled: () => void
}) => {
  const { data: form, isFetching, isError } = useAdminForm({ staleTime: 0 })
  const { isPaymentEnabled, isLegacyWebhookEnabled } = useAdminFormWorkflow()
  const { setGuidedSetup } = useGuidedSetupPreference()
  const isFlagOn = useIsMrfStepLoginEnabled()
  const { t } = useTranslation()
  const toast = useToast()
  const handled = useRef(false)
  const isPublic = form?.status === FormStatus.Public

  useEffect(() => {
    if (handled.current || isFetching || (isPublic && !isError)) return
    handled.current = true
    onHandled()
    if (
      isError ||
      form?.responseMode !== FormResponseMode.Multirespondent ||
      !isLaterStepLoginAvailable(form, isFlagOn)
    )
      return
    const steps = form.workflow ?? []
    const { setToCreating, openForFieldLogin } =
      useAdminWorkflowStore.getState()
    if (handoff.kind === 'existingStep') {
      const index = steps.findIndex((step) => step._id === handoff.stepId)
      if (index < 0) {
        toast({
          status: 'warning',
          description: t(
            'features.adminForm.sidebar.fields.loginIdentity.setup.deletedStep',
          ),
        })
        return
      }
      openForFieldLogin(index)
      return
    }
    if (isPaymentEnabled || (isLegacyWebhookEnabled && steps.length > 0)) return
    if (handoff.kind === 'manualSetup') {
      if (steps.length) return
      setGuidedSetup(false)
      setToCreating()
    } else {
      openForFieldLogin()
    }
  }, [
    form,
    handoff,
    isError,
    isFetching,
    isFlagOn,
    isLegacyWebhookEnabled,
    isPaymentEnabled,
    isPublic,
    onHandled,
    setGuidedSetup,
    t,
    toast,
  ])

  return (
    <CloseFormToEditModal
      isOpen={!!isPublic && !isFetching && !isError}
      onClose={onHandled}
    />
  )
}
