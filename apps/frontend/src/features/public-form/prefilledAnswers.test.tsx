import { composeStories } from '@storybook/react-vite'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { BasicField, FormFieldDto, FormResponseMode } from 'formsg-shared/types'

import { getDatadogActionName, isMaskedInDatadogReplay } from '~/test-utils'

import { ApiService } from '~services/ApiService'

import * as stories from './PublicFormPage.stories'
import { getInitialFormValues } from './PublicFormProvider'
import { getPublicFormView } from './PublicFormService'

const { SingpassAuthorized, SingpassPrefilledFromTables } =
  composeStories(stories)

const TEXT = {
  _id: 'text',
  fieldType: BasicField.ShortText,
  title: 'Name',
} as FormFieldDto

const initialValue = (
  options: Partial<Parameters<typeof getInitialFormValues>[0]> = {},
) =>
  getInitialFormValues({
    formResponseMode: FormResponseMode.Encrypt,
    augmentedFormFields: [TEXT],
    fieldPrefillMap: {},
    draftResponsesToRestore: {},
    prefilledAnswers: { text: 'From Tables' },
    searchParams: new URLSearchParams(),
    isSaveDraftEnabled: true,
    ...options,
  }).text

describe('answers from Tables', () => {
  it.each([FormResponseMode.Encrypt, FormResponseMode.Multirespondent])(
    'give way to everything else that fills in a field, in %s mode',
    (formResponseMode) => {
      const valueWith = (
        options: Partial<Parameters<typeof getInitialFormValues>[0]>,
      ) => initialValue({ formResponseMode, ...options })
      const fieldPrefillMap = {
        text: { prefillValue: 'From the address', lockPrefill: false },
      }
      const draftResponsesToRestore = { text: 'From a draft' }

      expect(valueWith({})).toBe('From Tables')
      expect(valueWith({ draftResponsesToRestore })).toBe('From a draft')
      expect(valueWith({ draftResponsesToRestore, fieldPrefillMap })).toBe(
        'From the address',
      )
      expect(valueWith({ fieldPrefillMap })).toBe('From the address')
      expect(
        valueWith({
          fieldPrefillMap,
          augmentedFormFields: [
            {
              ...TEXT,
              myInfo: { attr: 'name' },
              fieldValue: 'From MyInfo',
            } as unknown as FormFieldDto,
          ],
        }),
      ).toBe('From MyInfo')
    },
  )

  it('do not bring back an answer that the respondent cleared', () => {
    const draftResponsesToRestore = { text: '' }

    expect(initialValue({ draftResponsesToRestore })).toBe('')
    expect(
      initialValue({ draftResponsesToRestore, isSaveDraftEnabled: false }),
    ).toBe('From Tables')
  })

  it('leave a form as it was when there are none', () => {
    expect(initialValue({ prefilledAnswers: undefined })).toBe('')
  })

  it('show in the inputs, hidden from session replays, and can be changed', async () => {
    const user = userEvent.setup()
    render(<SingpassPrefilledFromTables />)

    const name = await screen.findByDisplayValue('Mei Lin Example')
    expect(name).toBeEnabled()
    const filled = [
      name,
      screen.getByRole('spinbutton', { name: /Years of experience/ }),
      screen.getByDisplayValue('15/01/2027'),
      screen.getByText('First aid'),
      screen.getByRole('radio', { name: 'Afternoon' }),
      screen.getByRole('checkbox', { name: 'Halal' }),
    ]
    for (const input of filled) {
      expect(isMaskedInDatadogReplay(input)).toBe(true)
      expect(getDatadogActionName(input)).toBe('Prefilled field')
    }
    expect(filled[1]).toHaveValue('4')
    expect(screen.getByRole('radio', { name: 'Afternoon' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Morning' })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Vegetarian' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Halal' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'No nuts' })).not.toBeChecked()

    const team = screen.getByRole('textbox', { name: /Team/ })
    expect(team).toHaveValue('')
    expect(isMaskedInDatadogReplay(team)).toBe(false)

    await user.clear(name)
    await user.type(name, 'Someone else')
    expect(name).toHaveValue('Someone else')
  })

  it('leave no sign on a form without them', async () => {
    render(<SingpassAuthorized />)

    const submit = await screen.findByRole('button', { name: /submit/i })
    expect(submit).toBeInTheDocument()
    for (const input of screen.getAllByRole('textbox')) {
      expect(isMaskedInDatadogReplay(input)).toBe(false)
    }
    expect(document.body).not.toHaveTextContent(/Tables|prefill/i)
  })
})

describe('getPublicFormView', () => {
  it('keeps an answer that looks like a date as it is', async () => {
    const date = '2027-01-15T00:00:00.000Z'
    vi.spyOn(ApiService, 'get').mockResolvedValueOnce({
      data: { form: { closeAt: date }, prefilledAnswers: { text: date } },
    })

    const view = await getPublicFormView('61540ece3d4a6e50ac0cc6ff')

    expect(view.prefilledAnswers).toEqual({ text: date })
    expect(view.form.closeAt).toBeInstanceOf(Date)
  })
})
