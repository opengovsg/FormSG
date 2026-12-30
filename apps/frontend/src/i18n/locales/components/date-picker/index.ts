export interface DatePicker {
  header: string
  ariaLive: {
    noDateSelected: string
    selectedDate: string
  }
  // Complete sentences rather than fragments concatenated at runtime, so that
  // word order stays the translator's decision.
  calendarButtonAriaLabel: {
    default: string
    withSelectedDate: string
    withInvalidDate: string
  }
}

export * from './en-sg'
