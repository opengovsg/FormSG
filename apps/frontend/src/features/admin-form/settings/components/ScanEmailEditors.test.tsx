import { useState } from 'react'
import { QueryClient, QueryClientProvider } from 'react-query'
import { ChakraProvider } from '@chakra-ui/react'
import { render, screen, waitFor } from '@testing-library/react'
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

const { mutate, saveField, payment } = vi.hoisted(() => ({
  mutate: vi.fn(),
  saveField: vi.fn(),
  payment: { enabled: false, connected: false },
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
    useAdminFormWorkflow: () => ({
      emailFormFields: [],
      formWorkflow: [],
      isLoading: false,
    }),
  }),
)

const renderPicker = (isDisabled = false) => {
  mutate.mockClear()
  render(
    <CompletionRecipientEditor
      settings={
        {
          emails: [],
          stepsToNotify: [],
          stepOneEmailNotificationFieldId: '',
        } as unknown as MultirespondentFormSettings
      }
      isDisabled={isDisabled}
    />,
  )
  return screen.getByRole('combobox')
}

describe('completion email recipient edits', () => {
  it('saves a newly typed address when the admin leaves the picker', async () => {
    await userEvent.type(renderPicker(), 'office@example.org')
    await userEvent.click(document.body)
    await waitFor(() =>
      expect(mutate).toHaveBeenCalledWith(
        {
          emails: ['office@example.org'],
          stepsToNotify: [],
          stepOneEmailNotificationFieldId: '',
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

  it('shows a saved response copy as on when Stripe locks editing but payments are disabled', () => {
    payment.connected = true
    try {
      renderConfirmation()
      const toggle = screen.getByRole('checkbox', {
        name: 'Include a copy of their responses',
      })
      expect(toggle).toBeChecked()
      expect(toggle).toBeDisabled()
    } finally {
      payment.connected = false
    }
  })

  it('starts with customisation off for default wording and respects payment restrictions', async () => {
    payment.enabled = true
    try {
      renderConfirmation({
        ...emailField,
        autoReplyOptions: {
          ...emailField.autoReplyOptions,
          autoReplySender: '',
          autoReplySubject: '',
          autoReplyMessage: '',
        },
      })
      expect(
        screen.getByRole('checkbox', {
          name: 'Include a copy of their responses',
        }),
      ).toBeDisabled()
      const customise = screen.getByRole('checkbox', {
        name: 'Customise email',
      })
      expect(customise).not.toBeChecked()
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
      await userEvent.click(customise)
      expect(screen.getAllByRole('textbox')).toHaveLength(3)
    } finally {
      payment.enabled = false
    }
  })

  it('remembers edited wording when customisation is switched off and back on before saving', async () => {
    renderConfirmation()
    await userEvent.type(
      screen.getByDisplayValue('Workshop registration'),
      ' updated',
    )
    const customise = screen.getByRole('checkbox', { name: 'Customise email' })
    await userEvent.click(customise)
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Preview subject')).toBeEmptyDOMElement()
    await userEvent.click(customise)
    expect(
      screen.getByDisplayValue('Workshop registration updated'),
    ).toBeVisible()
  })

  it('persists PDF and copy settings independently and keeps confirmation delivery enabled', async () => {
    saveField.mockResolvedValueOnce(emailField)
    renderConfirmation()
    await userEvent.click(
      screen.getByRole('checkbox', {
        name: 'Include a copy of their responses',
      }),
    )
    await userEvent.click(
      screen.getByRole('checkbox', { name: 'Customise email' }),
    )
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    await waitFor(() =>
      expect(saveField).toHaveBeenCalledWith({
        formId: 'form',
        updateFieldBody: {
          ...emailField,
          autoReplyOptions: {
            hasAutoReply: true,
            includeFormSummary: false,
            autoReplySubject: '',
            autoReplySender: '',
            autoReplyMessage: '',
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
