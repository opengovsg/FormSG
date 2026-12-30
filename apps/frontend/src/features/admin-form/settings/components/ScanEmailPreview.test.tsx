import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { featureFlags } from 'formsg-shared/constants'

import { render } from '~/test-utils'

import original from '~assets/svgs/brand/brand-hort-colour.svg?raw'

import refreshed from '~features/brand/logos/formsg.svg?raw'

import { EmailMessagePreview, ScanEmailPreview } from './ScanEmailPreview'

const flags = vi.hoisted(() => new Map<string, boolean>())
vi.mock('~features/brand/useBrandRefresh', () => ({
  useBrandRefresh: () => flags.get(featureFlags.brandRefresh) ?? false,
}))
vi.mock('@growthbook/growthbook-react', () => ({
  useFeatureIsOn: (key: string) => flags.get(key) ?? true,
}))
afterEach(() => flags.clear())

// html2pdf draws to a canvas, which jsdom cannot do.
const generatePdf = vi.hoisted(() =>
  vi.fn(async () => ({ pdfBlob: new Blob() })),
)
vi.mock(
  '../../responses/IndividualResponsePage/utils/generateResponsePdf',
  () => ({ generateResponsePdfBlob: generatePdf }),
)

const email = () => {
  const frame = screen.getByTitle('Email message preview')
  return new DOMParser().parseFromString(
    frame.getAttribute('srcdoc')!,
    'text/html',
  )
}

it.each([false, true])(
  'embeds the selected logo without external images (refresh %s)',
  (enabled) => {
    flags.set(featureFlags.brandRefresh, enabled)
    render(<EmailMessagePreview kind="payment" formTitle="Workshop" />)
    const doc = email()
    const logo = within(doc.body).getByAltText('FormSG')
    expect(logo.getAttribute('src')).toBe(
      'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(enabled ? refreshed : original),
    )
    expect(doc.head.innerHTML).toContain('img-src data:;')
  },
)

it('renders the envelope above the email document and the selected outcome inside it', () => {
  const props = {
    kind: 'completion' as const,
    formTitle: 'Workshop',
    recipientLabel: 'Applicant’s Email',
    isMrf: true,
    isApproval: true,
  }
  const view = render(<EmailMessagePreview {...props} outcome="approved" />)
  expect(screen.getByText(/Approved - Workshop/)).toBeVisible()
  expect(screen.getByText('From: FormSG')).toBeVisible()
  expect(screen.getByText('To: Applicant’s Email')).toBeVisible()
  expect(within(email().body).getByText('Approved')).toBeTruthy()
  view.rerender(<EmailMessagePreview {...props} outcome="not-approved" />)
  expect(within(email().body).getByText('Not approved')).toBeTruthy()
})

it('renders editable copy as text and a receipt link as an inert example', () => {
  const view = render(
    <EmailMessagePreview
      kind="confirmation"
      formTitle="Workshop"
      body={'<strong>Example</strong>'}
    />,
  )
  expect(email().body.textContent).toContain('<strong>Example</strong>')
  view.rerender(<EmailMessagePreview kind="payment" formTitle="Workshop" />)
  expect(email().body.textContent).toContain('View proof of payment')
  expect(email().links).toHaveLength(0)
})

it('keeps the receipt visible and shows a toast when the browser blocks the shared preview', async () => {
  const open = vi.fn(() => false)
  const { container } = render(
    <ScanEmailPreview onOpen={open} kind="payment" formTitle="Workshop" />,
  )
  fireEvent.click(
    screen.getByRole('button', { name: 'Preview email in new tab' }),
  )
  expect(open).toHaveBeenCalledTimes(1)
  expect(
    await screen.findByText(/could not open in a new tab/),
  ).toBeInTheDocument()
  expect(within(container).queryByText(/could not open/)).toBeNull()
  expect(email().body.textContent).toContain('View proof of payment')
})

it.each(['hover', 'focus'])(
  'shows the open-in-new-tab tooltip on %s',
  async (input) => {
    render(
      <ScanEmailPreview
        kind="payment"
        formTitle="Workshop"
        onOpen={() => true}
      />,
    )
    const button = screen.getByRole('button', {
      name: 'Preview email in new tab',
    })
    if (input === 'hover') await userEvent.hover(button)
    else await userEvent.tab()
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'Preview email in new tab',
    )
  },
)

it('uses the configured receipt amount and labels only a variable amount as a sample', () => {
  const view = render(
    <EmailMessagePreview
      kind="payment"
      formTitle="Workshop"
      fixedAmountCents={8095}
    />,
  )
  expect(email().body.textContent).toContain('S$80.95')
  expect(screen.queryByText(/sample amount/i)).not.toBeInTheDocument()
  view.rerender(<EmailMessagePreview kind="payment" formTitle="Workshop" />)
  expect(email().body.textContent).toContain('S$25.00')
  expect(screen.getByText(/sample amount/i)).toBeInTheDocument()
})

