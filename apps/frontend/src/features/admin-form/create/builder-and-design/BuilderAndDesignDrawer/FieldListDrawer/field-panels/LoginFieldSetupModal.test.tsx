import '~/i18n/i18n'

import { MemoryRouter } from 'react-router'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { FormAuthType, FormResponseMode } from 'formsg-shared/types'

import { render } from '~/test-utils'

import { LoginFieldSetupModal } from './LoginFieldSetupModal'

const openWorkflow = vi.fn()
const restrictions = {
  payments_field: { enabled: false },
  webhook: { url: '' },
}
vi.mock('~features/admin-form/create/common/CreatePageSidebarContext', () => ({
  useCreatePageSidebar: () => ({ handleWorkflowClick: openWorkflow }),
}))
vi.mock('../../../useCreateTabForm', () => ({
  useCreateTabForm: () => ({
    data: {
      ...restrictions,
      responseMode: FormResponseMode.Multirespondent,
      authType: FormAuthType.MyInfo,
      workflow: [{ _id: 'one', step_name: 'Applicant' }, { _id: 'two' }],
    },
  }),
}))
vi.mock('react-virtuoso', () => ({
  Virtuoso: ({
    data = [],
    itemContent,
  }: {
    data?: unknown[]
    itemContent: (index: number, item: unknown) => React.ReactNode
  }) => <>{data.map((item, index) => itemContent(index, item))}</>,
}))

const openModal = (destination: 'workflow' | 'manualSetup' = 'workflow') =>
  render(
    <MemoryRouter>
      <LoginFieldSetupModal
        destination={destination}
        provider="corppass"
        onClose={vi.fn()}
      />
    </MemoryRouter>,
  )

afterEach(() => {
  vi.clearAllMocks()
  restrictions.payments_field.enabled = false
  restrictions.webhook.url = ''
})

it('keeps an empty picker open, focuses the error, and submits the selected saved step ID', async () => {
  openModal()
  const confirm = screen.getByRole('button', { name: 'Open step in Workflow' })
  await userEvent.click(confirm)
  const picker = screen.getByRole('combobox')
  expect(picker).toHaveFocus()
  expect(picker).toHaveAttribute('aria-invalid', 'true')
  expect(screen.getByText('Select a step to continue.')).toBeVisible()
  await userEvent.click(picker)
  expect(
    screen.getByRole('option', { name: 'Applicant · Singpass' }),
  ).toBeVisible()
  await userEvent.click(
    screen.getByRole('option', { name: /Step 2 · No login required/i }),
  )
  expect(
    screen.queryByText('Select a step to continue.'),
  ).not.toBeInTheDocument()
  expect(openWorkflow).not.toHaveBeenCalled()
  await userEvent.click(confirm)
  expect(openWorkflow).toHaveBeenCalledWith(false, {
    kind: 'existingStep',
    stepId: 'two',
  })
})

it('offers a new draft as the last option and waits for confirmation', async () => {
  openModal()
  await userEvent.click(screen.getByRole('combobox'))
  const options = screen.getAllByRole('option')
  expect(options[options.length - 1]).toHaveTextContent('Add a new step')
  await userEvent.click(screen.getByRole('option', { name: 'Add a new step' }))
  expect(openWorkflow).not.toHaveBeenCalled()
  await userEvent.click(screen.getByRole('button', { name: 'Set up new step' }))
  expect(openWorkflow).toHaveBeenCalledWith(false, { kind: 'newStep' })
})

it('goes directly to manual setup when the form needs its first workflow', async () => {
  openModal('manualSetup')
  expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Set up workflow' }))
  expect(openWorkflow).toHaveBeenCalledWith(false, { kind: 'manualSetup' })
})

it('keeps manual setup open and explains a payment restriction', async () => {
  restrictions.payments_field.enabled = true
  openModal('manualSetup')
  await userEvent.click(screen.getByRole('button', { name: 'Set up workflow' }))
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Remove the payment field',
  )
  expect(openWorkflow).not.toHaveBeenCalled()
})

it('explains a blocked additional step and still allows choosing an existing step', async () => {
  restrictions.webhook.url = 'https://example.com/hook'
  openModal()
  const picker = screen.getByRole('combobox')
  await userEvent.click(picker)
  await userEvent.click(screen.getByRole('option', { name: 'Add a new step' }))
  await userEvent.click(screen.getByRole('button', { name: 'Set up new step' }))
  expect(screen.getByText(/this webhook supports only one/i)).toBeVisible()
  expect(picker).toHaveFocus()
  expect(openWorkflow).not.toHaveBeenCalled()
  await userEvent.click(picker)
  await userEvent.click(
    screen.getByRole('option', { name: 'Applicant · Singpass' }),
  )
  await userEvent.click(
    screen.getByRole('button', { name: 'Open step in Workflow' }),
  )
  expect(openWorkflow).toHaveBeenCalledWith(false, {
    kind: 'existingStep',
    stepId: 'one',
  })
})
