import { ChakraProvider } from '@chakra-ui/react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { isSameDay, startOfDay } from 'date-fns'

import { theme } from '~theme/index'

import { Calendar } from '.'

const renderCalendar = (props: Parameters<typeof Calendar>[0]) =>
  render(
    <ChakraProvider theme={theme}>
      <Calendar {...props} />
    </ChakraProvider>,
  )

describe('Calendar', () => {
  it('selects today when Today is clicked', async () => {
    const onChange = vi.fn()
    renderCalendar({ onChange })

    await userEvent.click(
      screen.getByRole('button', { name: "Select today's date" }),
    )

    expect(onChange).toHaveBeenCalledWith(startOfDay(new Date()))
  })

  it('does not select today when today is unavailable', async () => {
    const onChange = vi.fn()
    renderCalendar({
      onChange,
      isDateUnavailable: (d) => isSameDay(d, new Date()),
    })

    await userEvent.click(
      screen.getByRole('button', { name: "Select today's date" }),
    )

    expect(onChange).not.toHaveBeenCalled()
  })

  it.each([
    { month: 'February 2026', value: new Date(2026, 1, 15), weeks: 4 },
    { month: 'December 2026', value: new Date(2026, 11, 15), weeks: 5 },
    { month: 'August 2026', value: new Date(2026, 7, 15), weeks: 6 },
  ])(
    'keeps $month six weeks tall with empty rows',
    ({ month, value, weeks }) => {
      renderCalendar({ value })
      const grid = screen.getByRole('table', { name: month })

      // Day names plus six week rows, whatever the month
      expect(within(grid).getAllByRole('row', { hidden: true })).toHaveLength(7)
      // Screen readers skip the empty rows, which hold no dates
      expect(within(grid).getAllByRole('row')).toHaveLength(weeks + 1)
      expect(
        within(grid).getAllByRole('button', { hidden: true }),
      ).toHaveLength(weeks * 7)
    },
  )
})
