import { useTranslation } from 'react-i18next'
import { BiDotsVerticalRounded } from 'react-icons/bi'
import { FiMaximize2 } from 'react-icons/fi'
import { useParams } from 'react-router'
import { Box, MenuButton, Portal } from '@chakra-ui/react'

import { SubmissionMrfMetadata, WorkflowStatus } from 'formsg-shared/types'

import IconButton from '~components/IconButton'
import Menu from '~components/Menu'
import Tooltip from '~components/Tooltip'

import { hasWorkflowSubmission } from '~features/admin-form/responses/common/utils/mrfSubmissionView'
import { useGetIndividualDecryptedSubmission } from '~features/admin-form/responses/IndividualResponsePage/queries'
import { WorkflowActionsSection } from '~features/admin-form/responses/workflowActions'

interface ResponseRowActionsProps {
  submissionId: string
  responseNumber: number
  mrf: SubmissionMrfMetadata
  onView: () => void
}

const PendingWorkflowActions = ({
  submissionId,
  mrf,
}: Pick<ResponseRowActionsProps, 'submissionId' | 'mrf'>) => {
  const { formId = '' } = useParams()
  const { data, isLoading, isError } = useGetIndividualDecryptedSubmission({
    formId,
    submissionId,
  })

  return (
    <WorkflowActionsSection
      asMenuItems
      submissionId={submissionId}
      mrf={data?.mrf ?? mrf}
      history={data?.workflowHistory}
      submissionSecretKey={data?.submissionSecretKey}
      stepToken={data?.stepToken}
      isLoading={isLoading || isError}
    />
  )
}

export const ResponseRowActions = ({
  submissionId,
  responseNumber,
  mrf,
  onView,
}: ResponseRowActionsProps): JSX.Element => {
  const { t } = useTranslation()
  const isWorkflowPending =
    !mrf?.stoppedAt && mrf?.workflowStatus === WorkflowStatus.PENDING

  return (
    // Menu clicks would otherwise also open the row.
    <Box mx="-0.25rem" onClick={(event) => event.stopPropagation()}>
      {/* Kept mounted so a pop-up outlives the closed menu. */}
      <Menu isLazy lazyBehavior="keepMounted" placement="bottom-start">
        <Tooltip label={t('features.common.moreOptions')} placement="top">
          <MenuButton
            as={IconButton}
            variant="clear"
            colorScheme="secondary"
            size="sm"
            minW="2rem"
            aria-label={t(
              'features.adminForm.responses.responsesPage.storage.unlockedResponses.responsesTable.rowActions.menuButton',
              { responseNumber },
            )}
            icon={<BiDotsVerticalRounded />}
            color="secondary.300"
            _hover={{ bg: 'secondary.200' }}
            _groupHover={{ color: 'secondary.500' }}
            _expanded={{ bg: 'secondary.200', color: 'secondary.500' }}
          />
        </Tooltip>
        <Portal>
          <Menu.List>
            <Menu.Item
              icon={<FiMaximize2 fontSize="1.25rem" />}
              onClick={onView}
            >
              {t(
                'features.adminForm.responses.responsesPage.storage.unlockedResponses.responsesTable.rowActions.view',
              )}
            </Menu.Item>
            {!hasWorkflowSubmission([{ mrf }]) ? null : isWorkflowPending ? (
              <PendingWorkflowActions submissionId={submissionId} mrf={mrf} />
            ) : (
              <WorkflowActionsSection
                asMenuItems
                submissionId={submissionId}
                mrf={mrf}
                isLoading={false}
              />
            )}
          </Menu.List>
        </Portal>
      </Menu>
    </Box>
  )
}
