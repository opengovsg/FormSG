import { composeStory } from '@storybook/react-vite'
import { render, screen } from '@testing-library/react'

import * as stories from './SettingsEmailsPage.stories'

const CLOSE_FORM_FIRST = /close your form to new responses/i

it('lets admins change recipients while a storage-mode form is open', async () => {
  const Page = composeStory(stories.PublicForm, stories.default)
  render(<Page />)

  expect(
    await screen.findByRole('textbox', {
      name: /notifications for new responses/i,
    }),
  ).toBeEnabled()
  expect(screen.queryByText(CLOSE_FORM_FIRST)).not.toBeInTheDocument()
})

it('lets admins change completion recipients while a multi-respondent form is open', async () => {
  const Page = composeStory(stories.PublicMultiRespondentForm, stories.default)
  render(<Page />)

  expect(
    await screen.findByRole('combobox', {
      name: /recipients/i,
    }),
  ).toBeEnabled()
  expect(screen.queryByText(CLOSE_FORM_FIRST)).not.toBeInTheDocument()
})

it('keeps recipients locked while an Email-mode form is open', async () => {
  const Page = composeStory(stories.PublicEmailForm, stories.default)
  render(<Page />)

  expect(
    await screen.findByRole('textbox', {
      name: /notifications for new responses/i,
    }),
  ).toBeDisabled()
  expect(screen.getByText(CLOSE_FORM_FIRST)).toBeInTheDocument()
})
