import { act, renderHook } from '@testing-library/react'

import {
  AnalyticsEventType,
  DateString,
  FormSavedView,
  SavedViewSortDirection,
} from 'formsg-shared/types'

import { logAnalyticsEvent } from '~features/analytics/AnalyticsEventService'

import {
  ALL_RESPONSES_VIEW_ID,
  UnlockedResponsesProvider,
  useUnlockedResponses,
} from './UnlockedResponsesProvider'

const VIEW: FormSavedView = {
  _id: 'view-1',
  name: 'Pending',
  filter: {
    startDate: '2026-10-01' as DateString,
    endDate: '2026-10-07' as DateString,
    columnFilters: [{ columnId: 'a', text: 'pending' }],
  },
  sort: { columnId: 'a', direction: SavedViewSortDirection.Ascending },
  columnIds: ['a'],
}

const mockSetDateRange = vi.fn()
const fixtures = vi.hoisted(() => ({
  all: {
    data: { count: 25000, metadata: [] as { refNo: string }[] },
    isLoading: false,
    isFetching: false,
    isError: false,
    dataUpdatedAt: 1,
  },
  decrypt: {
    data: new Map(),
    isFetching: false,
    isError: false,
    dataUpdatedAt: 1,
  },
  search: {
    data: { count: 1, metadata: [] },
    isFetching: false,
    isError: false,
    dataUpdatedAt: 1,
  },
  submissionId: undefined as string | undefined,
  dateRange: [] as string[],
  dateRangeResponsesCount: undefined as number | undefined,
  sortLimit: 1000,
  newDecrypt: { isError: false },
  pageSize: 50,
  scan: undefined as
    | {
        metadata: { refNo: string }[]
        responses: Map<string, unknown>
        matchCount: number
        scanned: number
        total?: number
        isDone: boolean
        isRunning: boolean
        isError: boolean
      }
    | undefined,
  chunks: {
    data: undefined as
      | {
          pages: {
            count: number
            metadata: { refNo: string }[]
            responses: Map<string, unknown>
            nextCursor?: string
          }[]
        }
      | undefined,
    isLoading: false,
    isFetching: false,
    isFetchingNextPage: false,
    isError: false,
    hasNextPage: false,
    fetchNextPage: vi.fn(),
    dataUpdatedAt: 1,
  },
}))

vi.mock('~features/admin-form/common/queries', () => ({
  useAdminForm: () => ({ data: { _id: 'form-1', savedViews: [VIEW] } }),
}))
vi.mock('~features/admin-form/responses/hooks', () => ({
  useIsDelightfulDashboard: () => true,
  useResultsPageSize: () => fixtures.pageSize,
  useResultsSortLimit: () => fixtures.sortLimit,
}))
vi.mock('~features/admin-form/responses/queries', () => ({
  useFormResponses: () => fixtures.search,
  useAllFormResponses: () => fixtures.all,
  useDecryptedResponsesBySubmissionId: () => fixtures.decrypt,
  useChunkedFormResponses: () => fixtures.chunks,
  useSearchedResponse: () => ({
    data: undefined,
    isFetching: false,
    isError: false,
  }),
}))
vi.mock('~features/analytics/AnalyticsEventService', () => ({
  logAnalyticsEvent: vi.fn(),
}))
vi.mock('../StorageResponsesContext', () => ({
  useStorageResponsesContext: () => ({
    dateRange: fixtures.dateRange,
    dateRangeResponsesCount: fixtures.dateRangeResponsesCount,
    setDateRange: mockSetDateRange,
  }),
}))
vi.mock('./hooks/useFilterScan', () => ({
  SCAN_KEEP_LIMIT: 10000,
  useFilterScan: ({ enabled }: { enabled: boolean }) => ({
    scan: enabled ? fixtures.scan : undefined,
    scanKey: 'scan',
  }),
}))
vi.mock('./hooks/useDecryptNewResponses', () => ({
  useDecryptNewResponses: () => fixtures.newDecrypt,
}))
vi.mock('./hooks/usePageSearchParams', () => ({
  usePageSearchParams: () => ({
    page: [undefined, vi.fn()],
    submissionId: [fixtures.submissionId, vi.fn()],
  }),
}))

