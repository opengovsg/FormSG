import '~/i18n/i18n'

import { render } from '@testing-library/react'

import { FormResponseMode, FormStatus } from 'formsg-shared/types'

import {
  isGuidedSetupSelector,
  useAdminWorkflowStore,
} from '../adminWorkflowStore'
import { AdminEditWorkflowState } from '../types'

import { FieldLoginHandoffOnArrival } from './FieldLoginHandoffOnArrival'

const form = {
  responseMode: FormResponseMode.Multirespondent,
  status: FormStatus.Private,
  payments_field: { enabled: false },
  webhook: { url: '' },
  workflow: [{ _id: 'vendor' }, { _id: 'applicant' }],
}
const originalSteps = form.workflow
const toast = vi.fn()
const query = { isFetching: false, isError: false }
vi.mock('~features/admin-form/common/queries', () => ({
  useAdminForm: () => ({ data: form, ...query }),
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
  form.payments_field.enabled = false
  form.webhook.url = ''
  query.isError = false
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
  form.workflow = [...originalSteps].reverse()
  rerender(
    <FieldLoginHandoffOnArrival
      handoff={{ kind: 'existingStep', stepId: 'vendor' }}
      onHandled={vi.fn()}
    />,
  )
  expect(useAdminWorkflowStore.getState().createOrEditData).toEqual({
    state: AdminEditWorkflowState.EditingStep,
    stepNumber: 1,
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
  expect(isGuidedSetupSelector(useAdminWorkflowStore.getState())).toBe(false)
  expect(useAdminWorkflowStore.getState().createOrEditData).toEqual({
    state: AdminEditWorkflowState.CreatingStep,
  })
  useAdminWorkflowStore.getState().reset()
  expect(isGuidedSetupSelector(useAdminWorkflowStore.getState())).toBe(true)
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

it.each([
  ['payment', 'Remove the payment field to add workflow steps.'],
  ['webhook', 'This webhook supports only one workflow step.'],
])(
  'explains why a newly enabled %s prevents adding a step on arrival',
  (restriction, error) => {
    if (restriction === 'payment') form.payments_field.enabled = true
    else form.webhook.url = 'https://example.com/hook'
    render(
      <FieldLoginHandoffOnArrival
        handoff={{ kind: 'newStep' }}
        onHandled={vi.fn()}
      />,
    )
    expect(useAdminWorkflowStore.getState().createOrEditData).toBeNull()
    expect(toast).toHaveBeenCalledWith(
      expect.objectContaining({ description: expect.stringContaining(error) }),
    )
  },
)

it('reports a failed refresh instead of opening an editor with stale data', () => {
  query.isError = true
  render(
    <FieldLoginHandoffOnArrival
      handoff={{ kind: 'existingStep', stepId: 'vendor' }}
      onHandled={vi.fn()}
    />,
  )
  expect(useAdminWorkflowStore.getState().createOrEditData).toBeNull()
  expect(toast).toHaveBeenCalledWith(
    expect.objectContaining({
      description: expect.stringContaining('Refresh the page'),
    }),
  )
})
