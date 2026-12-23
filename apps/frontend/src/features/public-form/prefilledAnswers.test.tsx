import { composeStories } from '@storybook/react-vite'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import {
  BasicField,
  FormFieldDto,
  FormResponseMode,
  PublicFormViewDto,
} from 'formsg-shared/types'

import { getDatadogActionName, isMaskedInDatadogReplay } from '~/test-utils'

import { ApiService } from '~services/ApiService'

import { getFilledIn } from './utils/prefilledAnswers'
import * as stories from './PublicFormPage.stories'
import { getInitialFormValues } from './PublicFormProvider'
import { getPublicFormView } from './PublicFormService'

const {
  SingpassAuthorized,
  SingpassNothingInTables,
  SingpassPrefilledFromTables,
  SingpassPrefilledFromTablesAddsRow,
  SingpassPrefilledFromTablesAndUrl,
  WithPrefilledLockedAndNormalFields,
} = composeStories(stories)

// The page loads its parts when it needs them, which is slow on a busy machine.
const PAGE_LOAD = { timeout: 15_000 }
vi.setConfig({ testTimeout: 30_000 })

afterEach(() => {
  vi.restoreAllMocks()
})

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

    const name = await screen.findByDisplayValue(
      'Mei Lin Example',
      {},
      PAGE_LOAD,
    )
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

    const submit = await screen.findByRole(
      'button',
      { name: /submit/i },
      PAGE_LOAD,
    )
    expect(submit).toBeInTheDocument()
    for (const input of screen.getAllByRole('textbox')) {
      expect(isMaskedInDatadogReplay(input)).toBe(false)
    }
    expect(document.body).not.toHaveTextContent(/Tables|prefill/i)
  })
})

