import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Flex, Stack, Text, useDisclosure } from '@chakra-ui/react'
import { useFeatureIsOn } from '@growthbook/growthbook-react'

import { featureFlags } from 'formsg-shared/constants'

import Button from '~components/Button'
import Tooltip from '~components/Tooltip'

import {
  setToCreatingSelector,
  showWelcomeCardSelector,
  useAdminWorkflowStore,
} from '../adminWorkflowStore'
import { useAdminFormWorkflow } from '../hooks/useAdminFormWorkflow'
import { useGuidedSetupPreference } from '../hooks/useGuidedSetupPreference'
import { useGuidedSetupTaught } from '../hooks/useGuidedSetupTaught'
import { useIsWorkflowEditBlocked } from '../hooks/useIsWorkflowEditBlocked'

import { CloseFormToEditModal } from './CloseFormToEditModal'
import {
  FormToWorkflowIllustration,
  ILLUSTRATION_MAX_W,
} from './FormToWorkflowIllustration'

const INTRO_I18N_PREFIX = 'features.adminForm.sidebar.workflow.intro'

export const INTRO_ILLUSTRATION_TEST_ID = 'workflow-intro-illustration'

export const EmptyWorkflow = (): JSX.Element => {
  const { t } = useTranslation()
  const setToCreating = useAdminWorkflowStore(setToCreatingSelector)
  const { isGuidedSetup, setGuidedSetup } = useGuidedSetupPreference()
  const showWelcomeCard = useAdminWorkflowStore(showWelcomeCardSelector)
  const [isIllustrationHovered, setIsIllustrationHovered] = useState(false)
  const isEditBlocked = useIsWorkflowEditBlocked()
  const closeFormModal = useDisclosure()
  const offersGuidedSetup = useFeatureIsOn(featureFlags.mrfGuidedMode)
  const { isPaymentEnabled } = useAdminFormWorkflow()
  const { hasBeenTaught } = useGuidedSetupTaught()

  const beginSetup = (nextIsGuidedSetup: boolean) => {
    if (nextIsGuidedSetup && !hasBeenTaught) {
      showWelcomeCard()
      return
    }
    setToCreating()
  }

  const unlessEditBlocked = (start: () => void) => () => {
    if (isEditBlocked) {
      closeFormModal.onOpen()
      return
    }
    start()
  }

  const createWorkflow = unlessEditBlocked(() => beginSetup(isGuidedSetup))

  const chooseSetup = (nextIsGuidedSetup: boolean) =>
    unlessEditBlocked(() => {
      setGuidedSetup(nextIsGuidedSetup)
      beginSetup(nextIsGuidedSetup)
    })

  const paymentBlockedLabel = isPaymentEnabled
    ? t('features.adminForm.sidebar.workflow.paymentEnabledNoSteps')
    : undefined

  return (
    <Flex
      textAlign="center"
      flexDir="column"
      align="center"
      color="secondary.500"
      pt={{ base: '0.5rem', md: '2.75rem' }}
    >
      <CloseFormToEditModal
        isOpen={closeFormModal.isOpen}
        onClose={closeFormModal.onClose}
      />
      <Text textStyle="h2" as="h2">
        {t(`${INTRO_I18N_PREFIX}.header`)}
      </Text>
      <Text textStyle="body-1" mt="1rem">
        {t(`${INTRO_I18N_PREFIX}.subheader`)}
      </Text>
      <Tooltip
        label={paymentBlockedLabel}
        shouldWrapChildren={isPaymentEnabled}
      >
        {offersGuidedSetup ? (
          <Stack
            direction={{ base: 'column', md: 'row' }}
            spacing="0.75rem"
            my="2.5rem"
            justify="center"
          >
            <Button onClick={chooseSetup(true)} isDisabled={isPaymentEnabled}>
              {t(`${INTRO_I18N_PREFIX}.guided`)}
            </Button>
            <Button
              variant="outline"
              onClick={chooseSetup(false)}
              isDisabled={isPaymentEnabled}
            >
              {t(`${INTRO_I18N_PREFIX}.manual`)}
            </Button>
          </Stack>
        ) : (
          <Box my="2.5rem">
            <Button onClick={createWorkflow} isDisabled={isPaymentEnabled}>
              {t(`${INTRO_I18N_PREFIX}.cta`)}
            </Button>
          </Box>
        )}
      </Tooltip>
      <Box
        data-testid={INTRO_ILLUSTRATION_TEST_ID}
        w="100%"
        maxW={ILLUSTRATION_MAX_W}
        onMouseEnter={() => setIsIllustrationHovered(true)}
        onMouseLeave={() => setIsIllustrationHovered(false)}
      >
        <FormToWorkflowIllustration showWorkflow={isIllustrationHovered} />
      </Box>
    </Flex>
  )
}
