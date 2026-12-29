import { MemoryRouter, Route, Routes } from 'react-router'
import { ChakraProvider } from '@chakra-ui/react'
import { GrowthBook, GrowthBookProvider } from '@growthbook/growthbook-react'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { featureFlags } from 'formsg-shared/constants'
import {
  AnalyticsEventType,
  BasicField,
  DateString,
  FormSavedView,
  Language,
  SavedViewSortDirection,
} from 'formsg-shared/types'

import i18n from '~/i18n/i18n'

import { theme } from '~theme/index'

import { useAdminFeedbackStore } from '~features/workspace/components/AdminFeedbackContainer/adminFeedbackStore'

import { DownloadOptions } from '../types'

import { DownloadButton } from './DownloadButton'
import { ResponsesViewState } from './savedViews'

const FORM_ID = '0123456789abcdef01234567'

const mockLogAnalyticsEvent = vi.fn()
const mockMutate = vi.fn()
let mockOnSuccess: (result: {
  successCount: number
  expectedCount: number
  errorCount: number
}) => void = () => undefined
let mockOnError: (error: Error) => void = () => undefined
let mockOnSettled: (result?: Record<string, unknown>) => void = () => undefined
let mockIsDelightful = true
let mockIsOneZip = false
let mockContext: Record<string, unknown> = {}

vi.mock('~features/analytics/AnalyticsEventService', () => ({
  logAnalyticsEvent: (...args: unknown[]) => mockLogAnalyticsEvent(...args),
}))

vi.mock('~features/admin-form/responses/hooks', () => ({
  useIsDelightfulDashboard: () => mockIsDelightful,
  useIsOneZipDownload: () => mockIsOneZip,
}))

vi.mock('./UnlockedResponsesProvider', () => ({
  useUnlockedResponses: () => mockContext,
}))

vi.mock('../StorageResponsesContext', () => ({
  useStorageResponsesContext: () => ({
    downloadParams: { responsesCount: 12 },
    dateRangeResponsesCount: 12,
  }),
}))

vi.mock('../useDecryptionWorkers', () => ({
  default: ({
    mutateProps,
  }: {
    mutateProps: {
      onSuccess: typeof mockOnSuccess
      onError: typeof mockOnError
      onSettled: typeof mockOnSettled
    }
  }) => {
    mockOnSuccess = mutateProps.onSuccess
    mockOnError = mutateProps.onError
    mockOnSettled = mutateProps.onSettled
    return {
      handleBulkDownloadMutation: { mutate: mockMutate, isLoading: false },
      abortDecryption: vi.fn(),
    }
  },
}))

vi.mock('~templates/NavigationPrompt', () => ({
  NavigationPrompt: () => null,
}))

vi.mock('./DownloadWithAttachmentModal', () => ({
  DownloadWithAttachmentModal: ({
    isOpen,
    onDownload,
    downloadOptions,
    onDownloadOptionsChange,
  }: {
    isOpen: boolean
    onDownload: () => void
    downloadOptions: DownloadOptions
    onDownloadOptionsChange: (options: DownloadOptions) => void
  }) =>
    isOpen ? (
      <>
        <button
          onClick={() =>
            onDownloadOptionsChange({
              ...downloadOptions,
              folderNameField: { _id: 'email', fieldType: BasicField.Email },
            })
          }
        >
          Choose email
        </button>
        <button onClick={onDownload}>Confirm download</button>
      </>
    ) : null,
}))

const COLUMN_OPTIONS = [
  { id: 'a', label: 'A' },
  { id: 'b', label: 'B' },
]

const VIEW: FormSavedView = {
  _id: 'aaaaaaaaaaaaaaaaaaaaaaaa',
  name: 'Pending approvals',
  filter: { columnFilters: [{ columnId: 'a', text: 'pending' }] },
}

const VIEW_STATE: ResponsesViewState = {
  dateRange: [],
  columnFilters: [{ columnId: 'a', text: 'pending' }],
  hiddenColumnIds: [],
  sortColumnId: undefined,
  sortDirection: SavedViewSortDirection.Descending,
}