describe('the message about answers from Tables', () => {
  const ADDS =
    'We filled in some answers from your record with this agency. Check them before you submit.'
  const UPDATES = `${ADDS} Your answers may update that record.`
  const ADDS_WITH_OTHERS =
    'Some fields below have been pre-filled, including answers from your record with this agency. Check them before you submit.'
  const UPDATES_WITH_OTHERS = `${ADDS_WITH_OTHERS} Your answers may update that record.`

  /** Changes what the story's mock answers when the form opens. */
  const changeView = (change: (view: PublicFormViewDto) => void) => {
    const { get } = ApiService
    vi.spyOn(ApiService, 'get').mockImplementation(async (...request) => {
      const response = await get(...request)
      const view = response.data as PublicFormViewDto | undefined
      if (view?.form?.form_fields) change(view)
      return response as never
    })
  }

  const waitForForm = () =>
    screen.findByRole('button', { name: /submit/i }, PAGE_LOAD)

  it('says that the answers come from a record, before the first field', async () => {
    render(<SingpassPrefilledFromTablesAddsRow />)

    const message = await screen.findByText(ADDS, {}, PAGE_LOAD)
    const name = screen.getByDisplayValue('Mei Lin Example')
    expect(
      message.compareDocumentPosition(name) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('also says that the response may update the record', async () => {
    render(<SingpassPrefilledFromTables />)

    expect(await screen.findByText(UPDATES, {}, PAGE_LOAD)).toBeVisible()
  })

  it('is one message with the one about answers from the address', async () => {
    render(<SingpassPrefilledFromTablesAndUrl />)

    expect(
      await screen.findByText(UPDATES_WITH_OTHERS, {}, PAGE_LOAD),
    ).toBeVisible()
    expect(screen.getAllByLabelText('Info message icon')).toHaveLength(1)
  })

  it('is one message too when the response adds a row', async () => {
    changeView((view) => delete view.prefilledRecord)
    render(<SingpassPrefilledFromTablesAndUrl />)

    expect(
      await screen.findByText(ADDS_WITH_OTHERS, {}, PAGE_LOAD),
    ).toBeVisible()
  })

  it('is missing when nothing was filled in', async () => {
    render(<SingpassNothingInTables />)

    await waitForForm()
    expect(document.body).not.toHaveTextContent(/your record|filled/)
  })

  it('is missing when something else filled in the only answer', async () => {
    changeView((view) => {
      const filledByAddress = view.form.form_fields.find(
        ({ title }) => title === 'Short Text With Normal Prefill',
      )!
      view.prefilledAnswers = { [filledByAddress._id]: 'From Tables' }
    })
    render(<SingpassPrefilledFromTablesAndUrl />)

    await waitForForm()
    expect(document.body).toHaveTextContent(
      'Some fields below have been pre-filled.',
    )
    expect(document.body).not.toHaveTextContent('your record')
  })

  it('leaves the message about answers from the address as it was', async () => {
    render(<WithPrefilledLockedAndNormalFields />)

    expect(
      await screen.findByText(
        'Some fields below have been pre-filled.',
        {},
        PAGE_LOAD,
      ),
    ).toBeVisible()
  })
})

describe('what goes back to Tables with a response', () => {
  const prefilledRecord = { record: 'signed', person: 'me' }
  const seen = (options: Partial<Parameters<typeof getFilledIn>[0]> = {}) =>
    getFilledIn({
      formFields: [TEXT],
      prefilledAnswers: { text: 'From Tables' },
      prefilledRecord,
      initialValues: { text: 'From Tables' },
      draftResponses: {},
      ...options,
    })?.questionIds

  it('is nothing when a response adds a row', () => {
    expect(seen({ prefilledRecord: undefined })).toBeUndefined()
  })

  it('names the answers that the respondent saw', () => {
    expect(seen()).toEqual(['text'])
    // Something else filled in the field.
    expect(seen({ initialValues: { text: 'From the address' } })).toEqual([])
    expect(
      seen({ prefilledAnswers: undefined, initialValues: { text: '' } }),
    ).toEqual([])
  })

  it('remembers an answer that they removed before they saved a draft', () => {
    const cleared = {
      initialValues: { text: '' },
      draftResponses: { text: '' },
    }
    const draft = { person: 'me', questionIds: ['text'] }

    expect(seen({ ...cleared, draft })).toEqual(['text'])
    // Typed before Tables had an answer, or by someone else.
    expect(seen(cleared)).toEqual([])
    expect(
      seen({ ...cleared, draft: { ...draft, person: 'someone else' } }),
    ).toEqual([])
    // The question has changed since, so the draft gives no answer to it.
    expect(seen({ ...cleared, draftResponses: {}, draft })).toEqual([])
  })

  it('is sent with the response', async () => {
    // The story's mock adds required fields after those from Tables.
    const { get } = ApiService
    vi.spyOn(ApiService, 'get').mockImplementation(async (...request) => {
      const response = await get(...request)
      const { form } = (response.data ?? {}) as Partial<PublicFormViewDto>
      form?.form_fields?.splice(7)
      return response as never
    })
    const post = vi
      .spyOn(ApiService, 'post')
      .mockResolvedValue({ data: { submissionId: 'one', timestamp: 1 } })
    const user = userEvent.setup()
    render(<SingpassPrefilledFromTables />)

    await user.clear(
      await screen.findByDisplayValue('Mei Lin Example', {}, PAGE_LOAD),
    )
    await user.click(screen.getByRole('button', { name: /submit/i }))

    await waitFor(() =>
      expect(post).toHaveBeenCalledWith(
        expect.stringContaining('/submissions/storage'),
        expect.anything(),
        expect.anything(),
      ),
    )
    const [, formData] = post.mock.calls.find(([url]) =>
      url.includes('/submissions/storage'),
    )!
    const body = JSON.parse(String((formData as FormData).get('body')))
    expect(body.responses[0]).toMatchObject({ answer: '' })
    expect(body.tablesPrefill).toEqual({
      record: 'signed.record',
      questionIds: body.responses
        .slice(0, 6)
        .map(({ _id }: { _id: string }) => _id),
    })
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
