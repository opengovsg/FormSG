import { useEffect, useRef } from 'react'

import { useUser } from '~features/user/queries'

import {
  setToCreatingSelector,
  showWelcomeCardSelector,
  useAdminWorkflowStore,
} from '../adminWorkflowStore'

import { useAdminFormWorkflow } from './useAdminFormWorkflow'
import { useGuidedSetupPreference } from './useGuidedSetupPreference'
import { useGuidedSetupTaught } from './useGuidedSetupTaught'
import { useIsWorkflowEditBlocked } from './useIsWorkflowEditBlocked'

export const useStartEmptyWorkflow = ({
  isEmptyWorkflow,
}: {
  isEmptyWorkflow: boolean
}): { isStarting: boolean } => {
  const { user } = useUser()
  const { isPaymentEnabled } = useAdminFormWorkflow()
  const isEditBlocked = useIsWorkflowEditBlocked()
  const { savedIsGuidedSetup } = useGuidedSetupPreference()
  const { hasBeenTaught } = useGuidedSetupTaught()
  const setToCreating = useAdminWorkflowStore(setToCreatingSelector)
  const showWelcomeCard = useAdminWorkflowStore(showWelcomeCardSelector)
  const hasStarted = useRef(false)

  const canStart = isEmptyWorkflow && !isEditBlocked && !isPaymentEnabled
  const isReady = !!user && savedIsGuidedSetup !== undefined
  const isStarting = canStart && !hasStarted.current

  useEffect(() => {
    if (!canStart || !isReady || hasStarted.current) return
    hasStarted.current = true
    if (savedIsGuidedSetup && !hasBeenTaught) {
      showWelcomeCard()
      return
    }
    setToCreating()
  }, [
    canStart,
    hasBeenTaught,
    isReady,
    savedIsGuidedSetup,
    setToCreating,
    showWelcomeCard,
  ])

  return { isStarting }
}
