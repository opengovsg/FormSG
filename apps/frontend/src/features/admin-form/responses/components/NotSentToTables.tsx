import { useTranslation } from 'react-i18next'
import { Text } from '@chakra-ui/react'

import Badge from '~components/Badge'
import InlineMessage from '~components/InlineMessage'
import { InlineMessageProps } from '~components/InlineMessage/InlineMessage'

export const NotSentToTablesBadge = (): JSX.Element => {
  const { t } = useTranslation()
  return (
    <Badge
      width="fit-content"
      display="flex"
      textColor="secondary.700"
      textStyle="caption-1"
      backgroundColor="warning.100"
    >
      {t(
        'features.adminForm.responses.responsesPage.storage.unlockedResponses.notSentToTables.label',
      )}
    </Badge>
  )
}

/** Explains the badge. The responses are not lost and nobody has to act. */
export const NotSentToTablesMessage = ({
  about,
  ...props
}: { about: 'list' | 'response' } & InlineMessageProps): JSX.Element => {
  const { t } = useTranslation()
  return (
    <InlineMessage variant="warning" {...props}>
      <Text>
        {about === 'list'
          ? t(
              'features.adminForm.responses.responsesPage.storage.unlockedResponses.notSentToTables.listDescription',
            )
          : t(
              'features.adminForm.responses.responsesPage.storage.unlockedResponses.notSentToTables.responseDescription',
            )}
      </Text>
    </InlineMessage>
  )
}
