import { composeStories } from '@storybook/react-vite'
import { render, screen } from '@testing-library/react'

import { GUIDE_SPCP_ESRVCID } from '~constants/links'

import * as stories from './SettingsAuthPage.stories'

const { PrivateStorageNilAuthForm } = composeStories(stories)

it('links to the Singpass guide from the toggle description, with no separate intro line', async () => {
  render(<PrivateStorageNilAuthForm />)
  await screen.findByRole('checkbox', {
    name: 'Enable Singpass authentication',
  })
  expect(screen.getByRole('link', { name: /^Learn more/ })).toHaveAttribute(
    'href',
    GUIDE_SPCP_ESRVCID,
  )
  expect(
    screen.queryByText(/Authenticate respondents via Singpass/),
  ).not.toBeInTheDocument()
  expect(
    screen.getByText(/Respondents must log in with Singpass/),
  ).toContainElement(screen.getByRole('link', { name: /^Learn more/ }))
})
