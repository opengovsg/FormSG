import { useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import imageCompression from 'browser-image-compression'

import { MB } from 'formsg-shared/constants/file'
import { AttachmentSize, BasicField } from 'formsg-shared/types/field'
import {
  FormColorTheme,
  FormResponseMode,
  LogicConditionState,
  LogicDto,
  LogicIfValue,
  LogicType,
} from 'formsg-shared/types/form'

import { render } from '~/test-utils'

import fileArrayBuffer from '~utils/fileArrayBuffer'
import { FormFieldValues } from '~templates/Field'

import {
  PublicFormContext,
  PublicFormContextProps,
} from '~features/public-form/PublicFormContext'
import { createAttachmentWork } from '~features/public-form/utils/attachmentWork'

import { FormFields } from './FormFields'

vi.mock('browser-image-compression', () => ({
  __esModule: true,
  default: vi.fn(),
}))

vi.mock('~utils/fileArrayBuffer', async () => {
  const actual = await vi.importActual<typeof import('~utils/fileArrayBuffer')>(
    '~utils/fileArrayBuffer',
  )
  return { __esModule: true, default: vi.fn(actual.default) }
})

vi.mock('~features/public-form/hooks/useFetchPrefillQuery', () => ({
  useFetchPrefillQuery: () => false,
}))

vi.mock('./FormSectionsContext', async (importOriginal) => {
  const formSections = { setVisibleFieldIdsForScrollData: () => {} }
  return {
    ...(await importOriginal<typeof import('./FormSectionsContext')>()),
    useFormSections: () => formSections,
  }
})

vi.mock('../FormPaymentPage/FormPaymentResumeModal', () => ({
  PublicFormPaymentResumeModal: () => null,
}))

vi.mock('../FormPaymentPage/FormPaymentService', () => ({
  getPreviousPaymentId: vi.fn().mockRejectedValue(new Error('no payment')),
}))

vi.mock('../FormPaymentModal/FormPaymentModal', () => ({
  FormPaymentModal: () => <div>Payment modal</div>,
}))

vi.mock('../SingleSubmissionModal/SingleSubmissionModal', () => ({
  SingleSubmissionModal: () => null,
}))

const FIELD_ID = '611b94dfbb9e300012f702a7'
const OTHER_FIELD_ID = '611b94dfbb9e300012f702a8'

const attachmentField = {
  _id: FIELD_ID,
  fieldType: BasicField.Attachment,
  title: 'Upload your documents',
  description: '',
  required: false,
  disabled: false,
  attachmentSize: AttachmentSize.TwoMb,
}

const yesNoField = {
  _id: '611b94dfbb9e300012f702a9',
  fieldType: BasicField.YesNo,
  title: 'Are you overseas?',
  description: '',
  required: false,
  disabled: false,
}

const preventSubmitOnYes: LogicDto = {
  _id: '611b94dfbb9e300012f702aa' as LogicDto['_id'],
  logicType: LogicType.PreventSubmit,
  preventSubmitMessage: 'You cannot submit',
  conditions: [
    {
      field: yesNoField._id,
      state: LogicConditionState.Equal,
      value: 'Yes',
      ifValueType: LogicIfValue.SingleSelect,
    },
  ],
}

const Form = ({
  allowMultiple,
  otherField = false,
  preventableByYesNo = false,
  isPaymentEnabled = false,
  onSubmit,
}: {
  allowMultiple: boolean
  otherField?: boolean
  preventableByYesNo?: boolean
  isPaymentEnabled?: boolean
  onSubmit: (values: FormFieldValues) => void
}) => {
  const formFields = [
    { ...attachmentField, allowMultiple },
    ...(otherField
      ? [
          {
            ...attachmentField,
            _id: OTHER_FIELD_ID,
            title: 'Upload your photo',
            allowMultiple: false,
          },
        ]
      : []),
    ...(preventableByYesNo ? [yesNoField] : []),
  ]
  // Stable like the real provider's, as FormFields resets when it changes.
  const [defaultFormValues] = useState(() =>
    Object.fromEntries(formFields.map(({ _id }) => [_id, ''])),
  )
  const formMethods = useForm<FormFieldValues>({
    defaultValues: defaultFormValues,
    mode: 'onTouched',
  })
  const [attachmentWork] = useState(createAttachmentWork)

  return (
    <PublicFormContext.Provider
      value={
        {
          formId: 'form-id',
          form: { responseMode: FormResponseMode.Encrypt, startPage: {} },
          defaultFormValues,
          fieldPrefillMap: {},
          augmentedFormFields: formFields,
          isPaymentEnabled,
          isPreview: false,
          isSaveDraftEnabled: false,
          hasSingleSubmissionValidationError: false,
          attachmentWork,
        } as unknown as PublicFormContextProps
      }
    >
      <FormProvider {...formMethods}>
        <FormFields
          formFields={formFields as never}
          formLogics={preventableByYesNo ? [preventSubmitOnYes] : []}
          colorTheme={FormColorTheme.Blue}
          onSubmit={onSubmit}
        />
      </FormProvider>
    </PublicFormContext.Provider>
  )
}

const smallPdf = () =>
  new File(['pdf'], 'form.pdf', { type: 'application/pdf' })

const largePhoto = () => {
  const photo = new File(['photo'], 'photo.jpg', { type: 'image/jpeg' })
  Object.defineProperty(photo, 'size', { value: 3 * MB })
  return photo
}

const pendingCompression = () => {
  let resolve!: (blob: Blob) => void
  const compressed = new Promise<Blob>((r) => (resolve = r))
  vi.mocked(imageCompression).mockReturnValueOnce(compressed as Promise<File>)
  return resolve
}

const pendingClone = () => {
  let resolve!: (buffer: ArrayBuffer) => void
  const cloned = new Promise<ArrayBuffer>((r) => (resolve = r))
  vi.mocked(fileArrayBuffer).mockReturnValueOnce(cloned)
  return resolve
}

const fileNames = (value: unknown) =>
  (Array.isArray(value) ? value : [value]).map((file: File) => file.name)

beforeEach(() => {
  vi.clearAllMocks()
})

describe('submitting while an attachment is still processing', () => {
  it('waits for a multi-file drop before submitting, once, with both files', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Form allowMultiple onSubmit={onSubmit} />)
    const input = screen.getByTestId(FIELD_ID)
    const submitButton = screen.getByRole('button', { name: /submit now/i })

    await user.upload(input, smallPdf())
    await screen.findByText('form.pdf')

    const resolveCompression = pendingCompression()
    await user.upload(input, largePhoto())
    await waitFor(() => expect(imageCompression).toHaveBeenCalledTimes(1))

    await user.click(submitButton)
    await user.click(submitButton)
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText(/processing files/i)).toBeInTheDocument()

    resolveCompression(new Blob(['tiny'], { type: 'image/jpeg' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(fileNames(onSubmit.mock.calls[0][0][FIELD_ID])).toEqual([
      'form.pdf',
      'photo.jpg',
    ])
  })

  it('does not submit when the pending drop fails, and shows the error', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Form allowMultiple onSubmit={onSubmit} />)
    const input = screen.getByTestId(FIELD_ID)
    const submitButton = screen.getByRole('button', { name: /submit now/i })

    await user.upload(input, smallPdf())
    await screen.findByText('form.pdf')

    const resolveCompression = pendingCompression()
    await user.upload(input, largePhoto())
    await waitFor(() => expect(imageCompression).toHaveBeenCalledTimes(1))

    await user.click(submitButton)
    resolveCompression(new Blob([], { type: 'image/jpeg' }))

    await screen.findByText(/there was an issue processing your image/i)
    await screen.findByText(/your form wasn't submitted/i)
    await waitFor(() => expect(submitButton).toBeEnabled())
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('waits before opening the payment modal', async () => {
    const user = userEvent.setup()
    render(<Form allowMultiple={false} isPaymentEnabled onSubmit={vi.fn()} />)
    const input = screen.getByTestId(FIELD_ID)
    const payButton = screen.getByRole('button', { name: /proceed to pay/i })

    const resolveCompression = pendingCompression()
    await user.upload(input, largePhoto())
    await waitFor(() => expect(imageCompression).toHaveBeenCalledTimes(1))

    await user.click(payButton)
    expect(screen.queryByText('Payment modal')).not.toBeInTheDocument()

    resolveCompression(new Blob(['tiny'], { type: 'image/jpeg' }))

    await screen.findByText('Payment modal')
  })

  it.each([
    { allowMultiple: false, error: /there was an error reading your file/i },
    { allowMultiple: true, error: /we couldn't read form\.pdf/i },
  ])(
    'does not submit when a pending file cannot be read (allowMultiple: $allowMultiple)',
    async ({ allowMultiple, error }) => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()
      render(<Form allowMultiple={allowMultiple} onSubmit={onSubmit} />)
      const input = screen.getByTestId(FIELD_ID)
      const submitButton = screen.getByRole('button', { name: /submit now/i })

      const resolveClone = pendingClone()
      await user.upload(input, smallPdf())
      await waitFor(() => expect(fileArrayBuffer).toHaveBeenCalledTimes(1))

      await user.click(submitButton)
      expect(onSubmit).not.toHaveBeenCalled()
      resolveClone(new ArrayBuffer(0))

      await waitFor(() => expect(submitButton).toBeEnabled())
      expect(screen.getByText(error)).toBeInTheDocument()
      expect(onSubmit).not.toHaveBeenCalled()
    },
  )

  it('waits for drops in every attachment field before submitting', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Form allowMultiple otherField onSubmit={onSubmit} />)
    const input = screen.getByTestId(FIELD_ID)
    const otherInput = screen.getByTestId(OTHER_FIELD_ID)
    const submitButton = screen.getByRole('button', { name: /submit now/i })

    await user.upload(input, smallPdf())
    await screen.findByText('form.pdf')

    const resolveCompression = pendingCompression()
    const resolveOtherCompression = pendingCompression()
    await user.upload(input, largePhoto())
    await user.upload(otherInput, largePhoto())
    await waitFor(() => expect(imageCompression).toHaveBeenCalledTimes(2))

    await user.click(submitButton)
    resolveCompression(new Blob(['tiny'], { type: 'image/jpeg' }))
    await screen.findByText('photo.jpg')
    expect(onSubmit).not.toHaveBeenCalled()

    resolveOtherCompression(new Blob(['tiny'], { type: 'image/jpeg' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    const values = onSubmit.mock.calls[0][0]
    expect(fileNames(values[FIELD_ID])).toEqual(['form.pdf', 'photo.jpg'])
    expect(fileNames(values[OTHER_FIELD_ID])).toEqual(['photo.jpg'])
  })

  it('does not submit when a drop in one of several fields fails', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Form allowMultiple otherField onSubmit={onSubmit} />)
    const input = screen.getByTestId(FIELD_ID)
    const otherInput = screen.getByTestId(OTHER_FIELD_ID)
    const submitButton = screen.getByRole('button', { name: /submit now/i })

    const resolveCompression = pendingCompression()
    const resolveOtherCompression = pendingCompression()
    await user.upload(input, largePhoto())
    await user.upload(otherInput, largePhoto())
    await waitFor(() => expect(imageCompression).toHaveBeenCalledTimes(2))

    await user.click(submitButton)
    resolveCompression(new Blob(['tiny'], { type: 'image/jpeg' }))
    resolveOtherCompression(new Blob([], { type: 'image/jpeg' }))

    await screen.findByText(/there was an issue processing your image/i)
    await waitFor(() => expect(submitButton).toBeEnabled())
    expect(screen.getByText('photo.jpg')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('does not submit when another drop starts and fails during the wait', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Form allowMultiple otherField onSubmit={onSubmit} />)
    const submitButton = screen.getByRole('button', { name: /submit now/i })

    const resolveCompression = pendingCompression()
    await user.upload(screen.getByTestId(FIELD_ID), largePhoto())
    await waitFor(() => expect(imageCompression).toHaveBeenCalledTimes(1))

    await user.click(submitButton)
    const resolveClone = pendingClone()
    await user.upload(screen.getByTestId(OTHER_FIELD_ID), smallPdf())
    await waitFor(() =>
      expect(fileArrayBuffer).toHaveBeenLastCalledWith(
        expect.objectContaining({ name: 'form.pdf' }),
      ),
    )
    resolveClone(new ArrayBuffer(0))
    await screen.findByText(/there was an error reading your file/i)
    resolveCompression(new Blob(['tiny'], { type: 'image/jpeg' }))

    await waitFor(() => expect(submitButton).toBeEnabled())
    expect(
      screen.getByText(/there was an error reading your file/i),
    ).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('does not submit when an answer edited during the wait prevents submission', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(
      <Form allowMultiple={false} preventableByYesNo onSubmit={onSubmit} />,
    )
    const submitButton = screen.getByRole('button', { name: /submit now/i })

    const resolveCompression = pendingCompression()
    await user.upload(screen.getByTestId(FIELD_ID), largePhoto())
    await waitFor(() => expect(imageCompression).toHaveBeenCalledTimes(1))

    await user.click(submitButton)
    await user.click(screen.getByText('Yes'))
    await screen.findByText('You cannot submit')
    resolveCompression(new Blob(['tiny'], { type: 'image/jpeg' }))

    await screen.findByText('photo.jpg')
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: /submission disabled/i }),
      ).toBeDisabled(),
    )
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
