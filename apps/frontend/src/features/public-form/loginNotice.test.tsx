import { composeStories } from '@storybook/react-vite'
import { render, screen } from '@testing-library/react'

import { FormAuthType } from 'formsg-shared/types'

import { FormAuthMessage } from './components/FormAuth/FormAuthMessage'
import * as stories from './PublicFormPage.stories'

const {
  SingpassUnauthorized,
  SingpassUnauthorizedSubmitterIdCollectionEnabled,
  SingpassMyInfoUnauthorized,
  CorppassUnauthorized,
  CorppassUnauthorizedSubmitterIdCollectionEnabled,
  SingpassUnauthorizedTablesFills,
  SingpassUnauthorizedTablesUpdates,
  SingpassUnauthorizedTablesUnknown,
  SingpassUnauthorizedCollectedTablesFills,
  SingpassUnauthorizedCollectedTablesUpdates,
  SingpassUnauthorizedCollectedTablesUnknown,
} = composeStories(stories)

// The page loads its parts when it needs them, which is slow on a busy machine.
const PAGE_LOAD = { timeout: 15_000 }
vi.setConfig({ testTimeout: 30_000 })

const SINGPASS = 'Sign in with Singpass to access this form.'
const CORPPASS = 'Corporate entity login is required for this form.'

describe('what a respondent reads before they log in', () => {
  const expectNotice = async (signIn: string, notice: string) => {
    const message = await screen.findByText(new RegExp(signIn), {}, PAGE_LOAD)
    expect(message.textContent).toBe(`${signIn}\n${notice}`)
  }

  it.each([
    [
      'Your Singpass login ID will not be included with your form submission.',
      SINGPASS,
      SingpassUnauthorized,
    ],
    [
      'Your Singpass login ID will not be included with your form submission.',
      SINGPASS,
      SingpassMyInfoUnauthorized,
    ],
    [
      'Your Singpass login ID will be included with your form submission.',
      SINGPASS,
      SingpassUnauthorizedSubmitterIdCollectionEnabled,
    ],
    [
      'Your Singpass and Corppass login ID will not be included with your form submission.',
      CORPPASS,
      CorppassUnauthorized,
    ],
    [
      'Your Singpass and Corppass login ID will be included with your form submission.',
      CORPPASS,
      CorppassUnauthorizedSubmitterIdCollectionEnabled,
    ],
  ])('stays as it was without Tables: %s', async (notice, signIn, Story) => {
    render(<Story />)

    await expectNotice(signIn, notice)
  })

  it.each([
    [
      'Your NRIC or FIN will be used to look for your record with this agency and fill in answers for you.',
      SingpassUnauthorizedTablesFills,
    ],
    [
      'Your NRIC or FIN will be used to look for your record with this agency and update it with your answers.',
      SingpassUnauthorizedTablesUpdates,
    ],
    [
      'Your NRIC or FIN may be used to look for your record with this agency and update it with your answers.',
      SingpassUnauthorizedTablesUnknown,
    ],
    [
      'Your NRIC or FIN will be included with your form submission. It will also be used to look for your record with this agency and fill in answers for you.',
      SingpassUnauthorizedCollectedTablesFills,
    ],
    [
      'Your NRIC or FIN will be included with your form submission. It will also be used to look for your record with this agency and update it with your answers.',
      SingpassUnauthorizedCollectedTablesUpdates,
    ],
    [
      'Your NRIC or FIN will be included with your form submission. It may also be used to look for your record with this agency and update it with your answers.',
      SingpassUnauthorizedCollectedTablesUnknown,
    ],
  ])('says what Tables uses their NRIC for: %s', async (notice, Story) => {
    render(<Story />)

    await expectNotice(SINGPASS, notice)
  })

  it('says nothing about their NRIC in a later step', () => {
    render(
      <FormAuthMessage authType={FormAuthType.SP} tablesNricUse="update" />,
    )

    expect(screen.getByText(SINGPASS).textContent).toBe(`${SINGPASS}\n`)
  })
})
