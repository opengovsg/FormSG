import { ChangeEvent, memo, useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Flex,
  HStack,
  Select,
  SelectProps,
  Text,
  useBreakpointValue,
} from '@chakra-ui/react'
import { addMonths } from 'date-fns'

import { BxChevronLeft, BxChevronRight } from '~assets/icons'
import IconButton from '~components/IconButton'

import { useCalendar } from './CalendarContext'
import { useCalendarStyles } from './CalendarStyleProvider'
import { useCalendarNames } from './useCalendarNames'

interface CalendarHeaderProps {
  monthOffset: number
}

const MonthYearSelect = ({
  children,
  ...props
}: { children: React.ReactNode } & SelectProps) => {
  return (
    <Select
      // Prevents any parent form control from applying error styles to this select.
      isInvalid={false}
      variant="flushed"
      borderRadius="4px"
      color="secondary.500"
      textStyle="subhead-1"
      flexBasis="fit-content"
      borderColor="transparent"
      cursor="pointer"
      _hover={{
        borderColor: 'transparent',
      }}
      _focus={{
        boxShadow: '0 0 0 4px var(--chakra-colors-secondary-300)',
      }}
      {...props}
    >
      {children}
    </Select>
  )
}

const SelectableMonthYear = memo(() => {
  const { t } = useTranslation()
  const { currMonth, setCurrMonth, currYear, setCurrYear, yearOptions } =
    useCalendar()
  const { monthNames } = useCalendarNames()

  const shouldUseMonthFullName = useBreakpointValue({
    base: false,
    xs: false,
    md: true,
  })

  const memoizedMonthOptions = useMemo(() => {
    return monthNames.map(({ shortName, fullName }, index) => (
      <option value={index} key={index}>
        {shouldUseMonthFullName ? fullName : shortName}
      </option>
    ))
  }, [monthNames, shouldUseMonthFullName])

  const memoizedYearOptions = useMemo(() => {
    return yearOptions.map((year, index) => (
      <option value={year} key={index}>
        {year}
      </option>
    ))
  }, [yearOptions])

  const handleMonthChange = useCallback(
    (e: ChangeEvent<HTMLSelectElement>) => {
      setCurrMonth(parseInt(e.target.value))
    },
    [setCurrMonth],
  )
  const handleYearChange = useCallback(
    (e: ChangeEvent<HTMLSelectElement>) => {
      setCurrYear(parseInt(e.target.value))
    },
    [setCurrYear],
  )

  return (
    <HStack>
      <MonthYearSelect
        // Align with dates in the calendar
        pl={{ base: '0.5rem', md: '1rem' }}
        value={currMonth}
        onChange={handleMonthChange}
        aria-label={t('components.calendar.ariaLabel.changeDisplayedMonth')}
      >
        {memoizedMonthOptions}
      </MonthYearSelect>
      <MonthYearSelect
        value={currYear}
        onChange={handleYearChange}
        aria-label={t('components.calendar.ariaLabel.changeDisplayedYear')}
      >
        {memoizedYearOptions}
      </MonthYearSelect>
    </HStack>
  )
})

const MonthYear = memo(({ monthOffset }: CalendarHeaderProps) => {
  const { currMonth, currYear } = useCalendar()
  const { monthNames } = useCalendarNames()
  const shouldUseMonthFullName = useBreakpointValue({
    base: false,
    xs: false,
    md: true,
  })

  const newOffsetDate = useMemo(
    () => addMonths(new Date(currYear, currMonth), monthOffset),
    [currMonth, currYear, monthOffset],
  )

  const monthDisplay = useMemo(() => {
    const month = monthNames[newOffsetDate.getMonth()]
    return shouldUseMonthFullName ? month.fullName : month.shortName
  }, [monthNames, newOffsetDate, shouldUseMonthFullName])

  const yearDisplay = useMemo(() => {
    return newOffsetDate.getFullYear()
  }, [newOffsetDate])

  return (
    <HStack
      ml={{ base: '0.5rem', md: '1rem' }}
      textStyle="subhead-1"
      color="secondary.500"
      spacing="1.5rem"
    >
      <Text>{monthDisplay}</Text>
      <Text>{yearDisplay}</Text>
    </HStack>
  )
})

export const CalendarHeader = memo(
  ({ monthOffset }: CalendarHeaderProps): JSX.Element => {
    const { t } = useTranslation()
    const styles = useCalendarStyles()
    const {
      renderProps: { calendars, getBackProps, getForwardProps },
    } = useCalendar()

    return (
      <Flex sx={styles.monthYearSelectorContainer}>
        {monthOffset === 0 ? (
          <SelectableMonthYear />
        ) : (
          <MonthYear monthOffset={monthOffset} />
        )}
        {calendars.length - 1 === monthOffset ? (
          <Flex sx={styles.monthArrowContainer}>
            <IconButton
              variant="clear"
              colorScheme="secondary"
              icon={<BxChevronLeft />}
              aria-label={t('components.calendar.ariaLabel.backOneMonth')}
              {...getBackProps({ calendars })}
            />
            <IconButton
              variant="clear"
              colorScheme="secondary"
              icon={<BxChevronRight />}
              aria-label={t('components.calendar.ariaLabel.forwardOneMonth')}
              {...getForwardProps({ calendars })}
            />
          </Flex>
        ) : null}
      </Flex>
    )
  },
)
