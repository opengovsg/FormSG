export interface Calendar {
  ariaLive: {
    currentlyDisplayingMonth: string
    currentlyDisplayingRange: string
    noDateSelected: string
    selectedDate: string
    selectedDateRange: string
    keyboardNavigationHint: string
  }
  ariaLabel: {
    changeDisplayedMonth: string
    changeDisplayedYear: string
    backOneMonth: string
    forwardOneMonth: string
    selectToday: string
    monthGrid: string
  }
  today: string
}

export * from './en-sg'
