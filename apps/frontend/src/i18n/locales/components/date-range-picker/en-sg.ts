import { DateRangePicker } from '.'

export const enSG: DateRangePicker = {
  inputAriaLabel: {
    startDate: 'Start date of range',
    endDate: 'End date of range',
  },
  ariaLive: {
    noDateSelected: 'No date selected',
    selectedDate: 'Selected date: {date}',
    selectedDateRange: 'Selected date range: {startDate} to {endDate}',
  },
  calendarButtonAriaLabel: {
    noDateSelected: 'Select from date picker. No date range selected.',
    withSelectedDate: 'Select from date picker. Selected date is {date}.',
    withInvalidStartDate:
      'Select from date picker. Selected start date is invalid.',
    withSelectedDateRange:
      'Select from date picker. Selected date range is {startDate} to {endDate}.',
  },
}
