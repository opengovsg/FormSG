import { composeStories } from '@storybook/react-vite'
import { act, render, screen } from '@testing-library/react'

import * as stories from './PublicFormPage.stories'

const { Default: EnglishOnly, MultiLanguage } = composeStories(stories)

type PageLoad = {
  /** Query string of the form link, e.g. `?lang=zh-SG`. */
  query?: string
  /** The respondent's language saved on an earlier visit. */
  saved?: string
}

/** Opens a form link the way a browser does: a fresh page load. */
const openForm = async (
  Form: typeof MultiLanguage,
  { query = '', saved }: PageLoad = {},
) => {
  window.history.replaceState(null, '', `/${query}`)
  if (saved) localStorage.setItem('formsg-language', saved)
  vi.resetModules()
  await import('~/i18n/i18n')
  await act(async () => {
    render(<Form />)
  })
}

const findButton = (name: string | RegExp) =>
  screen.findByRole('button', { name })

afterEach(() => localStorage.clear())

describe('respondent language on page load', () => {
  it.each<[PageLoad, string]>([
    [{ saved: 'zh-SG' }, '中文'],
    [{ query: '?lang=zh-SG' }, '中文'],
    [{ query: '?lng=zh-SG' }, 'English'],
  ])(
    'a multi-language form opened with %j shows %s',
    async (pageLoad, language) => {
      await openForm(MultiLanguage, pageLoad)

      expect(await findButton(language)).toBeInTheDocument()
    },
  )

  it('opens a form without multi-language in English, whatever the respondent saved', async () => {
    await openForm(EnglishOnly, { saved: 'zh-SG' })

    expect(await findButton(/Submit now/)).toBeInTheDocument()
  })
})
