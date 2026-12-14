import { useTranslation } from 'react-i18next'
import { Stack, Text } from '@chakra-ui/react'

import Button from '~components/Button'
import InlineMessage from '~components/InlineMessage'

export const FormStatusLoadError = ({
  isFetching,
  onRetry,
}: {
  isFetching: boolean
  onRetry: () => void
}) => {
  const { t } = useTranslation()
  return (
    <InlineMessage role="alert" variant="error">
      <Stack align="start">
        <Text>
          {t('features.adminForm.settings.general.status.loadFailed')}
        </Text>
        <Button
          size="sm"
          variant="link"
          isLoading={isFetching}
          onClick={onRetry}
        >
          {t('features.adminForm.settings.general.status.retry')}
        </Button>
      </Stack>
    </InlineMessage>
  )
}
