import { render } from '@testing-library/react'

import { FormResponseMode, FormStatus } from 'formsg-shared/types'

import { useAdminWorkflowStore } from '../adminWorkflowStore'
import { AdminEditWorkflowState } from '../types'

import { FieldLoginHandoffOnArrival } from './FieldLoginHandoffOnArrival'

const form = {
  responseMode: FormResponseMode.Multirespondent,
  status: FormStatus.Private,
  workflow: [{ _id: 'vendor' }, { _id: 'applicant' }],
}
const originalSteps = form.workflow
const restrictions = { isPaymentEnabled: false, isLegacyWebhookEnabled: false }
const toast = vi.fn()
const setGuidedSetup = vi.fn()
const query = { isFetching: false }
vi.mock('~features/admin-form/common/queries', () => ({
  useAdminForm: () => ({ data: form, ...query }),
}))
vi.mock('../hooks/useAdminFormWorkflow', () => ({
  useAdminFormWorkflow: () => restrictions,
}))
vi.mock('../hooks/useGuidedSetupPreference', () => ({
  useGuidedSetupPreference: () => ({ setGuidedSetup }),
}))
vi.mock('../hooks/useIsMrfStepLoginEnabled', () => ({
  useIsMrfStepLoginEnabled: () => true,
}))
vi.mock('~hooks/useToast', () => ({ useToast: () => toast }))
vi.mock('./CloseFormToEditModal', () => ({ CloseFormToEditModal: () => null }))

afterEach(() => {
  useAdminWorkflowStore.getState().reset()
  vi.clearAllMocks()
  query.isFetching = false
  form.status = FormStatus.Private
  form.workflow = originalSteps
  restrictions.isPaymentEnabled = false
  restrictions.isLegacyWebhookEnabled = false
})

it('waits for fresh data and opens the chosen ID at its current position', () => {
  query.isFetching = true
  const view = (
    <FieldLoginHandoffOnArrival
      handoff={{ kind: 'existingStep', stepId: 'vendor' }}
      onHandled={vi.fn()}
    />
  )
  const { rerender } = render(view)
  expect(useAdminWorkflowStore.getState().createOrEditData).toBeNull()
  query.isFetching = false
  rerender(
    <FieldLoginHandoffOnArrival
      handoff={{ kind: 'existingStep', stepId: 'vendor' }}
      onHandled={vi.fn()}
    />,
  )
  expect(useAdminWorkflowStore.getState().createOrEditData).toEqual({
    state: AdminEditWorkflowState.EditingStep,
    stepNumber: 0,
    openLogin: true,
  })
})

it('explains a deleted step and leaves the other cards alone', () => {
  render(
    <FieldLoginHandoffOnArrival
      handoff={{ kind: 'existingStep', stepId: 'deleted' }}
      onHandled={vi.fn()}
    />,
  )
  expect(useAdminWorkflowStore.getState().createOrEditData).toBeNull()
  expect(toast).toHaveBeenCalled()
})

it('opens a new step draft with login expanded', () => {
  render(
    <FieldLoginHandoffOnArrival
      handoff={{ kind: 'newStep' }}
      onHandled={vi.fn()}
    />,
  )
  expect(useAdminWorkflowStore.getState().createOrEditData).toEqual({
    state: AdminEditWorkflowState.CreatingStep,
    openLogin: true,
  })
})

it('starts manual setup when there are no steps', () => {
  form.workflow = []
  render(
    <FieldLoginHandoffOnArrival
      handoff={{ kind: 'manualSetup' }}
      onHandled={vi.fn()}
    />,
  )
  expect(setGuidedSetup).toHaveBeenCalledWith(false)
  expect(useAdminWorkflowStore.getState().createOrEditData).toEqual({
    state: AdminEditWorkflowState.CreatingStep,
  })
})

it('respects the live form edit restriction', () => {
  form.status = FormStatus.Public
  render(
    <FieldLoginHandoffOnArrival
      handoff={{ kind: 'existingStep', stepId: 'vendor' }}
      onHandled={vi.fn()}
    />,
  )
  expect(useAdminWorkflowStore.getState().createOrEditData).toBeNull()
})

it.each(['isPaymentEnabled', 'isLegacyWebhookEnabled'] as const)(
  'does not add a step when %s applies',
  (restriction) => {
    restrictions[restriction] = true
    render(
      <FieldLoginHandoffOnArrival
        handoff={{ kind: 'newStep' }}
        onHandled={vi.fn()}
      />,
    )
    expect(useAdminWorkflowStore.getState().createOrEditData).toBeNull()
  },
)
