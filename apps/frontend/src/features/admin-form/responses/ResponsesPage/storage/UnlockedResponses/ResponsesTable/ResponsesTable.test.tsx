import { ChakraProvider } from '@chakra-ui/react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import {
  SavedViewColumnFilter,
  SubmissionMetadata,
  WorkflowStatus,
} from 'formsg-shared/types'

import { theme } from '~theme/index'

import { ResponsesTable } from './ResponsesTable'

const storageForm = {
  form_fields: [],
  responseMode: 'encrypt',
  payments_field: { enabled: false },
}
let form: object = storageForm
const storageMetadata = Array.from({ length: 125 }, (_, index) => ({
  refNo: `matching-${index}`,
  number: index + 1,
  submissionTime: '1 Jan 2026',
})) as SubmissionMetadata[]
let metadata = storageMetadata
const reportMatchingCount = vi.fn()
let scope: object = {}
let columnFilters: SavedViewColumnFilter[] = []
const callbacks = {
  setColumnOptions: vi.fn(),
  setRenderedRowCount: vi.fn(),
  setVisibleSubmissionIds: vi.fn(),
  onRowClick: vi.fn(),
}
const hiddenColumnIds: string[] = []
const decrypted = new Map()
const navigate = vi.fn()
vi.mock('react-router', () => ({ useNavigate: () => navigate }))
vi.mock('@growthbook/growthbook-react', () => ({ useFeatureIsOn: () => true }))
vi.mock('~features/admin-form/common/queries', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useAdminForm: () => ({ data: form }),
}))
vi.mock('~features/admin-form/responses/hooks', () => ({
  useIsDelightfulDashboard: () => true,
}))
vi.mock('~features/admin-form/responses/queries', () => ({}))
vi.mock('../hooks/useColumnVirtualizer', () => ({
  useColumnVirtualizer: () => ({
    tableRef: { current: null },
    columnWindow: {
      startIndex: 0,
      endIndex: 0,
      paddingLeft: 0,
      paddingRight: 0,
    },
  }),
}))
vi.mock('../UnlockedResponsesProvider', () => ({
  useUnlockedResponses: () => ({
    ...callbacks,
    metadata,
    filteredMetadata: metadata,
    isInfiniteScroll: true,
    hiddenColumnIds,
    columnFilters,
    reportMatchingCount,
    responseCountScope: scope,
    renderLimit: 100,
    isTableLoading: false,
    sortDirection: 'desc',
    responsesBySubmissionId: decrypted,
    isDecrypting: false,
    registerRowValueGetter: vi.fn(),
  }),
}))

const table = () => (
  <ChakraProvider theme={theme}>
    <ResponsesTable />
  </ChakraProvider>
)

describe('matching row count reporting', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    scope = {}
    columnFilters = [{ columnId: 'refNo', text: 'matching' }]
  })

  it('counts every match before the rendered row limit', () => {
    render(table())
    expect(screen.getAllByTestId(/^response-row-/)).toHaveLength(100)
    expect(reportMatchingCount).toHaveBeenLastCalledWith({ scope, count: 125 })
  })

  it('never labels rows filtered with old inputs as the new scope', () => {
    const { rerender } = render(table())
    reportMatchingCount.mockClear()
    scope = {}
    columnFilters = [{ columnId: 'refNo', text: 'no-match' }]
    rerender(table())
    expect(screen.queryAllByTestId(/^response-row-/)).toHaveLength(0)
    expect(reportMatchingCount).toHaveBeenCalledTimes(1)
    expect(reportMatchingCount).toHaveBeenLastCalledWith({ scope, count: 0 })
  })
})

describe('workflow columns', () => {
  beforeEach(() => {
    columnFilters = []
  })
  afterEach(() => {
    form = storageForm
    metadata = storageMetadata
  })

  it('shows workflow columns when a submission went through a workflow, even after every step was deleted', () => {
    form = { ...storageForm, responseMode: 'multirespondent', workflow: [] }
    metadata = [
      {
        refNo: 'with-workflow',
        number: 1,
        submissionTime: '1 Jan 2026',
        mrf: {
          workflowStatus: WorkflowStatus.PENDING,
          workflowCurrentStepNumber: 1,
          workflowNumTotalSteps: 2,
        },
      },
    ] as SubmissionMetadata[]
    render(table())
    expect(screen.getByText('Workflow status')).toBeInTheDocument()
  })
})

describe('row actions menu', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    columnFilters = []
    metadata = storageMetadata
  })

  it('opens the response from View, not from the menu button', async () => {
    render(table())
    await userEvent.click(
      screen.getByRole('button', { name: 'More options for response 1' }),
    )
    expect(navigate).not.toHaveBeenCalled()

    await userEvent.click(await screen.findByRole('menuitem', { name: 'View' }))
    expect(navigate).toHaveBeenCalledWith('matching-0', {
      state: { responseNumber: 1 },
    })
  })

  it('is not offered as a column to filter, sort or hide', () => {
    render(table())
    expect(callbacks.setColumnOptions).toHaveBeenLastCalledWith([
      { id: 'refNo', label: 'Response ID' },
      { id: 'submissionTime', label: 'Timestamp' },
    ])
  })

  it("doesn't pass one response's menu state to another in the same row", async () => {
    const { rerender } = render(table())
    await userEvent.click(
      screen.getByRole('button', { name: 'More options for response 1' }),
    )
    // A new response arrives, so every response moves down a row.
    metadata = [
      { refNo: 'new', number: 126, submissionTime: '1 Jan 2026' },
      ...storageMetadata,
    ] as SubmissionMetadata[]
    rerender(table())

    expect(
      screen.getByRole('button', { name: 'More options for response 126' }),
    ).toHaveAttribute('aria-expanded', 'false')
  })
})

describe('responses that did not reach Tables', () => {
  beforeEach(() => {
    columnFilters = []
  })
  afterEach(() => {
    metadata = storageMetadata
  })

  it('marks them, and only them', () => {
    metadata = storageMetadata
      .slice(0, 3)
      .map((row, index) =>
        index === 1 ? { ...row, isNotSentToTables: true as const } : row,
      )
    render(table())

    expect(
      screen.getByRole('columnheader', { name: 'Tables' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('Not sent to Tables')).toHaveLength(1)
    expect(
      within(screen.getByTestId('response-row-matching-1')).getByText(
        'Not sent to Tables',
      ),
    ).toBeInTheDocument()
  })

  it('shows nothing about Tables when there are none', () => {
    render(table())

    expect(screen.queryByText(/Tables/)).toBeNull()
  })
})
