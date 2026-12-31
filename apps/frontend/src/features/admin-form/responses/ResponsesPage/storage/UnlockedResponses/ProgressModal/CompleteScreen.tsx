import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Icon,
  ListItem,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Stack,
  Text,
  UnorderedList,
} from '@chakra-ui/react'

import { BxsCheckCircle, BxsXCircle } from '~assets/icons'
import { useIsMobile } from '~hooks/useIsMobile'
import { useMdComponents } from '~hooks/useMdComponents'
import Button from '~components/Button'
import InlineMessage from '~components/InlineMessage'
import { MarkdownText } from '~components/MarkdownText'
import { ModalCloseButton } from '~components/Modal'

import { DownloadResult } from '../../types'
import { getFailedDownloadsSummary } from '../../utils/failedDownloads'

interface CompleteScreenProps {
  isWithAttachments: boolean
  onClose: () => void
  downloadMetadata?: DownloadResult
}

export const CompleteScreen = ({
  isWithAttachments,
  onClose,
  downloadMetadata,
}: CompleteScreenProps): JSX.Element => {
  const { t } = useTranslation()
  const isMobile = useIsMobile()
  const mdComponents = useMdComponents()

  const completionMessage = useMemo(() => {
    if (!downloadMetadata) return ''
    const { successCount, expectedCount, failedDownloads } = downloadMetadata
    if (failedDownloads?.length) {
      return successCount >= expectedCount
        ? t(
            'features.adminForm.responses.responsesPage.storage.unlockedResponses.progressModal.completeScreen.allResponsesSomeFilesFailed',
          )
        : t(
            'features.adminForm.responses.responsesPage.storage.unlockedResponses.progressModal.completeScreen.someResponsesSomeFilesFailed',
            {
              count: successCount,
            },
          )
    }
    if (successCount >= expectedCount) {
      return t(
        'features.adminForm.responses.responsesPage.storage.unlockedResponses.progressModal.completeScreen.allFilesDownloaded',
      )
    }
    // Success count is less than expected count.
    // This means some responses were not downloaded successfully.
    // Show the user the number of responses that were not downloaded.
    if (isWithAttachments) {
      return t(
        'features.adminForm.responses.responsesPage.storage.unlockedResponses.progressModal.completeScreen.someResponsesAndAttachmentsDownloaded',
        {
          count: successCount,
        },
      )
    }
    return t(
      'features.adminForm.responses.responsesPage.storage.unlockedResponses.progressModal.completeScreen.someResponsesDownloaded',
      {
        count: successCount,
      },
    )
  }, [downloadMetadata, isWithAttachments, t])

  const failedDownloadsSummary = useMemo(
    () =>
      downloadMetadata?.failedDownloads?.length
        ? getFailedDownloadsSummary(t, downloadMetadata.failedDownloads)
        : undefined,
    [downloadMetadata?.failedDownloads, t],
  )

  const attachmentErrorMessage = useMemo(() => {
    if (!downloadMetadata?.errorCount) return ''

    if (isWithAttachments) {
      return t(
        'features.adminForm.responses.responsesPage.storage.unlockedResponses.progressModal.completeScreen.someResponsesAndAttachmentsFailed',
        {
          count: downloadMetadata.errorCount,
        },
      )
    }

    return t(
      'features.adminForm.responses.responsesPage.storage.unlockedResponses.progressModal.completeScreen.someResponsesFailed',
      {
        count: downloadMetadata.errorCount,
      },
    )
  }, [downloadMetadata?.errorCount, isWithAttachments, t])

  return (
    <>
      <ModalCloseButton />
      <ModalHeader color="secondary.700" pr="4.5rem">
        {t(
          'features.adminForm.responses.responsesPage.storage.unlockedResponses.progressModal.completeScreen.downloadComplete',
        )}
      </ModalHeader>
      <ModalBody whiteSpace="pre-wrap" color="secondary.500">
        <Stack spacing="1rem">
          <Stack direction="row" spacing="0.5rem">
            <Icon
              color="success.500"
              fontSize="1.25rem"
              height="1.5rem"
              as={BxsCheckCircle}
              aria-hidden
            />
            <MarkdownText components={mdComponents}>
              {completionMessage}
            </MarkdownText>
          </Stack>
          {failedDownloadsSummary ? (
            <InlineMessage variant="warning">
              <Stack spacing="0.5rem" minW={0}>
                <Text>{failedDownloadsSummary.message}</Text>
                <UnorderedList styleType="disc" ms="1.25rem" spacing="0.25rem">
                  {failedDownloadsSummary.items.map((item, index) => (
                    <ListItem key={index} wordBreak="break-word">
                      {item}
                    </ListItem>
                  ))}
                </UnorderedList>
              </Stack>
            </InlineMessage>
          ) : null}
          {attachmentErrorMessage && (
            <Stack direction="row" spacing="0.5rem">
              <Icon
                height="1.5rem"
                color="danger.500"
                fontSize="1.25rem"
                as={BxsXCircle}
                aria-hidden
              />
              <MarkdownText components={mdComponents}>
                {attachmentErrorMessage}
              </MarkdownText>
            </Stack>
          )}
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button isFullWidth={isMobile} onClick={onClose}>
          {t(
            'features.adminForm.responses.responsesPage.storage.unlockedResponses.progressModal.completeScreen.backToResponses',
          )}
        </Button>
      </ModalFooter>
    </>
  )
}
