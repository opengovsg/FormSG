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

import { useIsMobile } from '~hooks/useIsMobile'
import Button from '~components/Button'
import { ModalCloseButton } from '~components/Modal'

export interface UnsavedChangesModalProps extends Omit<ModalProps, 'children'> {
  onConfirm: () => void
  onCancel: () => void
  /** Modal header title. Defaults to the text for the modal header for the current locale */
  title?: string
  /** Modal body content. Defaults to the text for the modal body for the current locale */
  description?: string
  /**
   * Text to display for the confirmation button.
   * Defaults to the text for the confirmation button for the current locale
   */
  confirmButtonText?: string
  /**
   * Text to display for the cancel button.
   * Defaults to the text for the cancel button for the current locale
   */
  cancelButtonText?: string
}

export const UnsavedChangesModal = ({
  onConfirm,
  onCancel,
  isOpen,
  onClose,
  returnFocusOnClose = false,
  title = 'You have unsaved changes',
  description = 'Are you sure you want to leave? Your changes will be lost.',
  confirmButtonText = 'Yes, discard changes',
  cancelButtonText = 'No, stay on page',
  ...modalProps
}: UnsavedChangesModalProps): JSX.Element => {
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
          {title}
        </ModalHeader>
        <ModalBody color="secondary.500" textStyle="body-2">
          {description}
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
              {confirmButtonText}
            </Button>
            <Button
              colorScheme="secondary"
              variant="clear"
              isFullWidth={isMobile}
              onClick={onCancel}
            >
              {cancelButtonText}
            </Button>
          </Stack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}
