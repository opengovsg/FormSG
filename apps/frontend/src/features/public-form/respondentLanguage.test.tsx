import { composeStories } from '@storybook/react-vite'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import * as stories from './PublicFormPage.stories'

const {
  Default: EnglishOnly,
  MultiLanguage,
  SingpassMyInfoError,
} = composeStories(stories)

type PageLoad = {
  /** Query string of the form link, e.g. `?lang=zh-SG`. */
  query?: string
  /** The respondent's language saved on an earlier visit. */
  saved?: string
  /** Languages set on the phone or computer. Kept for later page loads. */
  device?: string[]
}

let closeForm = () => {}

/** Opens a form link the way a browser does: a fresh page load. */
const openForm = async (
  Form: typeof MultiLanguage,
  { query = '', saved, device }: PageLoad = {},
) => {
  closeForm()
  window.history.replaceState(null, '', `/${query}`)
  if (saved) localStorage.setItem('formsg-language-choice', saved)
  if (device) vi.spyOn(navigator, 'languages', 'get').mockReturnValue(device)
  vi.resetModules()
  await import('~/i18n/i18n')
  await act(async () => {
    closeForm = render(<Form />).unmount
  })
}

const findButton = (name: string | RegExp) =>
  screen.findByRole('button', { name })

const pickLanguage = async (from: string, to: string) => {
  const user = userEvent.setup()
  await user.click(await findButton(from))
  await user.click(screen.getByRole('menuitem', { name: to }))
}

afterEach(() => {
  closeForm = () => {}
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('respondent language on page load', () => {
  it.each<[PageLoad, string]>([
    [{ saved: 'zh-SG' }, '华文'],
    [{ query: '?lang=zh-SG' }, '华文'],
    [{ query: '?lng=zh-SG' }, 'English'],
    [{ query: '?lang=zh' }, '华文'],
    [{ query: '?lang=zh-CN' }, '华文'],
    [{ query: '?lang=zh-Hans' }, '华文'],
    [{ query: '?lang=zh-Hans-SG' }, '华文'],
    [{ query: '?lang=ms' }, 'Melayu'],
    [{ query: '?lang=ms-MY' }, 'Melayu'],
    [{ query: '?lang=ta' }, 'தமிழ்'],
    [{ query: '?lang=ta-IN' }, 'தமிழ்'],
    [{ query: '?lang=ZH' }, '华文'],
    [{ query: '?lang=zh-cn' }, '华文'],
    [{ query: '?lang=zh_CN' }, '华文'],
    [{ query: '?lang=ms-my' }, 'Melayu'],
    [{ query: '?lang=zh-TW' }, 'English'],
    [{ query: '?lang=zh-Hant-SG' }, 'English'],
    [{ device: ['zh-CN'] }, '华文'],
    [{ device: ['zh-MY'] }, '华文'],
    [{ device: ['ta-MY'] }, 'தமிழ்'],
    [{ device: ['ms-MY'] }, 'Melayu'],
    [{ device: ['ta-IN'] }, 'தமிழ்'],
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

  it('keeps the language the respondent picked after an English-only form', async () => {
    await openForm(MultiLanguage)
    await pickLanguage('English', '华文')
    await openForm(EnglishOnly)
    await findButton(/Submit now/)

    await openForm(MultiLanguage)

    expect(await findButton('华文')).toBeInTheDocument()
    expect(await findButton(/立即提交/)).toBeInTheDocument()
  })

  it('keeps the language from the link for the next form', async () => {
    await openForm(MultiLanguage, { query: '?lang=zh-SG' })
    await findButton('华文')

    await openForm(MultiLanguage)

    expect(await findButton('华文')).toBeInTheDocument()
  })

  it("doesn't keep a language from the link that FormSG doesn't offer", async () => {
    await openForm(MultiLanguage, { query: '?lang=ja', device: ['zh-SG'] })
    await findButton('English')

    await openForm(MultiLanguage)

    expect(await findButton('华文')).toBeInTheDocument()
  })

  it("doesn't keep the device language when the link's lang is empty", async () => {
    await openForm(MultiLanguage, { query: '?lang=', device: ['zh-SG'] })
    await findButton('华文')

    await openForm(MultiLanguage, { device: ['en-SG'] })

    expect(await findButton('English')).toBeInTheDocument()
  })

  it('ignores the English that older FormSG saved for every respondent', async () => {
    localStorage.setItem('formsg-language', 'en-SG')

    await openForm(MultiLanguage, { device: ['zh-SG'] })

    expect(await findButton('华文')).toBeInTheDocument()
  })
})

it('shows the Myinfo error once after the form applies its language', async () => {
  await openForm(SingpassMyInfoError)
  await findButton(/Log in with Singpass/)

  expect(
    screen.getAllByText(/Myinfo details could not be retrieved/),
  ).toHaveLength(1)
})