const setupProvider = () => {
  const { result } = renderHook(() => useUnlockedResponses(), {
    wrapper: UnlockedResponsesProvider,
  })
  act(() =>
    result.current.setColumnOptions([
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
    ]),
  )
  return result
}

describe('UnlockedResponsesProvider', () => {
  beforeEach(() => vi.clearAllMocks())

  it('clears every filter, sort and hidden column on All responses', () => {
    const result = setupProvider()
    act(() => result.current.applyView(VIEW._id))
    act(() => result.current.setColumnFilter('b', 'extra'))

    act(() => result.current.applyView(ALL_RESPONSES_VIEW_ID))

    expect(result.current.selectedViewId).toBe(ALL_RESPONSES_VIEW_ID)
    expect(result.current.columnFilters).toEqual([])
    expect(result.current.hiddenColumnIds).toEqual([])
    expect(result.current.sortColumnId).toBeUndefined()
    expect(mockSetDateRange).toHaveBeenLastCalledWith([])
  })

  it('clears filters set on All responses when All responses is clicked again', () => {
    const result = setupProvider()
    act(() => result.current.setColumnFilter('a', 'approved'))

    act(() => result.current.applyView(ALL_RESPONSES_VIEW_ID))

    expect(result.current.columnFilters).toEqual([])
    expect(mockSetDateRange).toHaveBeenLastCalledWith([])
  })

  describe('past the sort limit', () => {
    afterEach(() => {
      fixtures.dateRangeResponsesCount = undefined
    })

    it('takes the limit from delightful-dashboard-sort', () => {
      fixtures.sortLimit = 5000
      fixtures.dateRangeResponsesCount = 4000
      const result = setupProvider()

      expect(result.current.isSortDisabled).toBe(false)
      expect(result.current.sortLimit).toBe(5000)
      fixtures.sortLimit = 1000
    })

    it('keeps sort and the full load when delightful-dashboard-pagination is 0', () => {
      fixtures.pageSize = 0
      fixtures.dateRangeResponsesCount = 50000
      const result = setupProvider()

      act(() => result.current.setSort('a', SavedViewSortDirection.Ascending))

      expect(result.current.isSortDisabled).toBe(false)
      expect(result.current.isChunked).toBe(false)
      expect(result.current.isShowingRecentOnly).toBe(true)
      expect(result.current.sortColumnId).toBe('a')
      expect(result.current.renderLimit).toBe(50)
      fixtures.pageSize = 50
    })

    it('never disables sort when delightful-dashboard-sort is 0', () => {
      fixtures.sortLimit = 0
      fixtures.dateRangeResponsesCount = 50000
      const result = setupProvider()

      act(() => result.current.setSort('a', SavedViewSortDirection.Ascending))

      expect(result.current.isSortDisabled).toBe(false)
      expect(result.current.isChunked).toBe(false)
      expect(result.current.sortColumnId).toBe('a')
      fixtures.sortLimit = 1000
    })

    it('allows sort at exactly 1,000 responses in the date range', () => {
      fixtures.dateRangeResponsesCount = 1000
      const result = setupProvider()

      act(() => result.current.setSort('a', SavedViewSortDirection.Ascending))

      expect(result.current.isSortDisabled).toBe(false)
      expect(result.current.sortColumnId).toBe('a')
    })

    it('holds a saved view sort without applying it above 1,000 responses', () => {
      fixtures.dateRangeResponsesCount = 1001
      const result = setupProvider()

      act(() => result.current.applyView(VIEW._id))

      expect(result.current.isSortDisabled).toBe(true)
      expect(result.current.sortColumnId).toBeUndefined()
      expect(result.current.sortDirection).toBe(
        SavedViewSortDirection.Descending,
      )
      expect(result.current.currentViewState.sortColumnId).toBe('a')
    })

    it('applies the held sort again once the date range is back under the limit', () => {
      fixtures.dateRangeResponsesCount = 1001
      const { result, rerender } = renderHook(() => useUnlockedResponses(), {
        wrapper: UnlockedResponsesProvider,
      })
      act(() =>
        result.current.setColumnOptions([
          { id: 'a', label: 'A' },
          { id: 'b', label: 'B' },
        ]),
      )
      act(() => result.current.applyView(VIEW._id))

      fixtures.dateRangeResponsesCount = 400
      rerender()

      expect(result.current.isSortDisabled).toBe(false)
      expect(result.current.sortColumnId).toBe('a')
      expect(result.current.sortDirection).toBe(
        SavedViewSortDirection.Ascending,
      )
    })
  })

  it('selects a view without changing the table', () => {
    const result = setupProvider()
    act(() => result.current.setColumnFilter('a', 'approved'))

    act(() => result.current.selectView(VIEW._id))

    expect(result.current.selectedViewId).toBe(VIEW._id)
    expect(result.current.columnFilters).toEqual([
      { columnId: 'a', text: 'approved' },
    ])
  })

  describe('analytics', () => {
    const loggedEvents = () =>
      vi.mocked(logAnalyticsEvent).mock.calls.map(([, event]) => event)

    it('logs a column filter when it is set, not when it is cleared', () => {
      const result = setupProvider()

      act(() => result.current.setColumnFilter('a', 'approved'))
      act(() => result.current.setColumnFilter('a', ' '))
      act(() => result.current.setColumnFilter('b', []))

      expect(loggedEvents()).toEqual([
        {
          type: AnalyticsEventType.ResultsFilterApplied,
          content: { filter: 'column', columnId: 'a' },
        },
      ])
    })

    it('logs a sort, naming the response number column for the default sort', () => {
      const result = setupProvider()

      act(() => result.current.setSort('a', SavedViewSortDirection.Ascending))
      act(() =>
        result.current.setSort(undefined, SavedViewSortDirection.Descending),
      )

      expect(loggedEvents()).toEqual([
        {
          type: AnalyticsEventType.ResultsSortApplied,
          content: { direction: 'asc', columnId: 'a' },
        },
        {
          type: AnalyticsEventType.ResultsSortApplied,
          content: { direction: 'desc', columnId: 'number' },
        },
      ])
    })

    it('logs whether a toggled column is now visible', () => {
      const result = setupProvider()

      act(() => result.current.toggleColumnVisibility('a'))
      act(() => result.current.toggleColumnVisibility('a'))

      expect(loggedEvents()).toEqual([
        {
          type: AnalyticsEventType.ResultsColumnToggled,
          content: { visible: false, columnId: 'a' },
        },
        {
          type: AnalyticsEventType.ResultsColumnToggled,
          content: { visible: true, columnId: 'a' },
        },
      ])
    })

    it('logs the filters, sort and hidden columns of an applied view', () => {
      const result = setupProvider()

      act(() => result.current.applyView(VIEW._id))

      expect(loggedEvents()).toEqual([
        {
          type: AnalyticsEventType.ResultsSavedViewApplied,
          content: { savedViewId: VIEW._id },
        },
        {
          type: AnalyticsEventType.ResultsFilterApplied,
          content: { filter: 'date_range' },
        },
        {
          type: AnalyticsEventType.ResultsFilterApplied,
          content: { filter: 'column', columnId: 'a' },
        },
        {
          type: AnalyticsEventType.ResultsSortApplied,
          content: { direction: 'asc', columnId: 'a' },
        },
        {
          type: AnalyticsEventType.ResultsColumnToggled,
          content: { visible: false, columnId: 'b' },
        },
      ])
    })

    it('logs nothing beyond the reset when All responses is applied', () => {
      const result = setupProvider()

      act(() => result.current.applyView(ALL_RESPONSES_VIEW_ID))

      expect(logAnalyticsEvent).not.toHaveBeenCalled()
    })
  })
})

