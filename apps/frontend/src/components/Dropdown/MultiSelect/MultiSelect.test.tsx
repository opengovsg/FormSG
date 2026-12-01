import { render, screen } from '@testing-library/react'

import { ITEM_CHECKBOX_TEST_ID } from '../components/MultiDropdownItem/ItemCheckboxIcon'
import { ComboboxItem } from '../types'

import { MultiSelect } from './MultiSelect'

// The virtual list measures a viewport jsdom never gives it, so render rows eagerly.
vi.mock('react-virtuoso', () => ({
  Virtuoso: ({
    data = [],
    itemContent,
  }: {
    data?: unknown[]
    itemContent: (index: number, item: unknown) => React.ReactNode
  }) => <>{data.map((item, index) => itemContent(index, item))}</>,
}))

const renderOpen = (items: ComboboxItem[]) =>
  render(
    <MultiSelect
      name="test-multiselect"
      items={items}
      values={[]}
      onChange={() => undefined}
      onBlur={() => undefined}
      defaultIsOpen
    />,
  )

describe('MultiSelect item checkboxes', () => {
  it('renders one for every ordinary item, whatever shape it takes', () => {
    renderOpen([
      'Alpha',
      { value: 'b', label: 'Bravo', disabled: true },
      { value: 'c', label: 'Charlie', description: 'Third' },
    ])

    expect(screen.getAllByTestId(ITEM_CHECKBOX_TEST_ID)).toHaveLength(3)
  })

  it('shows field tags alongside the option name and keeps its separate status', () => {
    renderOpen([
      {
        value: 'name',
        label: 'Name Singpass Myinfo',
        displayLabel: 'Name',
        badges: ['Singpass', 'Myinfo'],
        descriptionTag: 'Assigned to step 1',
      },
    ])
    expect(screen.getByText('Name')).toBeVisible()
    expect(screen.getByText('Singpass')).toBeVisible()
    expect(screen.getByText('Myinfo')).toBeVisible()
    expect(screen.getByText('Assigned to step 1')).toBeVisible()
  })

  it('omits it for an isAction item, leaving the others untouched', () => {
    renderOpen([
      { value: 'a', label: 'Alpha' },
      { value: 'add', label: 'Add fields', isAction: true },
    ])

    expect(screen.getByText('Alpha')).toBeInTheDocument()
    expect(screen.getByText('Add fields')).toBeInTheDocument()
    expect(screen.getAllByTestId(ITEM_CHECKBOX_TEST_ID)).toHaveLength(1)
  })
})
