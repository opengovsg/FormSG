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
  useDisclosure,
} from '@chakra-ui/react'
import { useFeatureIsOn } from '@growthbook/growthbook-react'

import { featureFlags } from 'formsg-shared/constants'

import Button from '~components/Button'
import { ModalCloseButton } from '~components/Modal'
import Toggle from '~components/Toggle'

import { useAdminFormWorkflow } from '../../hooks/useAdminFormWorkflow'
import { useGuidedSetupPreference } from '../../hooks/useGuidedSetupPreference'

const WORKFLOW_I18N_PREFIX = 'features.adminForm.sidebar.workflow'
const SKIP_I18N_PREFIX = `${WORKFLOW_I18N_PREFIX}.skipGuidance`

export const GuidedSetupToggle = (): JSX.Element | null => {
  const { t } = useTranslation()
  const { isOpen, onOpen, onClose } = useDisclosure()
  const { isGuidedSetup, setGuidedSetup } = useGuidedSetupPreference()
  const { formWorkflow } = useAdminFormWorkflow()
  const offersGuidedSetup = useFeatureIsOn(featureFlags.mrfGuidedMode)

  const modalSize = useBreakpointValue({ base: 'mobile', md: 'md' })

  const hasSteps = (formWorkflow?.length ?? 0) > 0

  const handleChange = () => {
    if (isGuidedSetup) {
      onOpen()
      return
    }
    setGuidedSetup(true)
  }

  const handleConfirm = () => {
    setGuidedSetup(false)
    onClose()
  }

  const label = t(`${WORKFLOW_I18N_PREFIX}.guidedMode.label`)

  if (!offersGuidedSetup) return null

  return (
    <>
      <Toggle
        isChecked={isGuidedSetup}
        onChange={handleChange}
        label={label}
        betaBadge
      />

      <Modal isOpen={isOpen} onClose={onClose} size={modalSize}>
        <ModalOverlay />
        <ModalContent>
          <ModalCloseButton />
          <ModalHeader color="secondary.700">
            {t(`${SKIP_I18N_PREFIX}.modal.title`)}
          </ModalHeader>
          <ModalBody>
            <Text textStyle="body-2" color="secondary.500">
              {t(
                hasSteps
                  ? `${SKIP_I18N_PREFIX}.modal.bodyWithSteps`
                  : `${SKIP_I18N_PREFIX}.modal.bodyWithoutSteps`,
              )}
            </Text>
          </ModalBody>
          <ModalFooter>
            <Stack
              direction={{ base: 'column-reverse', md: 'row' }}
              w="100%"
              justify="flex-end"
            >
              <Button variant="clear" colorScheme="secondary" onClick={onClose}>
                {t(`${SKIP_I18N_PREFIX}.modal.cancel`)}
              </Button>
              <Button onClick={handleConfirm}>
                {t(`${SKIP_I18N_PREFIX}.modal.confirm`)}
              </Button>
            </Stack>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  )
}
