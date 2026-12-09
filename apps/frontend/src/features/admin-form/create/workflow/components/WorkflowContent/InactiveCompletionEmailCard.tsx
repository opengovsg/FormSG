import { useTranslation } from 'react-i18next'
import { BiPencil } from 'react-icons/bi'
import { Box, chakra, Flex, Icon, Skeleton, Text } from '@chakra-ui/react'

import { useWorkflowSurfaces } from '../../hooks/useWorkflowSurfaces'

import {
  formatEmailFieldLabel,
  formatNotifiedStepLabel,
} from './utils/completionEmailLabels'
import { CompletionEmailRecipients } from './utils/getCompletionEmailRecipients'
import { CompletionEmailLabel } from './CompletionEmailLabel'

export interface InactiveCompletionEmailCardProps {
  recipients: CompletionEmailRecipients | null
  onClick: () => void
}

export const InactiveCompletionEmailCard = ({
  recipients,
  onClick,
}: InactiveCompletionEmailCardProps): JSX.Element => {
  const { t } = useTranslation()
  const {
    cardRadius,
    cardHoverBorderColor,
    cardHoverBg,
    iconHoverColor,
    iconRestColor,
    iconTransitionDuration,
  } = useWorkflowSurfaces()

  const summary =
    recipients &&
    [
      ...recipients.otherParties,
      ...(recipients.stepOneField
        ? [formatEmailFieldLabel(recipients.stepOneField)]
        : []),
      ...recipients.notifiedSteps.map((step) =>
        formatNotifiedStepLabel(t, step),
      ),
    ].join(', ')

  return (
    <Box pos="relative" zIndex={1} role="group">
      <chakra.button
        type="button"
        w="100%"
        textAlign="start"
        borderRadius={cardRadius}
        bg="white"
        border="1px solid"
        borderColor="secondary.200"
        transitionProperty="common"
        transitionDuration="normal"
        cursor="pointer"
        _groupHover={{ borderColor: cardHoverBorderColor, bg: cardHoverBg }}
        onClick={onClick}
      >
        <Flex
          align="center"
          gap={{ base: '0.5rem', md: '1rem' }}
          px={{ base: '0.75rem', md: '2rem' }}
          py="1rem"
        >
          <Box flexShrink={0} whiteSpace="nowrap">
            <CompletionEmailLabel />
          </Box>
          <Box flex={1} minW={0}>
            {summary === null ? (
              <Skeleton h="1rem" w="60%" />
            ) : (
              <Text textStyle="body-2" isTruncated title={summary}>
                {summary}
              </Text>
            )}
          </Box>
          <Icon
            as={BiPencil}
            aria-hidden
            pointerEvents="none"
            flexShrink={0}
            fontSize="1.5rem"
            color={iconRestColor}
            transitionProperty="common"
            transitionDuration={iconTransitionDuration}
            _groupHover={{ color: iconHoverColor }}
          />
        </Flex>
      </chakra.button>
    </Box>
  )
}
