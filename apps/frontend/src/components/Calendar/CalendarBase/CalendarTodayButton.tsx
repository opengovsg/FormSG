import { useTranslation } from 'react-i18next'
import { Box } from '@chakra-ui/react'

import Button from '~components/Button'

import { useCalendar } from './CalendarContext'
import { useCalendarStyles } from './CalendarStyleProvider'

export const CalendarTodayButton = (): JSX.Element => {
  const { t } = useTranslation()
  const styles = useCalendarStyles()
  const { handleTodayClick, colorScheme } = useCalendar()
  return (
    <Box sx={styles.todayLinkContainer}>
      <Button
        aria-label={t('components.calendar.ariaLabel.selectToday')}
        colorScheme={colorScheme}
        variant="link"
        type="button"
        onClick={handleTodayClick}
      >
        {t('components.calendar.today')}
      </Button>
    </Box>
  )
}
