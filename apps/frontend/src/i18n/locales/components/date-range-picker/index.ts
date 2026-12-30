export interface DateRangePicker {
  inputAriaLabel: {
    startDate: string
    endDate: string
  }
  ariaLive: {
    noDateSelected: string
    selectedDate: string
    selectedDateRange: string
  }
  calendarButtonAriaLabel: {
    prefix: string
    noDateSelected: string
    withSelectedDate: string
    withInvalidStartDate: string
    withSelectedDateRange: string
  }
}

export * from './en-sg'
