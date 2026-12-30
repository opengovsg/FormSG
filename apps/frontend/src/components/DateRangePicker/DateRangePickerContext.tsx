import {
  ChangeEventHandler,
  createContext,
  FocusEventHandler,
  MouseEventHandler,
  PropsWithChildren,
  RefObject,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useTranslation } from 'react-i18next'
import {
  CSSObject,
  FormControlProps,
  ThemingProps,
  useControllableState,
  useDisclosure,
  UseDisclosureReturn,
  useFormControlProps,
  useMultiStyleConfig,
} from '@chakra-ui/react'
import { format, isValid, parse } from 'date-fns'

import { useIsMobile } from '~hooks/useIsMobile'
import { DateRangeValue } from '~components/Calendar'

import { DateRangePickerProps } from './DateRangePicker'
import { getAnnouncementLocale } from './helpers'

const toDayKey = (date: Date | null | undefined) =>
  date && isValid(date) ? format(date, 'yyyy-MM-dd') : ''

interface DateRangePickerContextReturn {
  isMobile: boolean
  styles: Record<string, CSSObject>
  handleStartDateChange: ChangeEventHandler<HTMLInputElement>
  handleEndDateChange: ChangeEventHandler<HTMLInputElement>
  handleCalendarDateChange: (value: DateRangeValue) => void
  handleFieldContainerClick: () => void
  handleInputClick: MouseEventHandler<HTMLInputElement>
  calendarButtonAria: string
  startInputRef: RefObject<HTMLInputElement>
  endInputRef: RefObject<HTMLInputElement>
  initialFocusRef: RefObject<HTMLInputElement>
  handleInputBlur: FocusEventHandler<HTMLInputElement>
  fcProps: FormControlProps
  internalValue: DateRangeValue
  startInputDisplay: string
  endInputDisplay: string
  closeCalendarOnChange: boolean
  placeholder: string
  allowManualInput: boolean
  isDateUnavailable?: (date: Date) => boolean
  disclosureProps: UseDisclosureReturn
  labelSeparator: string
  colorScheme?: ThemingProps<'DatePicker'>['colorScheme']
  monthsToDisplay?: number
}

const DateRangePickerContext =
  createContext<DateRangePickerContextReturn | null>(null)

export const DateRangePickerProvider = ({
  children,
  ...props
}: PropsWithChildren<DateRangePickerProps>) => {
  const value = useProvideDateRangePicker(props)
  return (
    <DateRangePickerContext.Provider value={value}>
      {children}
    </DateRangePickerContext.Provider>
  )
}

export const useDateRangePicker = () => {
  const context = useContext(DateRangePickerContext)
  if (!context) {
    throw new Error(
      'useDateRangePicker must be used within a DateRangePickerProvider',
    )
  }
  return context
}