const renderButton = ({
  isDelightful = true,
  isOneZip = false,
  selectedViewId = 'all-responses',
  currentViewState = VIEW_STATE,
}: {
  isDelightful?: boolean
  isOneZip?: boolean
  selectedViewId?: string
  currentViewState?: ResponsesViewState
} = {}) => {
  mockIsDelightful = isDelightful
  mockIsOneZip = isOneZip
  mockContext = {
    visibleSubmissionIds: undefined,
    isFullyLoaded: false,
    columnFilters: currentViewState.columnFilters,
    sortColumnId: currentViewState.sortColumnId,
    sortDirection: currentViewState.sortDirection,
    hiddenColumnIds: currentViewState.hiddenColumnIds,
    columnOptions: COLUMN_OPTIONS,
    isShowingRecentOnly: false,
    savedViews: [VIEW],
    selectedViewId,
    currentViewState,
  }
  const growthbook = new GrowthBook()
  render(
    <GrowthBookProvider growthbook={growthbook}>
      <ChakraProvider theme={theme}>
        <MemoryRouter initialEntries={[`/admin/form/${FORM_ID}/results`]}>
          <Routes>
            <Route
              path="/admin/form/:formId/results"
              element={<DownloadButton />}
            />
          </Routes>
        </MemoryRouter>
      </ChakraProvider>
    </GrowthBookProvider>,
  )
  return { growthbook }
}

const startDownload = async (formatLabel: RegExp) => {
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: /download/i }))
  await user.click(await screen.findByRole('checkbox', { name: formatLabel }))
  await user.click(screen.getByRole('button', { name: /start download|next/i }))
  const confirm = screen.queryByRole('button', { name: 'Confirm download' })
  if (confirm) await user.click(confirm)
}

describe('DownloadButton analytics events', () => {
  beforeAll(() => i18n.changeLanguage(Language.ENGLISH))
  beforeEach(() => vi.clearAllMocks())

  it('ignores a selected naming field when the picker flag turns off before confirmation', async () => {
    const { growthbook } = renderButton({ isOneZip: true })
    const setPickerFlag = (enabled: boolean) =>
      act(() =>
        growthbook.setFeatures({
          [featureFlags.attachmentsFolderNamePicker]: { defaultValue: enabled },
        }),
      )
    setPickerFlag(true)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: /download/i }))
    await user.click(await screen.findByRole('checkbox', { name: /pdf/i }))
    await user.click(screen.getByRole('button', { name: /next/i }))
    await user.click(screen.getByRole('button', { name: 'Choose email' }))
    setPickerFlag(false)
    await user.click(screen.getByRole('button', { name: 'Confirm download' }))

    expect(mockMutate.mock.calls[0][0].folderNameFieldId).toBeUndefined()
    expect(mockLogAnalyticsEvent.mock.calls[0][1].content).not.toHaveProperty(
      'folderNameFieldType',
    )
  })

  it('logs a v1 CSV download with no saved view', async () => {
    renderButton({ isDelightful: false, selectedViewId: VIEW._id })

    await startDownload(/csv/i)

    expect(mockLogAnalyticsEvent).toHaveBeenCalledWith(FORM_ID, {
      type: AnalyticsEventType.ResultsDownload,
      content: {
        dashboardVersion: 'v1',
        downloadVersion: 'v1',
        formats: ['csv'],
        scope: 'bulk',
        responsesCount: 12,
      },
    })
    expect(mockMutate).toHaveBeenCalled()
  })

  it('logs a v2 download from an unchanged saved view', async () => {
    renderButton({ selectedViewId: VIEW._id })

    await startDownload(/pdf/i)

    expect(mockLogAnalyticsEvent).toHaveBeenCalledWith(FORM_ID, {
      type: AnalyticsEventType.ResultsDownload,
      content: {
        dashboardVersion: 'v2',
        downloadVersion: 'v1',
        formats: ['pdf'],
        scope: 'bulk',
        columnFilters: [{ columnId: 'a', type: 'text' }],
        savedViewId: VIEW._id,
        isSavedViewModified: false,
        responsesCount: 12,
      },
    })
  })

  it('marks a v2 download from an edited saved view as modified', async () => {
    renderButton({
      selectedViewId: VIEW._id,
      currentViewState: { ...VIEW_STATE, hiddenColumnIds: ['b'] },
    })

    await startDownload(/pdf/i)

    expect(mockLogAnalyticsEvent).toHaveBeenCalledWith(
      FORM_ID,
      expect.objectContaining({
        content: expect.objectContaining({
          savedViewId: VIEW._id,
          isSavedViewModified: true,
        }),
      }),
    )
  })

  it('logs a v2 download from All responses without a saved view', async () => {
    renderButton()

    await startDownload(/pdf/i)

    expect(mockLogAnalyticsEvent).toHaveBeenCalledWith(
      FORM_ID,
      expect.objectContaining({
        content: expect.not.objectContaining({
          savedViewId: expect.anything(),
        }),
      }),
    )
  })

  it('logs the date range and column filters of a v2 download', async () => {
    renderButton({
      currentViewState: {
        ...VIEW_STATE,
        dateRange: ['2026-01-01', '2026-01-31'] as DateString[],
        columnFilters: [
          { columnId: 'a', text: 'pending' },
          { columnId: 'b', values: ['Yes', 'No'] },
        ],
      },
    })

    await startDownload(/pdf/i)

    expect(mockLogAnalyticsEvent).toHaveBeenCalledWith(
      FORM_ID,
      expect.objectContaining({
        content: expect.objectContaining({
          dateRange: { startDate: '2026-01-01', endDate: '2026-01-31' },
          columnFilters: [
            { columnId: 'a', type: 'text' },
            { columnId: 'b', type: 'values' },
          ],
        }),
      }),
    )
  })
})