it('shows example answers only in legacy messages that include responses', () => {
  const view = render(
    <EmailMessagePreview kind="completion" isEmailMode formTitle="Workshop" />,
  )
  expect(email().body.textContent).toContain('Example answer')
  view.rerender(
    <EmailMessagePreview
      kind="confirmation"
      isEmailMode
      formTitle="Workshop"
      includeSummary
    />,
  )
  expect(email().body.textContent).toContain('Example answer')
  view.rerender(
    <EmailMessagePreview
      kind="confirmation"
      isEmailMode
      formTitle="Workshop"
    />,
  )
  expect(email().body.textContent).not.toContain('Example answer')
})

it('shows toasts for blocked pop-ups and failed PDFs and keeps the attachment available', async () => {
  const close = vi.fn()
  const open = vi.spyOn(window, 'open').mockReturnValueOnce(null)
  open.mockReturnValueOnce({ close } as unknown as Window)
  generatePdf.mockRejectedValueOnce(new Error('PDF failed'))
  const { container } = render(
    <EmailMessagePreview
      kind="confirmation"
      formTitle="Workshop"
      includeSummary
    />,
  )
  const attachment = screen.getByRole('button', { name: /RefNo/ })
  await userEvent.click(attachment)
  expect(await screen.findByText(/Allow pop-ups/)).toBeInTheDocument()
  await userEvent.click(attachment)
  expect(
    await screen.findByText(/sample PDF could not be opened/),
  ).toBeInTheDocument()
  expect(within(container).queryByText(/Allow pop-ups|try again/)).toBeNull()
  expect(close).toHaveBeenCalledTimes(1)
  expect(attachment).toBeEnabled()
})

it('opens a sample response PDF from the attachment', async () => {
  const tab = { location: { href: '' } }
  vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window)
  URL.createObjectURL = vi.fn(() => 'blob:sample')
  render(
    <EmailMessagePreview
      kind="confirmation"
      formTitle="Workshop"
      formId="workshop"
      includeSummary
    />,
  )
  await userEvent.click(
    screen.getByRole('button', { name: 'RefNo 6b0e348488d90db0b7ac658e.pdf' }),
  )
  await waitFor(() => expect(tab.location.href).toBe('blob:sample'))
  expect(generatePdf).toHaveBeenCalledWith({
    form: { title: 'Workshop', _id: 'workshop' },
    submission: expect.objectContaining({
      refNo: '6b0e348488d90db0b7ac658e',
      submissionTime: 'Thu, 03 Dec 2026 10:00:00 AM',
    }),
  })
})

it.each([undefined, 'approved', 'not-approved'] as const)(
  'includes representative JSON in workflow completion (%s), in delivery order',
  (outcome) => {
    render(
      <EmailMessagePreview
        kind="completion"
        formTitle="Workshop"
        formId="workshop"
        isMrf
        isApproval={!!outcome}
        outcome={outcome}
      />,
    )
    const content = within(email().body)
    expect(content.getByText('-- Start of JSON --')).toBeTruthy()
    expect(content.getByText('-- End of JSON --')).toBeTruthy()
    expect(
      JSON.parse(content.getByText(/^\[\{"question"/).textContent!),
    ).toEqual([
      { question: 'Form ID', answer: 'workshop' },
      { question: 'Response ID', answer: '6b0e348488d90db0b7ac658e' },
      { question: 'Timestamp', answer: 'Thu, 03 Dec 2026 10:00:00 AM' },
      { question: 'Example question', answer: 'Example answer' },
    ])
  },
)

it('honours the JSON opt-out flag and always leads the JSON with the Form ID', () => {
  const props = {
    kind: 'completion' as const,
    formTitle: 'Workshop',
    formId: 'workshop',
    isMrf: true,
    isEmailJsonDisabled: true,
  }
  const view = render(<EmailMessagePreview {...props} />)
  expect(email().body.textContent).not.toContain('-- Start of JSON --')
  flags.set(featureFlags.settingsIntegrationsJson, false)
  view.rerender(<EmailMessagePreview {...props} />)
  expect(email().body.textContent).toContain('-- Start of JSON --')
  expect(email().body.textContent).toContain('"Form ID"')
  view.rerender(
    <EmailMessagePreview {...props} kind="confirmation" includeSummary />,
  )
  expect(email().body.textContent).not.toContain('-- Start of JSON --')
  view.rerender(<EmailMessagePreview {...props} kind="payment" />)
  expect(email().body.textContent).not.toContain('-- Start of JSON --')
})
