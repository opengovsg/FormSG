import { useFeatureIsOn } from '@growthbook/growthbook-react'
import { act, renderHook } from '@testing-library/react'

import { featureFlags } from 'formsg-shared/constants'
import { FormOrigin, FormResponseMode } from 'formsg-shared/types/form/form'

import { useUser } from '~features/user/queries'
import {
  useCreateFormMutations,
  useEmailModeFeedbackMutation,
} from '~features/workspace/mutations'
import { useWorkspaceContext } from '~features/workspace/WorkspaceContext'

import { CreateFormFlowStates } from './CreateFormWizardContext'
import { useCreateFormWizardContext } from './CreateFormWizardProvider'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}))
vi.mock('@growthbook/growthbook-react')
vi.mock('~features/workspace/mutations')
vi.mock('~features/user/queries')
vi.mock('~features/workspace/WorkspaceContext')
vi.mock('~utils/formSdk', () => ({
  default: {
    crypto: { generate: () => ({ publicKey: 'pk', secretKey: 'sk' }) },
  },
}))

const mrfMutation = { isLoading: false, mutate: vi.fn() }
const storageMutation = { isLoading: false, mutate: vi.fn() }

const setFlags = ({ paperTracking }: { paperTracking: boolean }) => {
  vi.mocked(useFeatureIsOn).mockImplementation(
    (flag: string) =>
      flag === featureFlags.enablePaperTrackingSetUpPage && paperTracking,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(useCreateFormMutations).mockReturnValue({
    createEmailModeFormMutation: { isLoading: false, mutate: vi.fn() },
    createStorageModeFormMutation: storageMutation,
    createMultirespondentModeFormMutation: mrfMutation,
  } as any)
  vi.mocked(useEmailModeFeedbackMutation).mockReturnValue({
    emailModeFeedbackMutation: { isLoading: false, mutate: vi.fn() },
  } as any)
  vi.mocked(useUser).mockReturnValue({
    user: { email: 'admin@example.com' },
  } as any)
  vi.mocked(useWorkspaceContext).mockReturnValue({
    activeWorkspace: { _id: 'ws1' },
    isDefaultWorkspace: false,
  } as any)
})

describe('useCreateFormWizardContext — paper-forms origin step', () => {
  it('diverts from the title step to the origin step when paper tracking is enabled', async () => {
    setFlags({ paperTracking: true })
    const { result } = renderHook(() => useCreateFormWizardContext(vi.fn()))

    act(() => result.current.formMethods.reset({ title: 'My form' }))
    await act(async () => {
      await result.current.handleProceedFromDetails()
    })

    expect(result.current.currentStep).toBe(CreateFormFlowStates.Origin)
    expect(mrfMutation.mutate).not.toHaveBeenCalled()
  })

  it('defaults to a multi-respondent form', () => {
    setFlags({ paperTracking: false })
    const { result } = renderHook(() => useCreateFormWizardContext(vi.fn()))

    expect(result.current.formMethods.getValues('responseMode')).toBe(
      FormResponseMode.Multirespondent,
    )
  })

  it('creates the storage-mode form without origin metadata', async () => {
    setFlags({ paperTracking: true })
    const { result } = renderHook(() => useCreateFormWizardContext(vi.fn()))

    act(() =>
      result.current.formMethods.reset({
        title: 'My form',
        responseMode: FormResponseMode.Encrypt,
        formOrigin: FormOrigin.Paper,
      }),
    )
    await act(async () => {
      await result.current.handleCreateStorageModeOrMultirespondentForm()
    })

    expect(storageMutation.mutate).toHaveBeenCalledTimes(1)
    expect(storageMutation.mutate.mock.calls[0][0]).not.toHaveProperty(
      'metadata',
    )
  })

  it('creates the MRF form with the chosen origin as metadata', async () => {
    setFlags({ paperTracking: true })
    const { result } = renderHook(() => useCreateFormWizardContext(vi.fn()))

    act(() =>
      result.current.formMethods.reset({
        title: 'My form',
        responseMode: FormResponseMode.Multirespondent,
        formOrigin: FormOrigin.DigitalExisting,
      }),
    )
    await act(async () => {
      await result.current.handleCreateStorageModeOrMultirespondentForm()
    })

    expect(mrfMutation.mutate).toHaveBeenCalledTimes(1)
    expect(mrfMutation.mutate.mock.calls[0][0]).toEqual(
      expect.objectContaining({
        metadata: { formOrigins: { value: [FormOrigin.DigitalExisting] } },
      }),
    )
  })

  it('preserves the origin answer across a Back→Forward round-trip and submits it unchanged', async () => {
    setFlags({ paperTracking: true })
    const { result } = renderHook(() => useCreateFormWizardContext(vi.fn()))

    act(() =>
      result.current.formMethods.reset({
        title: 'My form',
        responseMode: FormResponseMode.Multirespondent,
        formOrigin: FormOrigin.DigitalExisting,
      }),
    )
    await act(async () => {
      await result.current.handleProceedFromDetails()
    })
    expect(result.current.currentStep).toBe(CreateFormFlowStates.Origin)

    act(() => result.current.goToFormDetails())
    expect(result.current.currentStep).toBe(CreateFormFlowStates.Details)
    expect(result.current.formMethods.getValues('formOrigin')).toBe(
      FormOrigin.DigitalExisting,
    )

    await act(async () => {
      await result.current.handleProceedFromDetails()
    })
    expect(result.current.currentStep).toBe(CreateFormFlowStates.Origin)

    await act(async () => {
      await result.current.handleCreateStorageModeOrMultirespondentForm()
    })
    expect(mrfMutation.mutate.mock.calls[0][0]).toEqual(
      expect.objectContaining({
        metadata: { formOrigins: { value: [FormOrigin.DigitalExisting] } },
      }),
    )
  })

  it('exposes the "Next step" proceed label when paper tracking is enabled', () => {
    setFlags({ paperTracking: true })
    const { result } = renderHook(() => useCreateFormWizardContext(vi.fn()))

    expect(result.current.proceedCtaLabel).toBe(
      'features.workspace.modals.forms.create.details.next',
    )
  })

  it('exposes the "Create" proceed label when paper tracking is disabled', () => {
    setFlags({ paperTracking: false })
    const { result } = renderHook(() => useCreateFormWizardContext(vi.fn()))

    expect(result.current.proceedCtaLabel).toBe(
      'features.workspace.modals.forms.create.details.create',
    )
  })

  it('creates directly from the title step without metadata when paper tracking is off', async () => {
    setFlags({ paperTracking: false })
    const { result } = renderHook(() => useCreateFormWizardContext(vi.fn()))

    act(() =>
      result.current.formMethods.reset({
        title: 'My form',
        responseMode: FormResponseMode.Multirespondent,
        formOrigin: FormOrigin.Paper,
      }),
    )
    await act(async () => {
      await result.current.handleProceedFromDetails()
    })

    expect(result.current.currentStep).toBe(CreateFormFlowStates.Details)
    expect(mrfMutation.mutate).toHaveBeenCalledTimes(1)
    expect(mrfMutation.mutate.mock.calls[0][0]).not.toHaveProperty('metadata')
  })
})
