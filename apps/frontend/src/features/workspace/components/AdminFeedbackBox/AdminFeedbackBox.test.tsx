import { ChakraProvider } from '@chakra-ui/react'
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'

import { Language } from 'formsg-shared/types'

import i18n from '~/i18n/i18n'

import { theme } from '~theme/index'

import { AdminFeedbackBox } from './AdminFeedbackBox'

const { create, update, toast } = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
  toast: vi.fn(),
}))
vi.mock('~hooks/useToast', () => ({ useToast: () => toast }))
vi.mock('~features/workspace/mutations', () => ({
  useAdminFeedbackMutation: () => ({
    createAdminFeedbackMutation: { mutateAsync: create },
    updateAdminFeedbackMutation: { mutateAsync: update },
  }),
}))

beforeAll(() => i18n.changeLanguage(Language.ENGLISH))
beforeEach(() => {
  vi.clearAllMocks()
  create.mockResolvedValue({ _id: 'record' })
  update.mockResolvedValue(undefined)
})

function show(question: 'paired' | 'csat') {
  const onClose = vi.fn()
  render(
    <ChakraProvider theme={theme}>
      <AdminFeedbackBox
        question={question}
        triggerSource="publish"
        formId="form"
        displayId={question === 'paired' ? 'display-id' : undefined}
        onClose={onClose}
      />
    </ChakraProvider>,
  )
  return onClose
}

it('shows ease first, allows satisfaction first and retains the shared draft through edits and a failed submit', async () => {
  const onClose = show('paired')
  const [ease, satisfaction] = screen.getAllByRole('radiogroup')
  expect(ease).toHaveAccessibleName('How easy was it to publish your form?')
  expect(screen.queryByText(/1 = Very difficult/)).toBeNull()
  expect(screen.queryByRole('textbox')).toBeNull()
  fireEvent.click(within(satisfaction).getByRole('radio', { name: '4 stars' }))
  const comment = screen.getByRole('textbox', { name: 'Tell us more' })
  fireEvent.change(comment, { target: { value: 'A draft' } })
  fireEvent.click(within(ease).getByRole('radio', { name: '2 stars' }))
  fireEvent.click(within(satisfaction).getByRole('radio', { name: '5 stars' }))
  await waitFor(() => expect(update).toHaveBeenCalledTimes(2))
  expect(create).toHaveBeenCalledWith(
    expect.objectContaining({
      csat: 4,
      surveyVersion: 'paired',
      displayId: 'display-id',
    }),
  )
  update.mockRejectedValueOnce(new Error('offline'))
  fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
  await waitFor(() =>
    expect(toast).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'danger' }),
    ),
  )
  expect(onClose).not.toHaveBeenCalled()
  expect(comment).toHaveValue('A draft')
  fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
  await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
  expect(update).toHaveBeenLastCalledWith({
    feedbackId: 'record',
    comment: 'A draft',
  })
})

it('allows a single ease rating to be submitted', async () => {
  const onClose = show('paired')
  const [ease] = screen.getAllByRole('radiogroup')
  fireEvent.click(within(ease).getByRole('radio', { name: '1 star' }))
  fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
  await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
  expect(create).toHaveBeenCalledWith(
    expect.objectContaining({ easeOfUse: 1, surveyVersion: 'paired' }),
  )
  expect(update).not.toHaveBeenCalled()
})

it('keeps the single satisfaction prompt and rating-specific comment when disabled', async () => {
  show('csat')
  const satisfaction = screen.getByRole('radiogroup')
  fireEvent.click(within(satisfaction).getByRole('radio', { name: '1 star' }))
  expect(
    screen.getByRole('textbox', { name: 'What went wrong?' }),
  ).toBeVisible()
  await waitFor(() =>
    expect(create).toHaveBeenCalledWith({
      csat: 1,
      triggerSource: 'publish',
      formId: 'form',
    }),
  )
})