describe('DownloadButton finished event', () => {
  beforeAll(() => i18n.changeLanguage(Language.ENGLISH))
  beforeEach(() => vi.clearAllMocks())

  it('logs how a one-zip download ended, once', async () => {
    renderButton({ isOneZip: true })
    await startDownload(/pdf/i)

    act(() =>
      mockOnSettled({
        expectedCount: 12,
        successCount: 11,
        errorCount: 1,
        failedDownloads: [{ refNo: 'a', name: 'b.pdf', reason: 'pdf' }],
        zipBytes: 2048,
      }),
    )
    act(() => mockOnSettled())

    const finished = mockLogAnalyticsEvent.mock.calls.filter(
      ([, event]) => event.type === AnalyticsEventType.ResultsDownloadFinished,
    )
    expect(finished).toEqual([
      [
        FORM_ID,
        {
          type: AnalyticsEventType.ResultsDownloadFinished,
          content: {
            downloadVersion: 'v2',
            formats: ['pdf'],
            outcome: 'partial',
            durationMs: expect.any(Number),
            expectedCount: 12,
            successCount: 11,
            errorCount: 1,
            failedDownloadCount: 1,
            zipBytes: 2048,
          },
        },
      ],
    ])
  })
})

describe('DownloadButton failed download', () => {
  beforeAll(() => i18n.changeLanguage(Language.ENGLISH))

  it('closes the download modal and shows the error', async () => {
    renderButton()
    await startDownload(/pdf/i)
    expect(
      screen.getByRole('button', { name: 'Confirm download' }),
    ).toBeInTheDocument()

    act(() => mockOnError(new Error('Example failure')))

    expect(
      screen.queryByRole('button', { name: 'Confirm download' }),
    ).not.toBeInTheDocument()
    expect(
      await screen.findByText(/failed to start download/i),
    ).toBeInTheDocument()
  })
})

describe('DownloadButton CSAT trigger', () => {
  beforeAll(() => i18n.changeLanguage(Language.ENGLISH))
  beforeEach(() => useAdminFeedbackStore.getState().reset())

  const finishDownload = (successCount: number, errorCount = 0) =>
    act(() =>
      mockOnSuccess({
        successCount,
        expectedCount: successCount + errorCount,
        errorCount,
      }),
    )

  it.each([
    [false, 'download-v1'],
    [true, 'download-v2'],
  ])(
    'asks for CSAT after a full download (v2: %s)',
    (isDelightful, triggerSource) => {
      renderButton({ isDelightful })

      finishDownload(12)

      expect(useAdminFeedbackStore.getState()).toMatchObject({
        isEligible: true,
        triggerSource,
        formId: FORM_ID,
      })
    },
  )

  it('does not ask after a partly failed download', () => {
    renderButton()

    finishDownload(10, 2)

    expect(useAdminFeedbackStore.getState().isEligible).toBe(false)
  })

  it('does not ask when nothing was decrypted', () => {
    renderButton()

    finishDownload(0)

    expect(useAdminFeedbackStore.getState().isEligible).toBe(false)
  })
})

describe('DownloadButton All checkbox', () => {
  beforeAll(() => i18n.changeLanguage(Language.ENGLISH))

  const openMenu = async () => {
    renderButton()
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: /download/i }))
    return { user, all: await screen.findByRole('checkbox', { name: 'All' }) }
  }
  const options = () =>
    [/csv/i, /attachments/i, /pdf/i].map((name) =>
      screen.getByRole('checkbox', { name }),
    )

  it('ticks every option', async () => {
    const { user, all } = await openMenu()

    await user.click(all)

    expect(all).toBeChecked()
    options().forEach((option) => expect(option).toBeChecked())
  })

  it('clears every option when unticked', async () => {
    const { user, all } = await openMenu()
    await user.click(all)

    await user.click(all)

    expect(all).not.toBeChecked()
    options().forEach((option) => expect(option).not.toBeChecked())
  })

  it('shows partly ticked once one option is cleared', async () => {
    const { user, all } = await openMenu()
    await user.click(all)

    await user.click(screen.getByRole('checkbox', { name: /pdf/i }))

    expect(all).toBePartiallyChecked()
  })
})
