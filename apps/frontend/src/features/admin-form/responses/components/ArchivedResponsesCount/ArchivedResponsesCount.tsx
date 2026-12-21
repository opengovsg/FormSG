import { useTranslation } from 'react-i18next'
import { Box, Skeleton, Stack, Text } from '@chakra-ui/react'

import { useStorageResponsesContext } from '../../ResponsesPage/storage'

export const ArchivedResponsesCount = ({
  heroSvg,
}: {
  heroSvg: JSX.Element
}): JSX.Element => {
  const { t } = useTranslation()
  const { isLoading, totalResponsesCount } = useStorageResponsesContext()

  return (
    <Box pt={{ base: '1.5rem', md: '2rem' }}>
      <Stack spacing="2rem">
        {heroSvg}
        <Skeleton isLoaded={!isLoading} w="fit-content">
          <Text as="h2" textStyle="h2" whiteSpace="pre-wrap">
            <Text color="primary.500" as="span">
              {totalResponsesCount?.toLocaleString() ?? '-'}
            </Text>
            {' ' +
              t(
                'features.adminForm.responses.components.secretKeyVerification.responsesToDate',
                { count: totalResponsesCount ?? 0 },
              )}
          </Text>
        </Skeleton>
        <Text textStyle="body-1" color="secondary.500">
          {t('features.adminForm.responses.components.archivedResponses.note')}
        </Text>
      </Stack>
    </Box>
  )
}