describe('chunked loading above the sort limit', () => {
  const rows = (from: number, to: number) =>
    Array.from({ length: to - from }, (_, i) => ({ refNo: `r${from + i}` }))
  const chunk = (from: number, to: number, nextCursor?: string) => ({
    count: 5000,
    metadata: rows(from, to),
    responses: new Map(rows(from, to).map(({ refNo }) => [refNo, []])),
    nextCursor,
  })

  beforeEach(() => {
    vi.clearAllMocks()
    fixtures.dateRangeResponsesCount = 5000
    fixtures.chunks.data = { pages: [chunk(0, 51, 'cursor-1')] }
    fixtures.chunks.hasNextPage = true
    fixtures.chunks.isFetchingNextPage = false
  })
  afterEach(() => {
    fixtures.dateRangeResponsesCount = undefined
    fixtures.chunks.data = undefined
    fixtures.chunks.hasNextPage = false
  })

  it('stays on the full load at or below 1,000 responses', () => {
    fixtures.dateRangeResponsesCount = 1000
    const result = setupProvider()

    expect(result.current.isChunked).toBe(false)
    expect(result.current.isShowingRecentOnly).toBe(true)
  })

  it('lists loaded chunks once each, with the full count and no recent-only cap', () => {
    fixtures.chunks.data = {
      pages: [chunk(0, 51, 'cursor-1'), chunk(50, 101, 'cursor-2')],
    }
    const result = setupProvider()

    expect(result.current.isChunked).toBe(true)
    expect(result.current.metadata).toHaveLength(101)
    expect(result.current.count).toBe(5000)
    expect(result.current.isShowingRecentOnly).toBe(false)
    expect(result.current.isFullyLoaded).toBe(false)
    expect(result.current.responseCountState).toEqual({
      status: 'ready',
      count: 5000,
    })
  })

  it('fetches the next chunk while the rendered rows reach the last loaded chunk', () => {
    setupProvider()

    expect(fixtures.chunks.fetchNextPage).toHaveBeenCalledTimes(1)
  })

  it('does not fetch again while a chunk is loading, and shows Show more as loading', () => {
    fixtures.chunks.isFetchingNextPage = true
    fixtures.chunks.data = { pages: [chunk(0, 50)] }
    const result = setupProvider()

    expect(fixtures.chunks.fetchNextPage).not.toHaveBeenCalled()
    expect(result.current.hasMoreRows).toBe(true)
    expect(result.current.isLoadingMoreRows).toBe(true)
  })

  it('pages by the configured size', () => {
    fixtures.pageSize = 20
    fixtures.chunks.data = { pages: [chunk(0, 21, 'cursor-1')] }
    const result = setupProvider()

    expect(result.current.renderLimit).toBe(20)
    act(() => result.current.showMoreRows())
    expect(result.current.renderLimit).toBe(40)
    fixtures.pageSize = 50
  })

  describe('with a column filter', () => {
    const scanState = (overrides = {}) => ({
      metadata: rows(0, 3),
      responses: new Map(rows(0, 3).map(({ refNo }) => [refNo, []])),
      matchCount: 3,
      scanned: 2000,
      total: 5000,
      isDone: false,
      isRunning: true,
      isError: false,
      ...overrides,
    })
    afterEach(() => {
      fixtures.scan = undefined
    })

    it('shows the matches found so far while the scan runs', () => {
      fixtures.scan = scanState()
      const result = setupProvider()
      act(() => result.current.setColumnFilter('a', 'x'))

      expect(result.current.isScanning).toBe(true)
      expect(result.current.metadata).toHaveLength(3)
      expect(result.current.responseCountState).toEqual({
        status: 'scanning',
        count: 3,
      })
      expect(result.current.hasMoreRows).toBe(true)
      expect(result.current.isFullyLoaded).toBe(false)
      expect(fixtures.chunks.fetchNextPage).toHaveBeenCalledTimes(1)
    })

    it('caps the unfinished count at the rows the table shows', () => {
      fixtures.scan = scanState({ isRunning: false, matchCount: 57 })
      const result = setupProvider()
      act(() => result.current.setColumnFilter('a', 'x'))

      expect(result.current.responseCountState).toEqual({
        status: 'scanning',
        count: 50,
      })
    })

    it('offers more rows after pausing at the target, without loading', () => {
      fixtures.scan = scanState({ isRunning: false })
      const result = setupProvider()
      act(() => result.current.setColumnFilter('a', 'x'))

      expect(result.current.hasMoreRows).toBe(true)
      expect(result.current.isLoadingMoreRows).toBe(false)
      expect(result.current.responseCountState).toEqual({
        status: 'scanning',
        count: 3,
      })
    })

    it('reports the exact count and hands every match to the export once done', () => {
      fixtures.scan = scanState({ isDone: true, isRunning: false })
      const result = setupProvider()
      act(() => result.current.setColumnFilter('a', 'x'))

      expect(result.current.responseCountState).toEqual({
        status: 'ready',
        count: 3,
      })
      expect(result.current.hasMoreRows).toBe(false)
      expect(result.current.isFullyLoaded).toBe(true)
    })

    it('does not treat a capped scan as fully loaded', () => {
      fixtures.scan = scanState({
        isDone: true,
        isRunning: false,
        matchCount: 20000,
      })
      const result = setupProvider()
      act(() => result.current.setColumnFilter('a', 'x'))

      expect(result.current.isFullyLoaded).toBe(false)
    })
  })

  it('has no more rows once the last chunk is loaded and rendered', () => {
    fixtures.chunks.hasNextPage = false
    fixtures.chunks.data = { pages: [chunk(0, 30)] }
    const result = setupProvider()

    expect(result.current.hasMoreRows).toBe(false)
    expect(result.current.isFullyLoaded).toBe(true)
  })
})

