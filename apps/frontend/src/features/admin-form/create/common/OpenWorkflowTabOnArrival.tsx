import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'

import { FormResponseMode, FormStatus } from 'formsg-shared/types'

import { useAdminForm } from '~features/admin-form/common/queries'

import { useAdminWorkflowStore } from '../workflow/adminWorkflowStore'

import { useCreatePageSidebar } from './CreatePageSidebarContext'

export const OPEN_WORKFLOW_TAB_STATE = { openWorkflowTab: true } as const

export const OpenWorkflowTabOnArrival = (): null => {
  const { state, pathname } = useLocation()
  const navigate = useNavigate()
  const { handleWorkflowClick } = useCreatePageSidebar()
  const { data: form } = useAdminForm()

  useEffect(() => {
    const arrival = state as
      | (typeof OPEN_WORKFLOW_TAB_STATE & { stepId?: string })
      | null
    if (!arrival?.openWorkflowTab || (arrival.stepId && !form)) return
    handleWorkflowClick(false)

    if (
      arrival.stepId &&
      form?.responseMode === FormResponseMode.Multirespondent &&
      form.status !== FormStatus.Public
    ) {
      const index = form.workflow.findIndex(
        (step) => step._id === arrival.stepId,
      )
      if (index >= 0) {
        const editor = useAdminWorkflowStore.getState()
        if (editor.createOrEditData) editor.requestSwitchTo(index)
        else editor.setToEditing(index)
      }
    }

    navigate(pathname, { replace: true, state: null })
  }, [form, handleWorkflowClick, navigate, pathname, state])

  return null
}
