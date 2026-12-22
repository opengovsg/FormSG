import { useTranslation } from 'react-i18next'
import { BiDotsVerticalRounded, BiRefresh } from 'react-icons/bi'
import { FiMaximize2 } from 'react-icons/fi'
import { useParams } from 'react-router'
import { Box, MenuButton, Portal, useMenuContext } from '@chakra-ui/react'

import { SubmissionMrfMetadata } from 'formsg-shared/types'

import IconButton from '~components/IconButton'
import Menu from '~components/Menu'

import {
  hasWorkflowSubmission,
  isWorkflowPending,
} from '~features/admin-form/responses/common/utils/mrfSubmissionView'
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
  const { t } = useTranslation()
  const { formId = '' } = useParams()
  // Only while open, so closed menus don't reload on every refresh.
  const { isOpen } = useMenuContext()
  const { data, isLoading, isError, refetch } =
    useGetIndividualDecryptedSubmission({
      formId,
      submissionId,
      enabled: isOpen,
    })

  return (
    <>
      {isError ? (
        <Menu.Item
          icon={<BiRefresh fontSize="1.25rem" />}
          closeOnSelect={false}
          onClick={() => void refetch()}
        >
          {t(
            'features.adminForm.responses.responsesPage.storage.unlockedResponses.responsesTable.rowActions.retry',
          )}
        </Menu.Item>
      ) : null}
      <WorkflowActionsSection
        asMenuItems
        submissionId={submissionId}
        mrf={data?.mrf ?? mrf}
        history={data?.workflowHistory}
        submissionSecretKey={data?.submissionSecretKey}
        stepToken={data?.stepToken}
        isLoading={isLoading || isError}
      />
    </>
  )
}

export const ResponseRowActions = ({
  submissionId,
  responseNumber,
  mrf,
  onView,
}: ResponseRowActionsProps): JSX.Element => {
  const { t } = useTranslation()

  return (
    // Menu clicks would otherwise also open the row.
    <Box mx="-0.25rem" onClick={(event) => event.stopPropagation()}>
      {/* Kept mounted so a pop-up outlives the closed menu. */}
      <Menu isLazy lazyBehavior="keepMounted" placement="bottom-start">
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
          _expanded={{ bg: 'secondary.200' }}
        />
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
            {hasWorkflowSubmission([{ mrf }]) &&
              (isWorkflowPending(mrf) ? (
                <PendingWorkflowActions submissionId={submissionId} mrf={mrf} />
              ) : (
                <WorkflowActionsSection
                  asMenuItems
                  submissionId={submissionId}
                  mrf={mrf}
                  isLoading={false}
                />
              ))}
          </Menu.List>
        </Portal>
      </Menu>
    </Box>
  )
}