const useProvideDateRangePicker = ({
  value,
  defaultValue = [null, null],
  onChange,
  labelSeparator = 'to',
  displayFormat = 'dd/MM/yyyy',
  dateFormat = 'dd/MM/yyyy',
  isDisabled: isDisabledProp,
  isReadOnly: isReadOnlyProp,
  isRequired: isRequiredProp,
  isInvalid: isInvalidProp,
  locale,
  isDateUnavailable,
  allowManualInput = true,
  allowInvalidDates = true,
  closeCalendarOnChange = true,
  onClick,
  colorScheme = 'primary',
  monthsToDisplay,
  refocusOnClose = true,
  ...props
}: DateRangePickerProps): DateRangePickerContextReturn => {
  const { t, i18n } = useTranslation()
  const initialFocusRef = useRef<HTMLInputElement>(null)
  const startInputRef = useRef<HTMLInputElement>(null)
  const endInputRef = useRef<HTMLInputElement>(null)

  const isMobile = useIsMobile()

  const disclosureProps = useDisclosure({
    onClose: () => {
      if (!refocusOnClose) return
      // Refocus input after closing calendar.
      setTimeout(() => endInputRef.current?.focus(), 0)
    },
  })

  const [internalValue, setInternalValue] = useControllableState({
    defaultValue,
    value,
    onChange,
  })
  const [startDate, endDate] = internalValue

  // What is rendered as a string in the start date range input according to given display format.
  const [startInputDisplay, setStartInputDisplay] = useState(
    startDate && isValid(startDate)
      ? format(startDate, displayFormat, { locale })
      : '',
  )
  // What is rendered as a string in the end date range input according to given display format.
  const [endInputDisplay, setEndInputDisplay] = useState(
    endDate && isValid(endDate)
      ? format(endDate, displayFormat, { locale })
      : '',
  )

  const valueStartKey = toDayKey(value?.[0])
  const valueEndKey = toDayKey(value?.[1])

  useEffect(() => {
    if (!value) return
    const shownStartKey = toDayKey(
      parse(startInputDisplay, dateFormat, new Date()),
    )
    const shownEndKey = toDayKey(parse(endInputDisplay, dateFormat, new Date()))
    if (shownStartKey === valueStartKey && shownEndKey === valueEndKey) return
    const [nextStart, nextEnd] = value
    setStartInputDisplay(
      valueStartKey && nextStart
        ? format(nextStart, displayFormat, { locale })
        : '',
    )
    setEndInputDisplay(
      valueEndKey && nextEnd ? format(nextEnd, displayFormat, { locale }) : '',
    )
  }, [
    value,
    valueStartKey,
    valueEndKey,
    startInputDisplay,
    endInputDisplay,
    dateFormat,
    displayFormat,
    locale,
  ])

  const handleUpdateInputs = useCallback(
    (nextRange: DateRangeValue) => {
      const sortedRange = nextRange.sort((a, b) =>
        a && b ? a.getTime() - b.getTime() : 0,
      )

      // Replace invalid dates with null
      const validRange = sortedRange.map((date) =>
        isValid(date) ? date : null,
      ) as DateRangeValue

      const [nextStart, nextEnd] = sortedRange
      if (nextStart) {
        if (isValid(nextStart)) {
          setStartInputDisplay(format(nextStart, displayFormat, { locale }))
        } else if (!allowInvalidDates) {
          setStartInputDisplay('')
        }
      } else {
        setStartInputDisplay('')
      }
      if (nextEnd) {
        if (isValid(nextEnd)) {
          setEndInputDisplay(format(nextEnd, displayFormat, { locale }))
        } else if (!allowInvalidDates) {
          setEndInputDisplay('')
        }
      } else {
        setEndInputDisplay('')
      }
      setInternalValue(validRange)
    },
    [allowInvalidDates, displayFormat, locale, setInternalValue],
  )

  const fcProps = useFormControlProps({
    isInvalid: isInvalidProp,
    isDisabled: isDisabledProp,
    isReadOnly: isReadOnlyProp,
    isRequired: isRequiredProp,
    ...props,
  })

  const handleInputBlur: FocusEventHandler<HTMLInputElement> =
    useCallback(() => {
      const startDate = parse(startInputDisplay, dateFormat, new Date())
      const endDate = parse(endInputDisplay, dateFormat, new Date())
      // Clear if input is invalid on blur if invalid dates are not allowed.
      if (!allowInvalidDates && !isValid(startDate)) {
        setStartInputDisplay('')
      }
      if (!allowInvalidDates && !isValid(endDate)) {
        setEndInputDisplay('')
      }
      handleUpdateInputs([startDate, endDate])
    }, [
      startInputDisplay,
      dateFormat,
      endInputDisplay,
      allowInvalidDates,
      handleUpdateInputs,
    ])

  const handleInputClick: MouseEventHandler<HTMLInputElement> = useCallback(
    (e) => {
      e.stopPropagation()
      if (!allowManualInput) {
        disclosureProps.onOpen()
      }
      onClick?.(e)
    },
    [allowManualInput, disclosureProps, onClick],
  )

  const announcementLocale = getAnnouncementLocale(i18n.resolvedLanguage)

  const calendarButtonAria = useMemo(() => {
    // toDateString() is always English, so other languages format by locale.
    const formatDate = (date: Date) =>
      announcementLocale
        ? date.toLocaleDateString(announcementLocale, {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })
        : date.toDateString()

    const describeSelection = () => {
      if (!startDate && !endDate) {
        return t(
          'components.dateRangePicker.calendarButtonAriaLabel.noDateSelected',
        )
      }
      if (startDate && !endDate) {
        if (isValid(startDate)) {
          return t(
            'components.dateRangePicker.calendarButtonAriaLabel.withSelectedDate',
            {
              date: formatDate(startDate),
            },
          )
        }
        return t(
          'components.dateRangePicker.calendarButtonAriaLabel.withInvalidStartDate',
        )
      }
      // Both date range exists
      return t(
        'components.dateRangePicker.calendarButtonAriaLabel.withSelectedDateRange',
        {
          startDate: String(startDate ? formatDate(startDate) : undefined),
          endDate: String(endDate ? formatDate(endDate) : undefined),
        },
      )
    }

    return `${t('components.dateRangePicker.calendarButtonAriaLabel.prefix')} ${describeSelection()}`
  }, [announcementLocale, endDate, startDate, t])

  const handleStartDateChange: ChangeEventHandler<HTMLInputElement> = (
    event,
  ) => {
    const date = parse(event.target.value, dateFormat, new Date())
    setStartInputDisplay(event.target.value)
    let clonedValue = [...internalValue] as DateRangeValue

    if (!isValid(date)) {
      if (clonedValue.length > 0) {
        clonedValue = [null, null]
      }
    } else {
      clonedValue[0] = date
    }

    setInternalValue(clonedValue)
  }

  const handleEndDateChange: ChangeEventHandler<HTMLInputElement> = (event) => {
    const date = parse(event.target.value, dateFormat, new Date())
    setEndInputDisplay(event.target.value)
    const [startDate, endDate] = internalValue
    let clonedValue = [...internalValue] as DateRangeValue

    if (!isValid(date)) {
      if (startDate && endDate) {
        clonedValue = [startDate, null]
      }
    } else {
      clonedValue[1] = date
    }

    setInternalValue(clonedValue)
  }

  const handleCalendarDateChange = useCallback(
    (date: DateRangeValue) => {
      const [nextStartDate, nextEndDate] = date
      setInternalValue(date)
      setStartInputDisplay(
        nextStartDate ? format(nextStartDate, displayFormat, { locale }) : '',
      )

      setEndInputDisplay(
        nextEndDate ? format(nextEndDate, displayFormat, { locale }) : '',
      )
      if (nextStartDate && nextEndDate && closeCalendarOnChange) {
        disclosureProps.onClose()
      }
    },
    [
      closeCalendarOnChange,
      disclosureProps,
      displayFormat,
      locale,
      setInternalValue,
    ],
  )

  const handleFieldContainerClick = useCallback(() => {
    if (allowManualInput) {
      startInputRef.current?.focus()
    } else {
      disclosureProps.onOpen()
    }
  }, [allowManualInput, disclosureProps])

  const styles = useMultiStyleConfig('DatePicker', {
    colorScheme,
  })

  const placeholder = useMemo(
    () => displayFormat.toLowerCase(),
    [displayFormat],
  )

  return {
    isMobile,
    styles,
    handleCalendarDateChange,
    handleFieldContainerClick,
    handleStartDateChange,
    handleEndDateChange,
    handleInputClick,
    calendarButtonAria,
    startInputRef,
    endInputRef,
    initialFocusRef,
    handleInputBlur,
    fcProps,
    internalValue,
    startInputDisplay,
    endInputDisplay,
    closeCalendarOnChange,
    placeholder,
    allowManualInput,
    colorScheme,
    isDateUnavailable,
    disclosureProps,
    labelSeparator,
    monthsToDisplay,
  }
}
