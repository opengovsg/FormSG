import { RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Stack,
  Text,
  useBreakpointValue,
} from '@chakra-ui/react'

import Button from '~components/Button'
import { ModalCloseButton } from '~components/Modal'

interface DisconnectTablesModalProps {
  isOpen: boolean
  onClose: () => void
  onDisconnect: () => void
  isLoading: boolean
  databaseName: string
  /** Where focus goes when the button that opened this is gone. */
  finalFocusRef: RefObject<HTMLElement>
}

export const DisconnectTablesModal = ({
  isOpen,
  onClose,
  onDisconnect,
  isLoading,
  databaseName,
  finalFocusRef,
}: DisconnectTablesModalProps): JSX.Element => {
  const { t } = useTranslation()
  const modalSize = useBreakpointValue({
    base: 'mobile',
    xs: 'mobile',
    md: 'md',
  })

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size={modalSize}
      closeOnOverlayClick={!isLoading}
      closeOnEsc={!isLoading}
      finalFocusRef={finalFocusRef}
    >
      <ModalOverlay />
      <ModalContent>
        <ModalCloseButton isDisabled={isLoading} />
        <ModalHeader color="secondary.700" overflowWrap="anywhere" pr="3rem">
          {t(
            'features.adminForm.settings.webhooks.tables.disconnectModal.title',
            {
              database: databaseName,
            },
          )}
        </ModalHeader>
        <ModalBody>
          <Text textStyle="body-2" color="secondary.500">
            {t(
              'features.adminForm.settings.webhooks.tables.disconnectModal.description',
            )}
          </Text>
        </ModalBody>
        <ModalFooter>
          <Stack
            direction={{ base: 'column-reverse', md: 'row' }}
            w="100%"
            justify="flex-end"
          >
            <Button
              variant="clear"
              colorScheme="secondary"
              isDisabled={isLoading}
              onClick={onClose}
            >
              {t('features.common.cancel')}
            </Button>
            <Button
              colorScheme="danger"
              isLoading={isLoading}
              onClick={onDisconnect}
            >
              {t('features.adminForm.settings.webhooks.tables.disconnect')}
            </Button>
          </Stack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}
