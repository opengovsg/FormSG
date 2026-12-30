import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import ReactInputMask from 'react-input-mask'
import {
  Flex,
  forwardRef,
  Stack,
  Text,
  useMergeRefs,
  VisuallyHidden,
} from '@chakra-ui/react'

import Input from '~components/Input'

import { useDateRangePicker } from '../DateRangePickerContext'
import { getAnnouncementLocale } from '../helpers'

export const DateRangePickerInput = forwardRef<object, 'input'>(
  (_props, ref) => {
    const { t, i18n } = useTranslation()
    const {
      startInputRef,
      styles,
      startInputDisplay,
      handleStartDateChange,
      placeholder,
      fcProps,
      handleInputBlur,
      handleInputClick,
      allowManualInput,
      labelSeparator,
      endInputDisplay,
      endInputRef,
      handleEndDateChange,
      internalValue: [startDate, endDate],
    } = useDateRangePicker()

    const mergedStartInputRef = useMergeRefs(startInputRef, ref)

    const announcementLocale = getAnnouncementLocale(i18n.resolvedLanguage)

    const selectedDatesAriaLiveText = useMemo(() => {
      if (!startDate && !endDate) {
        return t('components.dateRangePicker.ariaLive.noDateSelected')
      }
      if (startDate && !endDate) {
        return t('components.dateRangePicker.ariaLive.selectedDate', {
          date: startDate.toLocaleDateString(announcementLocale),
        })
      }

      return t('components.dateRangePicker.ariaLive.selectedDateRange', {
        startDate: String(startDate?.toLocaleDateString(announcementLocale)),
        endDate: String(endDate?.toLocaleDateString(announcementLocale)),
      })
    }, [announcementLocale, endDate, startDate, t])

    return (
      <Flex
        overflowX="auto"
        sx={{
          // Hide scrollbars so dual inputs feel like a real normal input.
          msOverflowStyle: 'none',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': {
            display: 'none',
          },
        }}
      >
        <VisuallyHidden aria-live="assertive">
          {selectedDatesAriaLiveText}
        </VisuallyHidden>
        <Stack direction="row" align="center">
          <Input
            variant="unstyled"
            aria-label={t(
              'components.dateRangePicker.inputAriaLabel.startDate',
            )}
            inputMode="numeric" // Nudge Android mobile keyboard to be numeric
            pattern="\d*" // Nudge numeric keyboard on iOS Safari.
            sx={{ ...styles.field, width: '6rem' }}
            as={ReactInputMask}
            mask="99/99/9999"
            value={startInputDisplay}
            onChange={handleStartDateChange}
            placeholder={placeholder}
            maskPlaceholder={placeholder}
            ref={mergedStartInputRef}
            {...fcProps}
            borderRightRadius={0}
            onBlur={handleInputBlur}
            onClick={handleInputClick}
            isReadOnly={fcProps.isReadOnly || !allowManualInput}
          />
          <Text color="secondary.400">{labelSeparator}</Text>
          <Input
            variant="unstyled"
            aria-label={t('components.dateRangePicker.inputAriaLabel.endDate')}
            inputMode="numeric" // Nudge Android mobile keyboard to be numeric
            pattern="\d*" // Nudge numeric keyboard on iOS Safari.
            sx={{ ...styles.field, width: '6rem' }}
            as={ReactInputMask}
            mask="99/99/9999"
            value={endInputDisplay}
            onChange={handleEndDateChange}
            placeholder={placeholder}
            maskPlaceholder={placeholder}
            onClick={handleInputClick}
            ref={endInputRef}
            {...fcProps}
            borderRightRadius={0}
            onBlur={handleInputBlur}
            isReadOnly={fcProps.isReadOnly || !allowManualInput}
          />
        </Stack>
      </Flex>
    )
  },
)
