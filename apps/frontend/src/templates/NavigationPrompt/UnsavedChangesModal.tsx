import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  ModalProps,
  Stack,
  useBreakpointValue,
} from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'

import { useIsMobile } from '~hooks/useIsMobile'
import Button from '~components/Button'
import { ModalCloseButton } from '~components/Modal'

export interface UnsavedChangesModalProps extends Omit<ModalProps, 'children'> {
  onConfirm: () => void
  onCancel: () => void
  /** Modal header title. Defaults to the translated unsaved changes title. */
  title?: string
  /** Modal body content. Defaults to the translated unsaved changes description. */
  description?: string
  /** Text for the confirmation button. Defaults to the translated discard text. */
  confirmButtonText?: string
  /** Text for the cancel button. Defaults to the translated stay-on-page text. */
  cancelButtonText?: string
}

export const UnsavedChangesModal = ({
  onConfirm,
  onCancel,
  isOpen,
  onClose,
  returnFocusOnClose = false,
  title,
  description,
  confirmButtonText,
  cancelButtonText,
  ...modalProps
}: UnsavedChangesModalProps): JSX.Element => {
  const { t } = useTranslation()
  const defaultText = t('features.adminForm.modals.unsavedChanges', {
    returnObjects: true,
  }) as {
    title: string
    description: string
    confirmButtonText: string
    cancelButtonText: string
  }
  const modalSize = useBreakpointValue({
    base: 'mobile',
    xs: 'mobile',
    md: 'md',
  })
  const isMobile = useIsMobile()

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      returnFocusOnClose={returnFocusOnClose}
      size={modalSize}
      {...modalProps}
    >
      <ModalOverlay />
      <ModalContent>
        <ModalCloseButton />
        <ModalHeader color="secondary.700" pr="4rem">
          {title ?? defaultText.title}
        </ModalHeader>
        <ModalBody color="secondary.500" textStyle="body-2">
          {description ?? defaultText.description}
        </ModalBody>
        <ModalFooter>
          <Stack
            spacing="1rem"
            w="100%"
            direction={{ base: 'column', md: 'row-reverse' }}
          >
            <Button
              isFullWidth={isMobile}
              colorScheme="danger"
              onClick={onConfirm}
              autoFocus
            >
              {confirmButtonText ?? defaultText.confirmButtonText}
            </Button>
            <Button
              colorScheme="secondary"
              variant="clear"
              isFullWidth={isMobile}
              onClick={onCancel}
            >
              {cancelButtonText ?? defaultText.cancelButtonText}
            </Button>
          </Stack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}
