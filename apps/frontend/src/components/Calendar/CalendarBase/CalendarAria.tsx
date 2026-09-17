import { memo, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { VisuallyHidden } from '@chakra-ui/react'

import { useCalendar } from './CalendarContext'
import { MONTH_NAMES } from './utils'

export const CalendarAria = memo(() => {
  const { t } = useTranslation()
  const { monthsToDisplay, currMonth, currYear, selectedDates } = useCalendar()

  const displayedMonthsAriaLiveText = useMemo(() => {
    const endMonthNum = (currMonth + monthsToDisplay - 1) % 12
    const startMonth = MONTH_NAMES[currMonth].fullName
    const endMonth = MONTH_NAMES[endMonthNum].fullName
    if (startMonth === endMonth) {
      return t('components.calendar.ariaLive.currentlyDisplayingMonth', {
        month: startMonth,
        // as a string, so the year is not formatted with a thousands separator
        year: String(currYear),
      })
    }
    // A lower end month means the range has rolled over into the next year.
    const endYear = endMonthNum < currMonth ? currYear + 1 : currYear
    return t('components.calendar.ariaLive.currentlyDisplayingRange', {
      startMonth,
      startYear: String(currYear),
      endMonth,
      endYear: String(endYear),
    })
  }, [currMonth, currYear, monthsToDisplay, t])

  const selectedDatesAriaLiveText = useMemo(() => {
    if (!selectedDates) {
      return t('components.calendar.ariaLive.noDateSelected')
    }
    if (selectedDates instanceof Date) {
      return t('components.calendar.ariaLive.selectedDate', {
        date: selectedDates.toLocaleDateString(),
      })
    }

    // Date range values handling
    const [startDate, endDate] = selectedDates
    if (!startDate && !endDate) {
      return t('components.calendar.ariaLive.noDateSelected')
    }
    if (startDate && !endDate) {
      return t('components.calendar.ariaLive.selectedDate', {
        date: startDate.toLocaleDateString(),
      })
    }

    return t('components.calendar.ariaLive.selectedDateRange', {
      startDate: startDate?.toLocaleDateString(),
      endDate: endDate?.toLocaleDateString(),
    })
  }, [selectedDates, t])

  return (
    <>
      <VisuallyHidden aria-live="polite" aria-atomic>
        {displayedMonthsAriaLiveText}
      </VisuallyHidden>
      <VisuallyHidden aria-live="polite" aria-atomic>
        {selectedDatesAriaLiveText}
      </VisuallyHidden>
    </>
  )
})