describe('response count readiness', () => {
  beforeEach(() => {
    fixtures.all.isLoading = false
    fixtures.all.isFetching = false
    fixtures.all.isError = false
    fixtures.decrypt.isFetching = false
    fixtures.decrypt.isError = false
    fixtures.newDecrypt.isError = false
    fixtures.search.isFetching = false
    fixtures.submissionId = undefined
    fixtures.dateRange = []
  })

  it('waits for newly fetched rows to decrypt before reporting a count', () => {
    fixtures.all.data.metadata = [{ refNo: 'new-response' }]
    const { result, rerender } = renderHook(() => useUnlockedResponses(), {
      wrapper: UnlockedResponsesProvider,
    })
    expect(result.current.responseCountState).toEqual({ status: 'loading' })
    fixtures.decrypt.data = new Map([['new-response', []]])
    rerender()
    expect(result.current.responseCountState).toEqual({
      status: 'ready',
      count: 25000,
    })
    fixtures.all.data.metadata = []
  })

  it('invalidates filtered counts on date/search/source changes and waits during cached refresh', () => {
    const { result, rerender } = renderHook(() => useUnlockedResponses(), {
      wrapper: UnlockedResponsesProvider,
    })
    act(() => result.current.setColumnOptions([{ id: 'a', label: 'A' }]))
    act(() => result.current.setColumnFilter('a', 'pending'))
    const report = () =>
      act(() =>
        result.current.reportMatchingCount({
          scope: result.current.responseCountScope,
          count: 5,
        }),
      )
    report()
    expect(result.current.responseCountState).toEqual({
      status: 'ready',
      count: 5,
    })
    for (const change of [
      () => {
        fixtures.dateRange = ['2026-10-01', '2026-10-07']
      },
      () => {
        fixtures.submissionId = 'search'
      },
      () => {
        fixtures.all.dataUpdatedAt += 1
      },
      () => {
        fixtures.decrypt.data = new Map()
      },
    ]) {
      const oldScope = result.current.responseCountScope
      change()
      rerender()
      act(() =>
        result.current.reportMatchingCount({ scope: oldScope, count: 99 }),
      )
      expect(result.current.responseCountState).toEqual({ status: 'loading' })
      report()
    }
    fixtures.search.isFetching = true
    rerender()
    expect(result.current.responseCountState).toEqual({ status: 'loading' })
    fixtures.search.isFetching = false
    rerender()
    expect(result.current.responseCountState).toEqual({ status: 'loading' })
    report()
    expect(result.current.responseCountState).toEqual({
      status: 'ready',
      count: 5,
    })
  })

  it.each([
    [10000, false],
    [10001, true],
  ])('retains the recent-only threshold at %i responses', (count, expected) => {
    const previous = fixtures.all.data.count
    fixtures.all.data.count = count as number
    expect(setupProvider().current.isShowingRecentOnly).toBe(expected)
    fixtures.all.data.count = previous
  })

  it('shows pending during a retry with retained failed data, then ready on success', () => {
    fixtures.all.isError = true
    fixtures.all.isFetching = true
    const { result, rerender } = renderHook(() => useUnlockedResponses(), {
      wrapper: UnlockedResponsesProvider,
    })
    expect(result.current.responseCountState).toEqual({ status: 'loading' })
    fixtures.all.isFetching = false
    fixtures.all.isError = false
    rerender()
    expect(result.current.responseCountState).toEqual({
      status: 'ready',
      count: 25000,
    })
  })

  it('preserves the server total above the loaded response limit', () => {
    const result = setupProvider()
    expect(result.current.responseCountState).toEqual({
      status: 'ready',
      count: 25000,
    })
    expect(result.current.isShowingRecentOnly).toBe(true)
  })

  it.each(['metadata', 'decryption', 'initial'] as const)(
    'waits for %s loading even with cached data',
    (source) => {
      if (source === 'metadata') fixtures.all.isFetching = true
      if (source === 'decryption') fixtures.decrypt.isFetching = true
      if (source === 'initial') fixtures.all.isLoading = true
      expect(setupProvider().current.responseCountState).toEqual({
        status: 'loading',
      })
    },
  )

  it.each(['metadata', 'decryption', 'new decryption', 'search'] as const)(
    'shows unavailable for %s failure instead of retained data or zero',
    (source) => {
      if (source === 'metadata') fixtures.all.isError = true
      if (source === 'decryption') fixtures.decrypt.isError = true
      if (source === 'new decryption') fixtures.newDecrypt.isError = true
      if (source === 'search') {
        fixtures.submissionId = 'id'
        fixtures.search.isError = true
      }
      expect(setupProvider().current.responseCountState).toEqual({
        status: 'error',
      })
      fixtures.search.isError = false
    },
  )

  it('uses the successful search count', () => {
    fixtures.submissionId = 'id'
    expect(setupProvider().current.responseCountState).toEqual({
      status: 'ready',
      count: 1,
    })
  })

  it('waits for a filtered table report, accepts zero, and rejects the old scope after a filter changes', () => {
    const result = setupProvider()
    act(() => result.current.setColumnFilter('a', 'pending'))
    const oldScope = result.current.responseCountScope
    expect(result.current.responseCountState).toEqual({ status: 'loading' })
    act(() => result.current.reportMatchingCount({ scope: oldScope, count: 0 }))
    expect(result.current.responseCountState).toEqual({
      status: 'ready',
      count: 0,
    })
    act(() => result.current.setColumnFilter('a', 'approved'))
    act(() =>
      result.current.reportMatchingCount({ scope: oldScope, count: 12 }),
    )
    expect(result.current.responseCountState).toEqual({ status: 'loading' })
    act(() =>
      result.current.reportMatchingCount({
        scope: result.current.responseCountScope,
        count: 125,
      }),
    )
    act(() => result.current.showMoreRows())
    expect(result.current.responseCountState).toEqual({
      status: 'ready',
      count: 125,
    })
  })

  it('does not reuse a filtered count after applying another saved view', () => {
    const result = setupProvider()
    act(() => result.current.setColumnFilter('a', 'approved'))
    act(() =>
      result.current.reportMatchingCount({
        scope: result.current.responseCountScope,
        count: 5,
      }),
    )
    act(() => result.current.applyView(VIEW._id))
    expect(result.current.responseCountState).toEqual({ status: 'loading' })
  })
})
