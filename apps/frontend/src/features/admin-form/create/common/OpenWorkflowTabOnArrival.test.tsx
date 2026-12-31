import { MemoryRouter } from 'react-router'
import { render } from '@testing-library/react'

import { FormResponseMode, FormStatus } from 'formsg-shared/types'

import { useAdminWorkflowStore } from '../workflow/adminWorkflowStore'
import { AdminEditWorkflowState } from '../workflow/types'

import {
  OPEN_WORKFLOW_TAB_STATE,
  OpenWorkflowTabOnArrival,
} from './OpenWorkflowTabOnArrival'

vi.mock('~features/admin-form/common/queries', () => ({
  useAdminForm: () => ({
    data: {
      responseMode: FormResponseMode.Multirespondent,
      status: FormStatus.Private,
      workflow: [{ _id: 'first' }, { _id: 'second' }],
    },
  }),
}))

vi.mock('./CreatePageSidebarContext', () => ({
  useCreatePageSidebar: () => ({ handleWorkflowClick: vi.fn() }),
}))

const followFixLink = (stepId: string) =>
  render(
    <MemoryRouter
      initialEntries={[
        { pathname: '/build', state: { ...OPEN_WORKFLOW_TAB_STATE, stepId } },
      ]}
    >
      <OpenWorkflowTabOnArrival />
    </MemoryRouter>,
  )

describe('a fix link to a workflow step', () => {
  afterEach(() => useAdminWorkflowStore.getState().reset())

  it('leaves the current editor untouched without requesting a navigation save', () => {
    useAdminWorkflowStore.getState().setToEditing(1)
    const before = useAdminWorkflowStore.getState()

    followFixLink('second')

    expect(useAdminWorkflowStore.getState()).toBe(before)
  })

  it('lets the current editor finish its save before switching to another step', () => {
    useAdminWorkflowStore.getState().setToEditing(0)

    followFixLink('second')

    expect(useAdminWorkflowStore.getState().createOrEditData).toEqual({
      state: AdminEditWorkflowState.EditingStep,
      stepNumber: 0,
    })
    expect(useAdminWorkflowStore.getState().pendingSwitchTo).toEqual({
      state: AdminEditWorkflowState.EditingStep,
      stepNumber: 1,
    })
  })

  it('opens the target immediately when there is no active editor', () => {
    followFixLink('second')

    expect(useAdminWorkflowStore.getState().createOrEditData).toEqual({
      state: AdminEditWorkflowState.EditingStep,
      stepNumber: 1,
    })
    expect(useAdminWorkflowStore.getState().pendingSwitchTo).toBeNull()
  })
})
