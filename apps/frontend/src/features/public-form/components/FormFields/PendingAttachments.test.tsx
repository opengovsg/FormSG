import { FormProvider, useForm } from 'react-hook-form'
import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import imageCompression from 'browser-image-compression'

import { MB } from 'formsg-shared/constants/file'
import { BasicField } from 'formsg-shared/types'

import { render } from '~/test-utils'

import { FormFieldValues } from '~templates/Field'
import { AttachmentField } from '~templates/Field/Attachment/AttachmentField'
import { AttachmentFieldSchema } from '~templates/Field/types'

import { usePendingAttachments } from '../../hooks/usePendingAttachments'
import {
  PublicFormContext,
  PublicFormContextProps,
} from '../../PublicFormContext'

import { PublicFormSubmitButton } from './PublicFormSubmitButton'

vi.mock('browser-image-compression', () => ({ default: vi.fn() }))
vi.mock('../SingleSubmissionModal/SingleSubmissionModal', () => ({
  SingleSubmissionModal: () => null,
}))

const pdf = new File(['pdf'], 'a.pdf', { type: 'application/pdf' })
const photo = new File([new Uint8Array(2 * MB)], 'b.jpg', {
  type: 'image/jpeg',
})

const setup = async (
  multiple = true,
  action: 'submit' | 'payment' | 'draft' = 'submit',
) => {
  const trigger = vi.fn().mockResolvedValue(false)
  const save = vi.fn()
  const submit = vi.fn()
  let finish!: (file: File) => void
  vi.mocked(imageCompression).mockImplementationOnce(
    () =>
      new Promise<File>((resolve) => {
        finish = resolve
      }),
  )
  const Form = () => {
    const methods = useForm<FormFieldValues>({
      defaultValues: { files: multiple ? [pdf] : undefined },
    })
    const pendingAttachments = usePendingAttachments()
    return (
      <PublicFormContext.Provider
        value={
          {
            pendingAttachments,
            isPaymentEnabled: action === 'payment',
            isSaveDraftEnabled: action === 'draft',
            onSaveDraft: () =>
              pendingAttachments.run('draft', () =>
                save(methods.getValues('files')),
              ),
          } as PublicFormContextProps
        }
      >
        <FormProvider {...methods}>
          <AttachmentField
            schema={
              {
                _id: 'files',
                title: 'Upload',
                description: '',
                questionNumber: 1,
                fieldType: BasicField.Attachment,
                allowMultiple: multiple,
                attachmentSize: '1',
                required: multiple,
              } as AttachmentFieldSchema
            }
          />
          <PublicFormSubmitButton
            formFields={[]}
            formLogics={[]}
            onSubmit={methods.handleSubmit(submit)}
            trigger={action === 'payment' ? trigger : methods.trigger}
          />
        </FormProvider>
      </PublicFormContext.Provider>
    )
  }
  render(<Form />)
  fireEvent.change(screen.getByTestId('files'), { target: { files: [photo] } })
  await waitFor(() => expect(finish).toBeDefined())
  const button = screen.getByRole('button', {
    name:
      action === 'payment'
        ? /proceed to pay/i
        : action === 'draft'
          ? /save a draft/i
          : /submit now/i,
  })
  fireEvent.click(button)
  expect(button).toBeDisabled()
  fireEvent.click(button)
  expect(submit).not.toHaveBeenCalled()
  return { submit, finish, button, trigger, save }
}

it('submits both files once after compression and copying finish', async () => {
  const { submit, finish } = await setup()
  await act(async () =>
    finish(new File(['photo'], 'b.jpg', { type: 'image/jpeg' })),
  )
  await waitFor(() => expect(submit).toHaveBeenCalledTimes(1))
  expect(submit.mock.calls[0][0].files.map((file: File) => file.name)).toEqual([
    'a.pdf',
    'b.jpg',
  ])
})

it.each([true, false])(
  'keeps the processing error and cancels submit (multiple=%s)',
  async (multiple) => {
    const { submit, finish, button } = await setup(multiple)
    await act(async () => finish(new File([], 'b.jpg')))
    await waitFor(() => expect(button).toBeEnabled())
    expect(screen.getByText(/issue processing your image/)).toBeVisible()
    expect(submit).not.toHaveBeenCalled()
  },
)

it('defers payment validation until the new files are ready', async () => {
  const { trigger, finish } = await setup(true, 'payment')
  expect(trigger).not.toHaveBeenCalled()
  await act(async () => finish(new File(['photo'], 'b.jpg')))
  await waitFor(() => expect(trigger).toHaveBeenCalledTimes(1))
})

it('saves the latest files in a draft', async () => {
  const { save, finish } = await setup(true, 'draft')
  expect(save).not.toHaveBeenCalled()
  await act(async () => finish(new File(['photo'], 'b.jpg')))
  await waitFor(() => expect(save).toHaveBeenCalledTimes(1))
  expect(save.mock.calls[0][0]).toHaveLength(2)
})
