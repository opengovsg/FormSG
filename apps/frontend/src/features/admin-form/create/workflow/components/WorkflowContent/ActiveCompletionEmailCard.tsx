import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Divider, Stack, Text } from '@chakra-ui/react'
import { isEqual } from 'lodash'

import { MultirespondentFormSettings } from 'formsg-shared/types/form'

import InlineMessage from '~components/InlineMessage'

import { SaveActionGroup } from '~features/admin-form/create/logic/components/LogicContent/EditLogicBlock/EditCondition'
import {
  completionSources,
  useCompletionEmailValidator,
} from '~features/admin-form/settings/components/completionRecipients'
import { CompletionRecipientPicker } from '~features/admin-form/settings/components/ScanEmailEditors'
import { useMutateFormSettings } from '~features/admin-form/settings/mutations'

import {
  cancelPendingSwitchSelector,
  completeSaveSelector,
  dismissCompletedStepSelector,
  pendingSwitchToSelector,
  setGuidedWrapUpSelector,
  setToInactiveSelector,
  useAdminWorkflowStore,
} from '../../adminWorkflowStore'
import { useIsGuidedEmailCard } from '../../hooks/useIsGuidedEmailCard'
import { useWorkflowSurfaces } from '../../hooks/useWorkflowSurfaces'
import { GuidedWrapUp } from '../../types'
import { GuidedSecondaryAction } from '../../utils/guidedStepPolicy'
import { SpotlightGroup } from '../Spotlight'

import { EditStepBlockContainer } from './EditStepBlock/EditStepBlockContainer'
import { GuidedActionGroup } from './EditStepBlock/GuidedActionGroup'
import { CompletionEmailLabel } from './CompletionEmailLabel'

export interface ActiveCompletionEmailCardProps {
  settings: MultirespondentFormSettings
  isDisabled: boolean
}

export const ActiveCompletionEmailCard = ({
  settings,
  isDisabled,
}: ActiveCompletionEmailCardProps): JSX.Element => {
  const { t } = useTranslation()
  const { cardRadius, activeCardBg, activeCardBorderWidth, activeCardShadow } =
    useWorkflowSurfaces()
  const setToInactive = useAdminWorkflowStore(setToInactiveSelector)
  const pendingSwitchTo = useAdminWorkflowStore(pendingSwitchToSelector)
  const completeSave = useAdminWorkflowStore(completeSaveSelector)
  const cancelPendingSwitch = useAdminWorkflowStore(cancelPendingSwitchSelector)
  const dismissCompletedStep = useAdminWorkflowStore(
    dismissCompletedStepSelector,
  )
  const setGuidedWrapUp = useAdminWorkflowStore(setGuidedWrapUpSelector)
  const isGuidedEntry = useIsGuidedEmailCard()

  const isGuided = isGuidedEntry && !isDisabled

  const saved = completionSources(settings)
  const [draft, setDraft] = useState<typeof saved>()
  const current = draft ?? saved
  const validateEmails = useCompletionEmailValidator()
  const { mutateMrfEmailNotifications } = useMutateFormSettings()
  const isLoading = mutateMrfEmailNotifications.isLoading

  const wrapperRef = useRef<HTMLDivElement | null>(null)

  useLayoutEffect(() => {
    wrapperRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [])

  const isDirty = !isEqual(current, saved)

  const handleSaved = useCallback(() => {
    setGuidedWrapUp(GuidedWrapUp.EmailSaved)
    dismissCompletedStep()
    completeSave()
  }, [setGuidedWrapUp, dismissCompletedStep, completeSave])

  const handleSubmit = () => {
    if (validateEmails(current.emails)) {
      cancelPendingSwitch()
      return
    }
    if (!isDirty) {
      handleSaved()
      return
    }
    mutateMrfEmailNotifications.mutate(
      {
        emails: current.emails,
        stepsToNotify: current.workflowSteps ?? [],
        stepOneEmailNotificationFieldId: current.emailFields[0] ?? '',
      },
      { onSuccess: handleSaved, onError: cancelPendingSwitch },
    )
  }
  const picker = (
    <CompletionRecipientPicker
      current={current}
      onChange={setDraft}
      isDisabled={isDisabled || isLoading}
    />
  )

  const hasSubmittedForPendingSwitch = useRef(false)

  useEffect(() => {
    if (pendingSwitchTo === null) {
      hasSubmittedForPendingSwitch.current = false
      return
    }

    if (isLoading || hasSubmittedForPendingSwitch.current) return

    if (isDisabled || !isDirty) {
      completeSave()
      return
    }

    hasSubmittedForPendingSwitch.current = true
    handleSubmit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingSwitchTo])

  if (isGuided) {
    return (
      <Stack
        ref={wrapperRef}
        py="2rem"
        spacing="0"
        pos="relative"
        zIndex={1}
        borderRadius={cardRadius}
        bg="white"
        border="1px solid"
        borderColor="secondary.200"
        transitionProperty="common"
        transitionDuration="normal"
      >
        <Box pb="1.5rem">
          <EditStepBlockContainer>
            <CompletionEmailLabel />
            <Text textStyle="body-1" textColor="secondary.700">
              {t(
                'features.adminForm.settings.emailNotifications.section.mrf.selectRecipientWorkflow',
              )}
            </Text>
          </EditStepBlockContainer>
        </Box>
        <Divider />
        <SpotlightGroup activeIndex={0}>
          <EditStepBlockContainer>{picker}</EditStepBlockContainer>
        </SpotlightGroup>
        <Box pt="1.5rem">
          <GuidedActionGroup
            secondaryAction={GuidedSecondaryAction.Cancel}
            isOnLastSection
            isLoading={isLoading}
            onCancel={setToInactive}
            onDone={handleSubmit}
          />
        </Box>
      </Stack>
    )
  }

  return (
    <Stack
      ref={wrapperRef}
      py="2rem"
      spacing="1.5rem"
      pos="relative"
      zIndex={1}
      borderRadius={cardRadius}
      bg={activeCardBg}
      border={`${activeCardBorderWidth} solid`}
      borderColor="primary.500"
      boxShadow={activeCardShadow}
      transitionProperty="common"
      transitionDuration="normal"
    >
      <EditStepBlockContainer>
        <CompletionEmailLabel />
      </EditStepBlockContainer>
      <Divider />
      {isDisabled ? (
        <EditStepBlockContainer>
          <InlineMessage variant="info">
            {t(
              'features.adminForm.settings.emailNotifications.header.closeFormFirst',
            )}
          </InlineMessage>
        </EditStepBlockContainer>
      ) : null}
      <EditStepBlockContainer>
        <Text textStyle="body-1" textColor="secondary.700">
          {t(
            'features.adminForm.settings.emailNotifications.section.mrf.selectRecipientWorkflow',
          )}
        </Text>
        {picker}
      </EditStepBlockContainer>
      <Divider />
      <SaveActionGroup
        isLoading={isLoading}
        isSubmitDisabled={isDisabled}
        handleSubmit={handleSubmit}
        handleCancel={setToInactive}
        submitButtonLabel={undefined}
        ariaLabelName="completion email"
      />
    </Stack>
  )
}
