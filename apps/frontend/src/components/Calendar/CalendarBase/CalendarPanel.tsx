import { useTranslation } from 'react-i18next'
import {
  chakra,
  forwardRef,
  Stack,
  Text,
  VisuallyHidden,
} from '@chakra-ui/react'
import { isSameDay } from 'date-fns'

import { useCalendar } from './CalendarContext'
import { CalendarHeader } from './CalendarHeader'
import { useCalendarStyles } from './CalendarStyleProvider'
import { DayOfMonth, DayOfMonthPlaceholder } from './DayOfMonth'
import { useCalendarNames } from './useCalendarNames'
import { fillWithNextMonth, generateClassNameForDate } from './utils'

export const CalendarPanel = forwardRef<object, 'button'>(
  (_props, initialFocusRef): JSX.Element => {
    const { t } = useTranslation()
    const styles = useCalendarStyles()
    const { monthNames, dayNames } = useCalendarNames()
    const {
      classNameId,
      dateToFocus,
      monthsToDisplay,
      selectedDates,
      onMouseLeaveCalendar,
      renderProps: { calendars, getDateProps },
    } = useCalendar()

    // A single month shows days from the months around it, so it fills its
    // extra weeks with next month's days. Two months get empty rows instead.
    const months =
      monthsToDisplay === 1
        ? calendars.map((calendar) => ({
            ...calendar,
            weeks: fillWithNextMonth(calendar.weeks, [selectedDates].flat()),
          }))
        : calendars

    return (
      <Stack
        direction={{ base: 'column', md: 'row' }}
        spacing="2rem"
        sx={styles.calendarContainer}
        onMouseLeave={onMouseLeaveCalendar}
      >
        {months.map((calendar, i) => (
          <Stack spacing={0} key={i}>
            <CalendarHeader monthOffset={i} />
            <chakra.table
              aria-label={t('components.calendar.ariaLabel.monthGrid', {
                month: monthNames[calendar.month].fullName,
                // as a string, so the year is not formatted with a thousands separator
                year: String(calendar.year),
              })}
              key={`${calendar.month}${calendar.year}`}
              sx={styles.monthGrid}
            >
              <chakra.thead>
                <chakra.tr>
                  {dayNames.map(({ fullName, shortName }, index) => (
                    <chakra.th key={index} sx={styles.dayNamesContainer}>
                      <Text aria-hidden>{shortName}</Text>
                      <VisuallyHidden>{fullName}</VisuallyHidden>
                    </chakra.th>
                  ))}
                </chakra.tr>
              </chakra.thead>
              <chakra.tbody>
                {calendar.weeks.map((week, windex) => {
                  return (
                    <chakra.tr key={windex}>
                      {week.map((dateObj, index) => {
                        if (!dateObj) {
                          return (
                            <chakra.td
                              key={`${calendar.month}${calendar.year}${windex}${index}`}
                            />
                          )
                        }
                        return (
                          <chakra.td
                            key={`${calendar.month}${calendar.year}${windex}${index}`}
                          >
                            <DayOfMonth
                              {...getDateProps({
                                dateObj,
                              })}
                              dateObj={dateObj}
                              isOutsideCurrMonth={
                                dateObj.date.getMonth() !== calendar.month
                              }
                              className={generateClassNameForDate(
                                classNameId,
                                dateObj.date,
                              )}
                              ref={
                                isSameDay(dateObj.date, dateToFocus)
                                  ? initialFocusRef
                                  : undefined
                              }
                            />
                          </chakra.td>
                        )
                      })}
                    </chakra.tr>
                  )
                })}
                {/* Pad every month to six weeks so the arrows above don't move */}
                {Array.from(
                  { length: 6 - calendar.weeks.length },
                  (_, windex) => (
                    <chakra.tr key={`empty-${windex}`} aria-hidden>
                      {dayNames.map((_, index) => (
                        <chakra.td key={index}>
                          <DayOfMonthPlaceholder />
                        </chakra.td>
                      ))}
                    </chakra.tr>
                  ),
                )}
              </chakra.tbody>
            </chakra.table>
            <VisuallyHidden aria-live="polite">
              {t('components.calendar.ariaLive.keyboardNavigationHint')}
            </VisuallyHidden>
          </Stack>
        ))}
      </Stack>
    )
  },
)
