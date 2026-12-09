import {
  Modal,
  ModalContent,
  useBreakpointValue,
  UseDisclosureReturn,
} from '@chakra-ui/react'

// Explicit import to avoid circular dependency warnings by rollup
import { CreateFormModalContent } from './CreateFormModalContent/CreateFormModalContent'
import { CreateFormWizardProvider } from './CreateFormWizardProvider'

export type CreateFormModalProps = Pick<
  UseDisclosureReturn,
  'onClose' | 'isOpen'
> & {
  /** Prefills the form title, e.g. from a `?create=1&title=` deep link. */
  defaultTitle?: string
}

export const CreateFormModal = ({
  isOpen,
  onClose,
  defaultTitle,
}: CreateFormModalProps): JSX.Element => {
  const modalSize = useBreakpointValue({
    base: 'mobile',
    xs: 'mobile',
    md: 'full',
  })

  return (
    <Modal isOpen={isOpen} onClose={onClose} size={modalSize}>
      <ModalContent py={{ base: 'initial', md: '4.5rem' }}>
        {isOpen && (
          <CreateFormWizardProvider
            onClose={onClose}
            defaultTitle={defaultTitle}
          >
            <CreateFormModalContent />
          </CreateFormWizardProvider>
        )}
      </ModalContent>
    </Modal>
  )
}
