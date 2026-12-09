import { composeStory } from '@storybook/react-vite'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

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

it('highlights a switched-off Email field and leaves its preview blank', async () => {
  const Page = composeStory(stories.WorkshopApproval, stories.default)
  render(<Page />)
  const card = await screen.findByRole('button', { name: /Applicant’s Email/ })
  await userEvent.click(card)
  const toggle = await screen.findByRole('checkbox', {
    name: 'Send confirmation email',
  })
  await userEvent.click(toggle)
  expect(screen.queryByTitle('Email message preview')).not.toBeInTheDocument()
  expect(card).toHaveAttribute('aria-current', 'true')
  expect(
    screen.getByRole('button', {
      name: 'Preview email in new tab',
      hidden: true,
    }),
  ).toBeDisabled()

  await userEvent.click(toggle)
  expect(screen.getByTitle('Email message preview')).toBeInTheDocument()
})
