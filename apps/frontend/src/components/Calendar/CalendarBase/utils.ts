import {
  addDays,
  differenceInCalendarMonths,
  isSameDay,
  isToday,
  startOfDay,
  subDays,
} from 'date-fns'
import { Calendar, DateObj } from 'dayzed'
import chunk from 'lodash/chunk'
import range from 'lodash/range'

/**
 * Locale keys of calendar months, in calendar order. Their display names live
 * under `features.common.months`; use `useCalendarNames` to read them.
 */
export const MONTH_KEYS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
] as const

/**
 * Locale keys of the days shown at the top of calendar columns, starting on
 * Sunday. Their display names live under `features.common.weekdays`.
 */
export const DAY_KEYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const

/**
 * Generates array of years which are options in the year dropdown.
 * @returns array of years
 */
export const getYearOptions = (): number[] => range(1500, 2500)

/**
 * Finds the number of months by which a target date is offset from today.
 * @param today Current date
 * @param month Month of target from which to find offset
 * @param year Year of target from which to find offset
 * @returns Number of months target is offset from today
 */
export const getMonthOffsetFromToday = (
  today: Date,
  month: number,
  year: number,
): number => {
  return differenceInCalendarMonths(new Date(year, month), today)
}

/**
 * Calculates what date should be newly focused based on the previously
 * focused date and which key a user has pressed.
 * @param originalDate Date which was originally focused
 * @param key Key pressed
 * @returns New date which should be focused
 */
export const getNewDateFromKeyPress = (
  originalDate: Date,
  key: string,
): Date => {
  switch (key) {
    case 'ArrowUp':
      return startOfDay(subDays(originalDate, DAY_KEYS.length))
    case 'ArrowDown':
      return startOfDay(addDays(originalDate, DAY_KEYS.length))
    case 'ArrowLeft':
      return startOfDay(subDays(originalDate, 1))
    case 'ArrowRight':
      return startOfDay(addDays(originalDate, 1))
    default:
      return startOfDay(originalDate)
  }
}

/**
 * Based on a custom className given to a date element, finds the
 * date corresponding to that element.
 * The pattern used is id_dateTime, where dateTime corresponds to
 * Date.getTime().
 * @param className Class name of element
 * @param id ID to find
 * @returns Date corresponding to element
 */
export const getDateFromClassName = (
  className: string,
  id: string,
): Date | null => {
  const timestamp = new RegExp(`${id}_([0-9]+)`).exec(className)
  if (!timestamp) return null
  return new Date(parseInt(timestamp[1]))
}

/**
 * Creates a unique className for a date element, from which the corresponding
 * date can be derived.
 * @param id class name id to include in className
 * @param date Date of element
 * @returns A unique className from which the corresponding date can be derived
 */
export const generateClassNameForDate = (id: string, date: Date): string => {
  return `${id}_${startOfDay(date).getTime()}`
}

/**
 * Adds weeks of next month's days until a month has six, so the calendar is
 * the same height whichever month is shown.
 */
export const fillWithNextMonth = (
  weeks: Calendar['weeks'],
  selectedDates: (Date | null | undefined)[],
): Calendar['weeks'] => {
  const lastWeek = weeks[weeks.length - 1]
  const lastDate = (lastWeek[lastWeek.length - 1] as DateObj).date
  const extraDays = range(1, (6 - weeks.length) * 7 + 1).map((n) => {
    const date = addDays(lastDate, n)
    return {
      date,
      selected: selectedDates.some((d) => !!d && isSameDay(d, date)),
      selectable: true,
      today: isToday(date),
      prevMonth: false,
      nextMonth: true,
    }
  })
  return [...weeks, ...chunk(extraDays, 7)]
}
