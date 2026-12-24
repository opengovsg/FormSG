import { forwardRef, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Divider, Stack, Text } from '@chakra-ui/react'
import { formatInTimeZone } from 'date-fns-tz'

import Button from '~components/Button'
import InlineMessage from '~components/InlineMessage'

export const formatDate = (date: string) =>
  formatInTimeZone(date, 'Asia/Singapore', 'd MMM yyyy, h:mm a')

/** A part of the page about Tables. Focus can go to it once its button goes. */
export const TablesPart = forwardRef<
  HTMLDivElement,
  { id: string; title: string; children: ReactNode }
>(({ id, title, children }, ref) => (
  <>
    <Divider my="2.5rem" />
    <Box
      as="section"
      ref={ref}
      tabIndex={-1}
      aria-labelledby={id}
      _focus={{ outline: 'none' }}
    >
      <Text
        as="h3"
        id={id}
        textStyle="subhead-1"
        color="secondary.700"
        mb="0.75rem"
      >
        {title}
      </Text>
      {children}
    </Box>
  </>
))

export const TablesDetails = ({
  details,
}: {
  details: { label: string; value: string | string[] }[]
}) => (
  <Stack as="dl" spacing="1rem">
    {details.map(({ label, value }) => (
      <Box key={label}>
        <Text as="dt" textStyle="subhead-1" color="secondary.700">
          {label}
        </Text>
        {[value].flat().map((line, at) => (
          <Text
            key={at}
            as="dd"
            textStyle="body-1"
            color="secondary.500"
            overflowWrap="anywhere"
          >
            {line}
          </Text>
        ))}
      </Box>
    ))}
  </Stack>
)

export const TablesLoadError = ({
  message,
  isLoading,
  onRetry,
}: {
  message: string
  isLoading: boolean
  onRetry: () => void
}) => {
  const { t } = useTranslation()
  return (
    <Stack spacing="1rem">
      <InlineMessage variant="error" role="alert">
        <Text>{message}</Text>
      </InlineMessage>
      <Button
        alignSelf="flex-start"
        variant="outline"
        isLoading={isLoading}
        onClick={onRetry}
      >
        {t('features.adminForm.settings.webhooks.tables.tryAgain')}
      </Button>
    </Stack>
  )
}
