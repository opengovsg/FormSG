import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { DAY_KEYS, MONTH_KEYS } from './utils'

interface CalendarName {
  fullName: string
  shortName: string
}

/**
 * Translated month and day names for the calendar, in calendar order.
 * `monthNames[0]` is January and `dayNames[0]` is Sunday.
 */
export const useCalendarNames = (): {
  monthNames: CalendarName[]
  dayNames: CalendarName[]
} => {
  const { t } = useTranslation()

  return useMemo(
    () => ({
      monthNames: MONTH_KEYS.map((key) => ({
        fullName: t(`features.common.months.${key}.full`),
        shortName: t(`features.common.months.${key}.short`),
      })),
      dayNames: DAY_KEYS.map((key) => ({
        fullName: t(`features.common.weekdays.${key}.full`),
        shortName: t(`features.common.weekdays.${key}.short`),
      })),
    }),
    [t],
  )
}
