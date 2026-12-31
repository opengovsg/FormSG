import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import {
  ListItem,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Stack,
  Text,
  UnorderedList,
  useBreakpointValue,
  UseDisclosureReturn,
} from '@chakra-ui/react'

import { ADMINFORM_ROUTE } from '~constants/routes'
import Button from '~components/Button'
import { ModalCloseButton } from '~components/Modal'

import { OPEN_WORKFLOW_TAB_STATE } from '~features/admin-form/create/common/OpenWorkflowTabOnArrival'

export interface IncompleteWorkflowModalProps extends Pick<
  UseDisclosureReturn,
  'onClose' | 'isOpen'
> {
  formId: string
  incompleteStepLabels: string[]
  firstStepId?: string
  onNavigateToFix?: () => void
}

export const IncompleteWorkflowModal = ({
  isOpen,
  onClose,
  formId,
  incompleteStepLabels,
  firstStepId,
  onNavigateToFix,
}: IncompleteWorkflowModalProps): JSX.Element => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const modalSize = useBreakpointValue({
    base: 'mobile',
    xs: 'mobile',
    md: 'md',
  })

  const { title, description, confirm, cancel } = t(
    'features.adminForm.settings.general.status.incompleteWorkflowModal',
    { returnObjects: true },
  )

  const handleGoToWorkflow = useCallback(() => {
    onClose()
    onNavigateToFix?.()
    navigate(`${ADMINFORM_ROUTE}/${formId}`, {
      state: { ...OPEN_WORKFLOW_TAB_STATE, stepId: firstStepId },
    })
  }, [firstStepId, formId, navigate, onClose, onNavigateToFix])

  return (
    <Modal isOpen={isOpen} onClose={onClose} size={modalSize}>
      <ModalOverlay />
      <ModalContent>
        <ModalCloseButton />
        <ModalHeader color="secondary.700" pr="4rem">
          {title}
        </ModalHeader>
        <ModalBody whiteSpace="pre-wrap">
          <Text textStyle="body-2" color="secondary.500">
            {description}
          </Text>
          <UnorderedList
            textStyle="body-2"
            color="secondary.500"
            mt="0.5rem"
            ml="1.5rem"
          >
            {incompleteStepLabels.map((label) => (
              <ListItem key={label}>{label}</ListItem>
            ))}
          </UnorderedList>
        </ModalBody>
        <ModalFooter>
          <Stack
            direction={{ base: 'column-reverse', md: 'row' }}
            w="100%"
            justify="flex-end"
          >
            <Button variant="clear" colorScheme="secondary" onClick={onClose}>
              {cancel}
            </Button>
            <Button onClick={handleGoToWorkflow}>{confirm}</Button>
          </Stack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}
