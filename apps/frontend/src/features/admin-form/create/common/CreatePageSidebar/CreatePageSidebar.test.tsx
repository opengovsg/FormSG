import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { FormResponseMode } from 'formsg-shared/types'

import { render } from '~/test-utils'

import { CreatePageSidebar } from './CreatePageSidebar'

const mockReportSidebarWidth = vi.fn()
const mockResponseMode = { current: FormResponseMode.Multirespondent }
const mockIsMobile = { current: false }

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useTranslation: () => ({ t: (key: string) => key }),
}))

vi.mock('~hooks/useIsMobile', () => ({
  useIsMobile: () => mockIsMobile.current,
}))

vi.mock('~features/admin-form/common/queries', () => ({
  useAdminForm: () => ({ data: { responseMode: mockResponseMode.current } }),
}))

vi.mock('~features/user/queries', () => ({
  useUser: () => ({ user: undefined, isLoading: false }),
}))

vi.mock('~features/user/mutations', () => ({
  useUserMutations: () => ({ updateLastSeenFlagMutation: { mutate: vi.fn() } }),
}))

vi.mock('../../builder-and-design/useDirtyFieldStore', () => ({
  isDirtySelector: vi.fn(),
  useDirtyFieldStore: () => false,
}))

vi.mock('../../builder-and-design/useFieldBuilderStore', () => ({
  setToInactiveSelector: vi.fn(),
  useFieldBuilderStore: () => vi.fn(),
}))

vi.mock(
  '~features/admin-form/create/common/CreatePageSidebarContext/CreatePageSidebarContext',
  () => ({
    DrawerTabs: {
      Builder: 0,
      Design: 1,
      Logic: 2,
      EndPage: 3,
      Workflow: 4,
      Integration: 5,
    },
    useCreatePageSidebar: () => ({
      activeTab: null,
      handleBuilderClick: vi.fn(),
      handleDesignClick: vi.fn(),
      handleLogicClick: vi.fn(),
      handleEndpageClick: vi.fn(),
      handleWorkflowClick: vi.fn(),
      handleIntegrationClick: vi.fn(),
      reportSidebarWidth: mockReportSidebarWidth,
    }),
  }),
)

const navTrackingOrder = () =>
  screen
    .getAllByRole('button')
    .map((el) => el.getAttribute('data-dd-action-name'))
    .filter(
      (name) =>
        name?.startsWith('create_builder.drawer_tab.') &&
        name !== 'create_builder.drawer_tab.help',
    )

describe('CreatePageSidebar', () => {
  beforeEach(() => {
    mockIsMobile.current = false
  })

  it('shows nav labels and places the workflow tab after Header for MRF forms', () => {
    mockResponseMode.current = FormResponseMode.Multirespondent

    render(<CreatePageSidebar />)

    expect(
      screen.getByText('features.adminForm.sidebar.navLabels.workflow'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('separator')).not.toBeInTheDocument()
    expect(navTrackingOrder()).toEqual([
      'create_builder.drawer_tab.add_fields',
      'create_builder.drawer_tab.edit_header',
      'create_builder.drawer_tab.add_workflow',
      'create_builder.drawer_tab.add_logic',
      'create_builder.drawer_tab.edit_thank_you_page',
      'create_builder.drawer_tab.integration',
    ])
  })

  it('offers no collapse toggle on desktop', () => {
    mockResponseMode.current = FormResponseMode.Multirespondent
    mockIsMobile.current = false

    render(<CreatePageSidebar />)

    expect(
      screen.queryByRole('button', { name: 'Collapse sidebar' }),
    ).not.toBeInTheDocument()
  })

  it('collapses the rail to a single toggle on mobile, and expands it again', async () => {
    mockResponseMode.current = FormResponseMode.Multirespondent
    mockIsMobile.current = true

    render(<CreatePageSidebar />)

    expect(navTrackingOrder()).not.toHaveLength(0)
    expect(screen.getByRole('button', { name: 'Help' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Collapse sidebar' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByTestId('sidebar-collapse-toggle'),
    ).not.toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Collapse sidebar' }),
    ).toHaveAttribute(
      'data-dd-action-name',
      'create_builder.sidebar.toggle_collapse',
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Collapse sidebar' }),
    )

    expect(navTrackingOrder()).toEqual([])
    expect(
      screen.queryByRole('button', { name: 'Help' }),
    ).not.toBeInTheDocument()
    expect(screen.getByTestId('sidebar-collapse-toggle')).toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: 'Expand sidebar' }),
    )

    expect(navTrackingOrder()).not.toHaveLength(0)
    expect(screen.getByRole('button', { name: 'Help' })).toBeInTheDocument()
    expect(
      screen.queryByTestId('sidebar-collapse-toggle'),
    ).not.toBeInTheDocument()
  })

  it('omits the workflow tab for non-MRF forms', () => {
    mockResponseMode.current = FormResponseMode.Encrypt

    render(<CreatePageSidebar />)

    expect(navTrackingOrder()).not.toContain(
      'create_builder.drawer_tab.add_workflow',
    )
    expect(screen.queryByRole('separator')).not.toBeInTheDocument()
  })
})
