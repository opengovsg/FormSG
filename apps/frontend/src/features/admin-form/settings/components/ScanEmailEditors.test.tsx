import { useState } from 'react'
import { QueryClient, QueryClientProvider } from 'react-query'
import { ChakraProvider } from '@chakra-ui/react'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { BasicField, EmailFieldBase, FormFieldDto } from 'formsg-shared/types'
import {
  FormResponseMode,
  MultirespondentFormSettings,
} from 'formsg-shared/types/form'

import {
  CompletionRecipientEditor,
  ConfirmationEditor,
} from './ScanEmailEditors'

const { mutate, saveField, payment, workflow } = vi.hoisted(() => ({
  mutate: vi.fn(),
  saveField: vi.fn(),
  payment: { enabled: false, connected: false },
  workflow: {
    emailFormFields: [] as object[],
    formWorkflow: [] as object[],
  },
}))
vi.mock('~features/admin-form/common/queries', async (load) => ({
  ...(await load<typeof import('~features/admin-form/common/queries')>()),
  useAdminForm: () => ({
    data: {
      _id: 'form',
      responseMode: payment.connected
        ? FormResponseMode.Encrypt
        : FormResponseMode.Multirespondent,
      payments_channel: { channel: 'stripe' },
      payments_field: payment,
      title: 'Registration',
      admin: { agency: { fullName: 'Agency' } },
      form_fields: [],
    },
  }),
}))
vi.mock(
  '~features/admin-form/create/builder-and-design/UpdateFormFieldService',
  () => ({
    updateSingleFormField: saveField,
  }),
)
vi.mock('../mutations', () => ({
  useMutateFormSettings: () => ({ mutateMrfEmailNotifications: { mutate } }),
}))
vi.mock(
  '~features/admin-form/create/workflow/hooks/useAdminFormWorkflow',
  () => ({
    useAdminFormWorkflow: () => ({ ...workflow, isLoading: false }),
  }),
)

const renderPicker = (
  isDisabled = false,
  saved: Partial<MultirespondentFormSettings> = {},
) => {
  mutate.mockClear()
  render(
    <CompletionRecipientEditor
      settings={
        {
          emails: [],
          stepsToNotify: [],
          stepOneEmailNotificationFieldId: '',
          ...saved,
        } as unknown as MultirespondentFormSettings
      }
      isDisabled={isDisabled}
    />,
  )
  return screen.getByRole('combobox')
}

describe('completion email recipient edits', () => {
  afterEach(() => {
    workflow.emailFormFields = []
    workflow.formWorkflow = []
  })
  it('saves a newly typed address when the admin leaves the picker', async () => {
    expect(renderPicker()).toHaveAttribute('placeholder', 'Type an email')
    await userEvent.type(screen.getByRole('combobox'), 'office@example.org')
    await userEvent.click(document.body)
    await waitFor(() =>
      expect(mutate).toHaveBeenCalledWith(
        {
          emails: ['office@example.org'],
          stepsToNotify: [],
          stepOneEmailNotificationFieldId: '',
          stepOneEmailNotificationFieldIds: [],
        },
        expect.anything(),
      ),
    )
  })
  it('keeps an invalid address visible without saving it', async () => {
    await userEvent.type(renderPicker(), 'invalid')
    await userEvent.click(document.body)
    expect(screen.getByTitle('invalid')).toHaveAttribute('aria-invalid', 'true')
    expect(mutate).not.toHaveBeenCalled()
  })
  it('disables the picker for a restricted form', () => {
    expect(renderPicker(true)).toBeDisabled()
  })
  it('offers an Email field that a later workflow step fills in', async () => {
    workflow.emailFormFields = [
      { _id: 'approver', questionNumber: 2, title: 'Approver email' },
    ]
    workflow.formWorkflow = [
      { _id: 'one', edit: [] },
      { _id: 'two', edit: ['approver'] },
    ]
    expect(renderPicker()).toHaveAttribute(
      'placeholder',
      'Type an email or pick a field',
    )
    await userEvent.click(
      screen.getByRole('button', { name: /Open dropdown options/ }),
    )
    await userEvent.click(screen.getByRole('option', { name: /Email field/ }))
    const panel = screen.getByRole('group', { name: 'Email field' })
    expect(
      within(panel).getByRole('option', { name: /2. Approver email/ }),
    ).toBeInTheDocument()
  })

  describe('with several Email fields', () => {
    beforeEach(() => {
      workflow.emailFormFields = [
        { _id: 'approver', questionNumber: 3, title: 'Approver Email' },
        { _id: 'step2', questionNumber: 4, title: 'Step 2 email' },
      ]
      workflow.formWorkflow = [{ _id: 'step1', edit: ['approver', 'step2'] }]
    })

    it('adds a second picked Email field instead of replacing the first', async () => {
      renderPicker(false, { stepOneEmailNotificationFieldId: 'approver' })
      await userEvent.click(
        screen.getByRole('button', { name: /Open dropdown options/ }),
      )
      await userEvent.click(screen.getByRole('option', { name: /Email field/ }))
      await userEvent.click(
        screen.getByRole('option', { name: /4. Step 2 email/ }),
      )
      await userEvent.click(document.body)
      await waitFor(() =>
        expect(mutate).toHaveBeenCalledWith(
          {
            emails: [],
            stepsToNotify: [],
            stepOneEmailNotificationFieldId: 'approver',
            stepOneEmailNotificationFieldIds: ['approver', 'step2'],
          },
          expect.anything(),
        ),
      )
    })

    it('keeps the other picked fields when one is removed', async () => {
      renderPicker(false, {
        stepOneEmailNotificationFieldId: 'approver',
        stepOneEmailNotificationFieldIds: ['approver', 'step2'],
      })
      await userEvent.click(
        within(screen.getByTitle('3. Approver Email')).getByLabelText(
          'Remove selected option',
        ),
      )
      await userEvent.click(document.body)
      await waitFor(() =>
        expect(mutate).toHaveBeenCalledWith(
          {
            emails: [],
            stepsToNotify: [],
            stepOneEmailNotificationFieldId: 'step2',
            stepOneEmailNotificationFieldIds: ['step2'],
          },
          expect.anything(),
        ),
      )
    })
  })
})

