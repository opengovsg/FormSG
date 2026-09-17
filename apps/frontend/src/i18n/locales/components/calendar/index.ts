export interface Calendar {
  ariaLive: {
    currentlyDisplayingMonth: string
    currentlyDisplayingRange: string
    noDateSelected: string
    selectedDate: string
    selectedDateRange: string
  }
  ariaLabel: {
    changeDisplayedMonth: string
    changeDisplayedYear: string
    backOneMonth: string
    forwardOneMonth: string
    selectToday: string
  }
  today: string
}

export * from './en-sg'
