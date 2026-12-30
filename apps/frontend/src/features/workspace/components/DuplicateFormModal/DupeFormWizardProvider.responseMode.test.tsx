import { useFeatureIsOn } from '@growthbook/growthbook-react'
import { act, renderHook } from '@testing-library/react'

import { featureFlags } from 'formsg-shared/constants'
import { FormOrigin, FormResponseMode } from 'formsg-shared/types'

import { usePreviewForm } from '~features/admin-form/common/queries'
import { useUser } from '~features/user/queries'
import {
  useDuplicateFormMutations,
  useEmailModeFeedbackMutation,
} from '~features/workspace/mutations'
import { useDashboard } from '~features/workspace/queries'

import { CreateFormFlowStates } from '../CreateFormModal/CreateFormWizardContext'

import { useDupeFormWizardContext } from './DupeFormWizardProvider'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}))
vi.mock('@growthbook/growthbook-react', () => ({
  useFeatureIsOn: vi.fn(),
}))
vi.mock('~features/workspace/queries')
vi.mock('~features/admin-form/common/queries')
vi.mock('~features/workspace/mutations')
vi.mock('~features/user/queries')

const setFlags = ({ paperTracking }: { paperTracking: boolean }) => {
  vi.mocked(useFeatureIsOn).mockImplementation(
    (flag: string) =>
      flag === featureFlags.enablePaperTrackingSetUpPage && paperTracking,
  )
}

const MOCK_FORM_ID = 'form123'
const MOCK_USER_EMAIL = 'admin@example.com'

const makeMockPreviewFormData = (responseMode = FormResponseMode.Encrypt) => ({
  spcpSession: null,
  form: { title: 'Source', form_fields: [], responseMode },
})

describe('DupeFormWizardProvider', () => {
  const dupeStorageModeFormMutation = { isLoading: false, mutate: vi.fn() }
  const dupeMultirespondentModeFormMutation = {
    isLoading: false,
    mutate: vi.fn(),
  }
  const dupeEmailModeFormMutation = { isLoading: false, mutate: vi.fn() }

  beforeEach(() => {
    vi.clearAllMocks()

    vi.mocked(useFeatureIsOn).mockReturnValue(false)

    vi.mocked(usePreviewForm).mockReturnValue({
      data: makeMockPreviewFormData(FormResponseMode.Encrypt) as any,
      isLoading: false,
    } as any)

    vi.mocked(useDashboard).mockReturnValue({
      data: [],
      isLoading: false,
    } as any)

    vi.mocked(useUser).mockReturnValue({
      user: { email: MOCK_USER_EMAIL } as any,
    } as any)

    vi.mocked(useDuplicateFormMutations).mockReturnValue({
      dupeEmailModeFormMutation,
      dupeStorageModeFormMutation,
      dupeMultirespondentModeFormMutation,
    } as any)

    vi.mocked(useEmailModeFeedbackMutation).mockReturnValue({
      emailModeFeedbackMutation: { isLoading: false, mutate: vi.fn() },
    } as any)
  })

  it('updates the suggested title on refetch only until the duplicate is created', async () => {
    const { result, rerender } = renderHook(() =>
      useDupeFormWizardContext(vi.fn(), {
        formIdToDuplicate: MOCK_FORM_ID as any,
      }),
    )
    const refreshDashboard = (titles: string[]) => {
      vi.mocked(useDashboard).mockReturnValue({
        data: titles.map((title) => ({ title })),
        isLoading: false,
      } as any)
      rerender()
    }

    expect(result.current.formMethods.getValues('title')).toBe('Source_1')
    refreshDashboard(['Source_1'])
    expect(result.current.formMethods.getValues('title')).toBe('Source_2')

    await act(async () => {
      await result.current.handleCreateStorageModeOrMultirespondentForm()
    })
    const [submitted, options] =
      dupeMultirespondentModeFormMutation.mutate.mock.calls[0]
    expect(submitted.title).toBe('Source_2')
    act(() => options.onSuccess())
    expect(result.current.currentStep).toBe(CreateFormFlowStates.Landing)

    // The secret key filename must keep the title that was submitted.
    refreshDashboard(['Source_1', 'Source_2'])
    expect(result.current.formMethods.getValues('title')).toBe('Source_2')
  })

  it('fires the multirespondent dupe mutation on default submit', async () => {
    const { result } = renderHook(() =>
      useDupeFormWizardContext(vi.fn(), {
        formIdToDuplicate: MOCK_FORM_ID as any,
      }),
    )

    act(() => {
      result.current.formMethods.setValue('title', 'New title')
    })
    await act(async () => {
      await result.current.handleCreateStorageModeOrMultirespondentForm()
    })

    expect(dupeMultirespondentModeFormMutation.mutate).toHaveBeenCalledTimes(1)
    expect(dupeMultirespondentModeFormMutation.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        formIdToDuplicate: MOCK_FORM_ID,
        title: 'New title',
        responseMode: FormResponseMode.Multirespondent,
      }),
      expect.anything(),
    )
    expect(dupeStorageModeFormMutation.mutate).not.toHaveBeenCalled()
  })

  it('fires the storage dupe mutation with [user.email] fallback when opened on the legacy step', async () => {
    const { result } = renderHook(() =>
      useDupeFormWizardContext(vi.fn(), {
        formIdToDuplicate: MOCK_FORM_ID as any,
        initialStep: CreateFormFlowStates.StorageModeDetails,
      }),
    )

    act(() => {
      result.current.formMethods.setValue('title', 'New title')
    })
    await act(async () => {
      await result.current.handleCreateStorageModeOrMultirespondentForm()
    })

    expect(dupeStorageModeFormMutation.mutate).toHaveBeenCalledTimes(1)
    expect(dupeStorageModeFormMutation.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        formIdToDuplicate: MOCK_FORM_ID,
        title: 'New title',
        responseMode: FormResponseMode.Encrypt,
        emails: [MOCK_USER_EMAIL],
      }),
      expect.anything(),
    )
    expect(dupeMultirespondentModeFormMutation.mutate).not.toHaveBeenCalled()
  })

  it('diverts to the origin step from details when paper tracking is enabled', async () => {
    setFlags({ paperTracking: true })
    const { result } = renderHook(() =>
      useDupeFormWizardContext(vi.fn(), {
        formIdToDuplicate: MOCK_FORM_ID as any,
      }),
    )

    act(() => result.current.formMethods.setValue('title', 'New title'))
    await act(async () => {
      await result.current.handleProceedFromDetails()
    })

    expect(result.current.currentStep).toBe(CreateFormFlowStates.Origin)
    expect(dupeMultirespondentModeFormMutation.mutate).not.toHaveBeenCalled()
    expect(dupeStorageModeFormMutation.mutate).not.toHaveBeenCalled()
  })

  it('re-asks origins and duplicates with them as metadata', async () => {
    setFlags({ paperTracking: true })
    const { result } = renderHook(() =>
      useDupeFormWizardContext(vi.fn(), {
        formIdToDuplicate: MOCK_FORM_ID as any,
      }),
    )

    act(() => {
      result.current.formMethods.setValue('title', 'New title')
      result.current.formMethods.setValue('formOrigin', FormOrigin.Paper)
    })
    await act(async () => {
      await result.current.handleCreateStorageModeOrMultirespondentForm()
    })

    expect(dupeMultirespondentModeFormMutation.mutate).toHaveBeenCalledTimes(1)
    expect(dupeMultirespondentModeFormMutation.mutate.mock.calls[0][0]).toEqual(
      expect.objectContaining({
        metadata: { formOrigins: { value: [FormOrigin.Paper] } },
      }),
    )
  })
})