const emailField: FormFieldDto<EmailFieldBase> = {
  _id: 'email',
  globalId: 'email',
  description: '',
  title: 'Applicant email',
  fieldType: BasicField.Email,
  required: true,
  disabled: false,
  hasAllowedEmailDomains: false,
  allowedEmailDomains: [],
  isVerifiable: false,
  autoReplyOptions: {
    hasAutoReply: true,
    includeFormSummary: true,
    autoReplySubject: 'Workshop registration',
    autoReplySender: 'Agency',
    autoReplyMessage: 'Welcome',
  },
}

const renderConfirmation = (field = emailField) => {
  saveField.mockClear()
  const client = new QueryClient()
  const Form = () => {
    const [draft, setDraft] = useState<EmailFieldBase['autoReplyOptions']>()
    return (
      <>
        <ConfirmationEditor
          field={field}
          draft={draft}
          onDraftChange={setDraft}
        />
        <output aria-label="Preview subject">
          {draft?.autoReplySubject ?? field.autoReplyOptions.autoReplySubject}
        </output>
      </>
    )
  }
  render(
    // @ts-expect-error missing children in react-query v3 provider types
    <QueryClientProvider client={client}>
      {/* Toasts only show inside the Chakra provider. */}
      <ChakraProvider>
        <Form />
      </ChakraProvider>
    </QueryClientProvider>,
  )
}

describe('confirmation settings and preview', () => {
  it('updates the separate preview while typing and restores saved wording on cancel', async () => {
    renderConfirmation()
    const subject = screen.getByDisplayValue('Workshop registration')
    await userEvent.clear(subject)
    await userEvent.type(subject, 'Revised subject')
    expect(screen.getByLabelText('Preview subject')).toHaveTextContent(
      'Revised subject',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByLabelText('Preview subject')).toHaveTextContent(
      'Workshop registration',
    )
    expect(saveField).not.toHaveBeenCalled()
  })

  it('lets a saved response copy be turned off, but not on again, on payment forms', async () => {
    payment.connected = true
    try {
      renderConfirmation()
      const toggle = screen.getByRole('checkbox', {
        name: 'Include a copy of their responses',
      })
      expect(toggle).toBeChecked()
      expect(toggle).toBeEnabled()
      expect(
        screen.getByText(/send a separate payment confirmation email/),
      ).toBeInTheDocument()
      await userEvent.click(toggle)
      expect(toggle).not.toBeChecked()
      expect(toggle).toBeDisabled()
      expect(
        screen.getByText('PDF responses are not available for payment forms.'),
      ).toBeInTheDocument()
    } finally {
      payment.connected = false
    }
  })

  it('always shows subject, sender and content in that order and respects payment restrictions', () => {
    payment.enabled = true
    try {
      renderConfirmation({
        ...emailField,
        autoReplyOptions: {
          ...emailField.autoReplyOptions,
          includeFormSummary: false,
        },
      })
      expect(
        screen.getByRole('checkbox', {
          name: 'Include a copy of their responses',
        }),
      ).toBeDisabled()
      expect(
        screen
          .getAllByRole('textbox')
          .map((box) => (box as HTMLInputElement).value),
      ).toEqual(['Workshop registration', 'Agency', 'Welcome'])
    } finally {
      payment.enabled = false
    }
  })

  it('persists PDF and copy settings independently and keeps confirmation delivery enabled', async () => {
    saveField.mockResolvedValueOnce(emailField)
    renderConfirmation()
    await userEvent.click(
      screen.getByRole('checkbox', {
        name: 'Include a copy of their responses',
      }),
    )
    await userEvent.clear(screen.getByDisplayValue('Workshop registration'))
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    await waitFor(() =>
      expect(saveField).toHaveBeenCalledWith({
        formId: 'form',
        updateFieldBody: {
          ...emailField,
          autoReplyOptions: {
            ...emailField.autoReplyOptions,
            includeFormSummary: false,
            autoReplySubject: '',
          },
        },
      }),
    )
    expect(
      await screen.findByText(`The field "${emailField.title}" was updated.`),
    ).toBeInTheDocument()
  })

  it('explains invalid sender names before saving and allows clearing the override', async () => {
    renderConfirmation()
    const sender = screen.getByDisplayValue('Agency')
    await userEvent.type(sender, ':')
    expect(
      screen.getByText('Remove the colon from the sender name.'),
    ).toBeVisible()
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()
    await userEvent.clear(sender)
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled()
  })
  it('preserves the draft after a failed save and submits the same copy on retry', async () => {
    saveField
      .mockRejectedValueOnce(new Error('Save failed'))
      .mockResolvedValueOnce(emailField)
    renderConfirmation()
    await userEvent.type(
      screen.getByDisplayValue('Workshop registration'),
      ' updated',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save')
    expect(screen.getByLabelText('Preview subject')).toHaveTextContent(
      'Workshop registration updated',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    await waitFor(() =>
      expect(
        screen.queryByRole('button', { name: 'Save changes' }),
      ).not.toBeInTheDocument(),
    )
    expect(saveField).toHaveBeenLastCalledWith({
      formId: 'form',
      updateFieldBody: {
        ...emailField,
        autoReplyOptions: {
          ...emailField.autoReplyOptions,
          autoReplySubject: 'Workshop registration updated',
        },
      },
    })
  })
})
