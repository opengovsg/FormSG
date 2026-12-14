import { GrowthBook, GrowthBookProvider } from '@growthbook/growthbook-react'
import { composeStory } from '@storybook/react-vite'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { featureFlags } from 'formsg-shared/constants'

import * as stories from './SettingsEmailsPage.stories'

it('shows the email being edited in the preview and marks its card', async () => {
  const Page = composeStory(stories.WorkshopApproval, stories.default)
  render(<Page />)
  const card = await screen.findByRole('button', {
    name: /Coordinator’s Email/,
  })
  expect(
    screen.getByText(/^Approved - Community workshop registration/),
  ).toBeInTheDocument()

  await userEvent.click(card)
  expect(
    screen.getByText('Your coordinator details are confirmed'),
  ).toBeInTheDocument()
  expect(card).toHaveAttribute('aria-current', 'true')
  expect(
    screen.getByRole('button', { name: /Applicant’s Email/ }),
  ).not.toHaveAttribute('aria-current')

  await userEvent.click(
    screen.getByRole('heading', { name: 'Completion emails' }),
  )
  expect(
    screen.getByText(/^Approved - Community workshop registration/),
  ).toBeInTheDocument()
})

it('explains a switched-off Email field and still allows opening full Preview', async () => {
  const Page = composeStory(stories.WorkshopApproval, stories.default)
  render(<Page />)
  const card = await screen.findByRole('button', { name: /Applicant’s Email/ })
  await userEvent.click(card)
  const toggle = await screen.findByRole('checkbox', {
    name: 'Send acknowledgement email',
  })
  await userEvent.click(toggle)
  expect(screen.queryByTitle('Email message preview')).not.toBeInTheDocument()
  expect(card).toHaveAttribute('aria-current', 'true')
  expect(
    screen.getByRole('button', {
      name: 'Preview email in new tab',
      hidden: true,
    }),
  ).toBeEnabled()
  expect(
    screen.getByText('Acknowledgement emails are off for this field.'),
  ).toBeInTheDocument()

  await userEvent.click(toggle)
  expect(screen.getByTitle('Email message preview')).toBeInTheDocument()
})

it('asks before leaving an Email field with unsaved changes', async () => {
  const Page = composeStory(stories.WorkshopApproval, stories.default)
  render(<Page />)
  const card = await screen.findByRole('button', { name: /Applicant’s Email/ })
  await userEvent.click(card)
  await userEvent.type(
    screen.getByDisplayValue('We received your registration'),
    ' today',
  )

  const leavingPage = new Event('beforeunload', { cancelable: true })
  window.dispatchEvent(leavingPage)
  expect(leavingPage.defaultPrevented).toBe(true)

  await userEvent.click(
    screen.getByRole('heading', { name: 'Completion emails' }),
  )
  await userEvent.click(
    await screen.findByRole('button', { name: 'No, return to editing' }),
  )
  expect(
    screen.getByDisplayValue('We received your registration today'),
  ).toBeInTheDocument()

  const other = screen.getByRole('button', { name: /Coordinator’s Email/ })
  await userEvent.click(other)
  await userEvent.click(
    await screen.findByRole('button', { name: 'Yes, discard changes' }),
  )
  expect(other).toHaveAttribute('aria-expanded', 'true')
  expect(card).toHaveAttribute('aria-expanded', 'false')
  expect(
    screen.queryByDisplayValue('We received your registration today'),
  ).not.toBeInTheDocument()
})

it('takes the admin to the settings of the email picked in the preview', async () => {
  const Page = composeStory(stories.WorkshopApproval, stories.default)
  render(<Page />)
  const card = await screen.findByRole('button', {
    name: /Coordinator’s Email/,
  })
  const pick = async (name: RegExp) => {
    await userEvent.click(
      screen.getByRole('combobox', { name: 'Email preview', hidden: true }),
    )
    await userEvent.click(screen.getByRole('option', { name, hidden: true }))
  }

  await pick(/Coordinator’s Email/)
  expect(card).toHaveAttribute('aria-expanded', 'true')
  expect(card).toHaveFocus()

  await pick(/^Completion - Approved$/)
  expect(screen.getByRole('combobox', { name: /Recipients/ })).toHaveFocus()
})

const renderWithJsonToggle = (story: typeof stories.PrivateStorageForm) => {
  const Page = composeStory(story, stories.default)
  const growthbook = new GrowthBook({
    features: {
      [featureFlags.settingsIntegrationsJson]: { defaultValue: true },
    },
  })
  render(
    <GrowthBookProvider growthbook={growthbook}>
      <Page />
    </GrowthBookProvider>,
  )
}

const jsonToggle = { name: 'Enable JSON' }

it('lets an admin turn off JSON from the Completion emails section', async () => {
  renderWithJsonToggle(stories.PrivateMultiRespondentFormNoWorkflow)
  const section = await screen.findByRole('region', {
    name: 'Completion emails',
  })
  const toggle = within(section).getByRole('checkbox', jsonToggle)
  expect(toggle).toBeChecked()
  await userEvent.click(toggle)
  await waitFor(() => expect(toggle).not.toBeChecked())
})

it.each([
  { form: 'email mode forms', story: stories.PrivateEmailForm },
  { form: 'forms with no recipient', story: stories.PrivateStorageForm },
])('does not offer the JSON toggle on $form', async ({ story }) => {
  renderWithJsonToggle(story)
  await screen.findByRole('heading', { name: 'Completion emails' })
  expect(screen.queryByRole('checkbox', jsonToggle)).not.toBeInTheDocument()
})
