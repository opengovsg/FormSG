import { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { BiStopCircle, BiUndo, BiUser } from 'react-icons/bi'
import { useParams } from 'react-router'
import { Flex, MenuDivider, Text, useDisclosure } from '@chakra-ui/react'

import {
  getWebhookPlatform,
  isSendBackBlockedByWebhook,
  PLUMBER_WEBHOOK_URL_REGEX,
} from 'formsg-shared/constants'
import { FormAuthType, SubmissionMrfMetadata } from 'formsg-shared/types'

import Tooltip from '~components/Tooltip'

import {
  useAdminForm,
  useAdminFormCollaborators,
} from '~features/admin-form/common/queries'
import { isWorkflowPending } from '~features/admin-form/responses/common/utils/mrfSubmissionView'
import { useIsDelightfulDashboard } from '~features/admin-form/responses/hooks'

import { ResponseOverview } from '../IndividualResponsePage/ResponseOverview'

import { AddAssigneeModal } from './AddAssigneeModal'
import { getStepRecipients, WorkflowHistory } from './getStopNotifiedEmails'
import { WORKFLOW_ACTIONS_I18N } from './i18n'
import {
  useAddAssigneesMutation,
  useFixStepMutation,
  useSendBackWorkflowMutation,
  useStopWorkflowMutation,
} from './mutations'
import { RemindButton } from './RemindButton'
import { SendBackModal, SendBackMode } from './SendBackModal'
import { StopWorkflowModal } from './StopWorkflowModal'
import {
  useSendBackAllowedPlatforms,
  useWorkflowActionsGate,
  useWorkflowActionsSendBackGate,
  useWorkflowActionsSendBackMisc,
} from './useWorkflowActionsGate'
import { WorkflowActionTrigger } from './WorkflowActionTrigger'

interface WorkflowActionsSectionProps {
  overview?: ReactNode
  submissionId: string
  mrf: SubmissionMrfMetadata
  history?: WorkflowHistory
  submissionSecretKey?: string
  stepToken?: string
  isLoading: boolean
  /** As menu items, greying out what the buttons would leave out. */
  asMenuItems?: boolean
}

export const WorkflowActionsSection = ({
  overview,
  submissionId,
  mrf,
  history = { submittedSteps: [], workflow: [] },
  submissionSecretKey,
  stepToken,
  isLoading,
  asMenuItems,
}: WorkflowActionsSectionProps): JSX.Element | null => {
  const { t } = useTranslation()
  const { formId = '' } = useParams()
  const isWorkflowActionsOn = useWorkflowActionsGate()
  const isSendBackOn = useWorkflowActionsSendBackGate()
  const { canFixStep, canClearAnswers } = useWorkflowActionsSendBackMisc()
  const allowedPlatforms = useSendBackAllowedPlatforms()
  const isDelightfulDashboard = useIsDelightfulDashboard()
  const { hasEditAccess } = useAdminFormCollaborators(formId)
  const { data: form } = useAdminForm()
  const stopModal = useDisclosure()
  const addAssigneeModal = useDisclosure()
  const sendBackModal = useDisclosure()
  const stopMutation = useStopWorkflowMutation(formId)
  const addAssigneesMutation = useAddAssigneesMutation(formId)
  const sendBackMutation = useSendBackWorkflowMutation(formId)
  const fixStepMutation = useFixStepMutation(formId)
  const events = history.workflowEvents
  const pendingStepNumber = history.submittedSteps.length + 1
  const pendingStepName =
    history.workflow[pendingStepNumber - 1]?.step_name?.trim()
  const pendingStepLabel = `${t(
    `${WORKFLOW_ACTIONS_I18N}.activityLog.stepNumber`,
    {
      stepNumber: pendingStepNumber,
    },
  )}${
    pendingStepName
      ? t(`${WORKFLOW_ACTIONS_I18N}.activityLog.stepNameLabel`, {
          name: pendingStepName,
        })
      : ''
  }`

  const isPending = isWorkflowPending(mrf)
  if (!mrf || (!isPending && !asMenuItems)) {
    return overview ? <ResponseOverview>{overview}</ResponseOverview> : null
  }

  const pendingStepAssignees = getStepRecipients({
    submittedSteps: history.submittedSteps,
    events,
    stepNumber: pendingStepNumber,
  })
  const isFixing = mrf.workflowCurrentStepNumber < history.submittedSteps.length
  const canRemind =
    isPending &&
    isDelightfulDashboard &&
    !isFixing &&
    pendingStepAssignees.length > 0
  const canActOnWorkflow = isPending && isWorkflowActionsOn && hasEditAccess
  const canReassign = canActOnWorkflow && !isFixing && pendingStepNumber > 1
  const canSendBackToStepOne = form?.authType === FormAuthType.NIL
  const isBlockedByWebhook = isSendBackBlockedByWebhook(
    allowedPlatforms,
    form?.webhook?.url,
  )
  const webhookPlatform = getWebhookPlatform(
    allowedPlatforms,
    form?.webhook?.url,
  )
  const webhookWarning = webhookPlatform
    ? t(
        `${WORKFLOW_ACTIONS_I18N}.sendBackModal.${
          PLUMBER_WEBHOOK_URL_REGEX.test(form?.webhook?.url ?? '')
            ? 'plumberWarning'
            : 'webhookWarning'
        }`,
        { platform: webhookPlatform },
      )
    : undefined
  const canSendBack =
    isPending &&
    isSendBackOn &&
    hasEditAccess &&
    pendingStepNumber >= (canSendBackToStepOne ? 2 : 3) &&
    mrf.workflowCurrentStepNumber === history.submittedSteps.length

  if (!asMenuItems && !canRemind && !canActOnWorkflow && !canSendBack)
    return overview ? <ResponseOverview>{overview}</ResponseOverview> : null

  const handleAddAssignees = (emails: string[], remarks?: string) => {
    if (!submissionSecretKey) return
    addAssigneesMutation.mutate(
      {
        submissionId,
        emails,
        remarks,
        submissionSecretKey,
        stepToken,
        expectedStepNumber: pendingStepNumber,
      },
      { onSuccess: addAssigneeModal.onClose },
    )
  }

  const handleSendBack = (
    params: {
      targetStepNumber: number
      remarks?: string
      stepOneRecipientEmail?: string
      clearResponses: boolean
    },
    mode: SendBackMode,
  ) => {
    if (!submissionSecretKey) return
    const variables = {
      submissionId,
      expectedStepNumber: pendingStepNumber,
      submissionSecretKey,
      ...params,
    }
    const options = { onSuccess: sendBackModal.onClose }
    if (mode === 'fixStep') fixStepMutation.mutate(variables, options)
    else sendBackMutation.mutate(variables, options)
  }

  const handleStop = (emails: string[], remarks?: string) =>
    stopMutation.mutate(
      { submissionId, emails, remarks },
      { onSettled: stopModal.onClose },
    )

  const sendBackTrigger = (
    <WorkflowActionTrigger
      asMenuItem={asMenuItems}
      icon={<BiUndo fontSize="1.25rem" />}
      isDisabled={
        !canSendBack || isLoading || !submissionSecretKey || isBlockedByWebhook
      }
      onClick={sendBackModal.onOpen}
    >
      {t(`${WORKFLOW_ACTIONS_I18N}.sendBackButton`)}
    </WorkflowActionTrigger>
  )

  const triggers = (
    <>
      {asMenuItems || canRemind ? (
        <RemindButton
          asMenuItem={asMenuItems}
          isDisabled={!canRemind}
          formId={formId}
          submissionId={submissionId}
          submissionSecretKey={submissionSecretKey}
          stepToken={stepToken}
          recipients={pendingStepAssignees}
        />
      ) : null}
      {isFixing && !asMenuItems ? (
        <Text textStyle="body-2" color="secondary.500" w="100%">
          {t(`${WORKFLOW_ACTIONS_I18N}.fixingStep`, {
            stepNumber: mrf.workflowCurrentStepNumber + 1,
            returnStepNumber: pendingStepNumber,
          })}
        </Text>
      ) : null}
      {(asMenuItems ? isWorkflowActionsOn : canReassign) ? (
        <WorkflowActionTrigger
          asMenuItem={asMenuItems}
          icon={<BiUser fontSize="1.25rem" />}
          isDisabled={!canReassign || isLoading || !submissionSecretKey}
          onClick={addAssigneeModal.onOpen}
        >
          {t(`${WORKFLOW_ACTIONS_I18N}.reassignButton`)}
        </WorkflowActionTrigger>
      ) : null}
      {(asMenuItems ? isSendBackOn : canSendBack) ? (
        // Only where the webhook is why Send back is off. The tooltip's
        // wrapper adds a Tab stop, so it's left out otherwise.
        isBlockedByWebhook && canSendBack ? (
          <Tooltip
            label={t(`${WORKFLOW_ACTIONS_I18N}.sendBackWebhookUnsupported`)}
            shouldWrapChildren
          >
            {sendBackTrigger}
          </Tooltip>
        ) : (
          sendBackTrigger
        )
      ) : null}
      {asMenuItems && isWorkflowActionsOn ? (
        <MenuDivider aria-hidden borderColor="neutral.300" />
      ) : null}
      {(asMenuItems ? isWorkflowActionsOn : canActOnWorkflow) ? (
        <WorkflowActionTrigger
          asMenuItem={asMenuItems}
          icon={<BiStopCircle fontSize="1.25rem" />}
          isDanger
          isDisabled={!canActOnWorkflow || isLoading}
          onClick={stopModal.onOpen}
        >
          {t(`${WORKFLOW_ACTIONS_I18N}.stopButton`)}
        </WorkflowActionTrigger>
      ) : null}
    </>
  )
  const actions = asMenuItems ? (
    triggers
  ) : (
    <Flex gap="0.5rem" wrap="wrap">
      {triggers}
    </Flex>
  )

  return (
    <>
      {overview ? (
        <ResponseOverview actions={actions}>{overview}</ResponseOverview>
      ) : (
        actions
      )}
      <AddAssigneeModal
        isOpen={addAssigneeModal.isOpen}
        onClose={addAssigneeModal.onClose}
        onConfirm={handleAddAssignees}
        isLoading={addAssigneesMutation.isLoading}
        currentAssignees={pendingStepAssignees}
        stepName={pendingStepLabel}
      />
      <SendBackModal
        isOpen={sendBackModal.isOpen && !isBlockedByWebhook}
        onClose={sendBackModal.onClose}
        onConfirm={handleSendBack}
        isLoading={sendBackMutation.isLoading || fixStepMutation.isLoading}
        history={history}
        canSendBackToStepOne={canSendBackToStepOne}
        canFixStep={canFixStep}
        canClearAnswers={canClearAnswers}
        webhookWarning={webhookWarning}
      />
      {canActOnWorkflow && (
        <StopWorkflowModal
          isOpen={stopModal.isOpen}
          onClose={stopModal.onClose}
          onConfirm={handleStop}
          isLoading={stopMutation.isLoading}
        />
      )}
    </>
  )
}
