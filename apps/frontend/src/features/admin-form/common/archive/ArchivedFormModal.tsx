import { useTranslation } from 'react-i18next'
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  useBreakpointValue,
} from '@chakra-ui/react'

import Button from '~components/Button'
import { ModalCloseButton } from '~components/Modal'

const COPY_KEY = 'features.adminForm.modals.archivedForm'

export interface ArchivedFormModalProps {
  isOpen: boolean
  onClose: () => void
}

export const ArchivedFormModal = ({
  isOpen,
  onClose,
}: ArchivedFormModalProps): JSX.Element => {
  const { t } = useTranslation()
  const modalSize = useBreakpointValue({ base: 'mobile', md: 'md' })

  return (
    <Modal isOpen={isOpen} onClose={onClose} size={modalSize}>
      <ModalOverlay />
      <ModalContent>
        <ModalCloseButton />
        <ModalHeader color="secondary.700">
          {t(`${COPY_KEY}.title`)}
        </ModalHeader>
        <ModalBody>
          <Text textStyle="body-2" color="secondary.500">
            {t(`${COPY_KEY}.description`)}
          </Text>
        </ModalBody>
        <ModalFooter>
          <Button onClick={onClose}>{t(`${COPY_KEY}.cta`)}</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}
