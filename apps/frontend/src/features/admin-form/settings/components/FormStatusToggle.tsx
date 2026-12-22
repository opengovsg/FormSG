import { ReactNode, useCallback, useId } from 'react'
import { useTranslation } from 'react-i18next'
import { useIsMutating } from 'react-query'
import { Link as RouterLink, useParams } from 'react-router'
import { Flex, Skeleton, Stack, Text, useDisclosure } from '@chakra-ui/react'
import { useFeatureIsOn } from '@growthbook/growthbook-react'

import { featureFlags } from 'formsg-shared/constants'
import { FormResponseMode, FormStatus } from 'formsg-shared/types/form/form'
import { findLaterCorppassStepWithoutEsrvcId } from 'formsg-shared/utils/step-login'

import { ADMINFORM_ROUTE } from '~constants/routes'
import InlineMessage from '~components/InlineMessage'
import Link from '~components/Link'
import { Switch } from '~components/Toggle/Switch'

import { useIsFormArchivePending } from '~features/admin-form/common/archive/useIsFormArchivePending'
import { useAdminFormWithId } from '~features/admin-form/common/queries'
import { AuthenticationDraftNotice } from '~features/admin-form/create/common/AuthenticationDraftNotice'
import { OPEN_WORKFLOW_TAB_STATE } from '~features/admin-form/create/common/OpenWorkflowTabOnArrival'
import { useAuthenticationPublishErrors } from '~features/admin-form/create/common/useAuthenticationPublishErrors'
import { useIncompleteWorkflowStepLabels } from '~features/admin-form/create/workflow/hooks/useIncompleteWorkflowStepLabels'

import { useMutateFormSettings } from '../mutations'
import { adminFormSettingsKeys, useAdminFormSettings } from '../queries'

import { EmailModeConvertModal } from './EmailModeConvertModal'
import { FormStatusLoadError } from './FormStatusLoadError'
import { IncompleteWorkflowModal } from './IncompleteWorkflowModal'
import { SecretKeyActivationModal } from './SecretKeyActivationModal'
import { isEsrvcidRequired } from './utils'

export const FormStatusBanner = ({
  isFormPublic,
  children,
  id,
}: {
  isFormPublic: boolean
  children?: ReactNode
  id?: string
}) => {
  const { t } = useTranslation()
  return (
    <Flex
      bg={isFormPublic ? 'success.100' : 'danger.200'}
      py="1rem"
      px="1.125rem"
      justify="space-between"
    >
      <Text textStyle="subhead-1" id={id} data-testid="form-status">
        {t('features.adminForm.settings.general.status.description.prefix')}
        <b>
          {t(
            `features.adminForm.settings.general.status.description.${isFormPublic ? 'open' : 'closed'}`,
          )}
        </b>
        {t('features.adminForm.settings.general.status.description.suffix')}
      </Text>
      {children}
    </Flex>
  )
}

interface FormStatusToggleProps {
  formId?: string
  source?: 'Settings' | 'Share'
  onNavigateToFix?: () => void
}

export const FormStatusToggle = ({
  formId: explicitFormId,
  source = 'Settings',
  onNavigateToFix,
}: FormStatusToggleProps): JSX.Element => {
  const { formId: routeFormId } = useParams()
  const formId = explicitFormId ?? routeFormId
  if (!formId) throw new Error('No formId provided to FormStatusToggle')
  const statusId = useId()
  const noticeId = useId()
  const { t } = useTranslation()
  const formQuery = useAdminFormWithId(formId)
  const settingsQuery = useAdminFormSettings(formId)
  const { data: adminForm, isLoading: isLoadingForm } = formQuery
  const { data: formSettings, isLoading: isLoadingFormSettings } = settingsQuery

  const { status, responseMode, authType, esrvcId } = formSettings ?? {}

  // Forms never asked at creation (made before the question existed, or
  // through the MRF cutover escape hatch) are asked when opened.
  const askFormOrigin =
    useFeatureIsOn(featureFlags.enablePaperTrackingSetUpPage) &&
    !adminForm?.metadata?.formOrigins?.value.length

  const secretKeyActivationModalProps = useDisclosure()
  const { onOpen: onOpenActivationModal } = secretKeyActivationModalProps

  const isArchivePending = useIsFormArchivePending(adminForm)
  const isFormPublic = status === FormStatus.Public && !isArchivePending
  const needsFormServiceId =
    !isFormPublic && authType && isEsrvcidRequired(authType) && !esrvcId
  const stepMissingServiceId =
    !isFormPublic &&
    adminForm?.responseMode === FormResponseMode.Multirespondent
      ? findLaterCorppassStepWithoutEsrvcId(adminForm.workflow)
      : undefined
  const { mutateFormStatus, mutateFormOrigins } = useMutateFormSettings(formId)
  const isSaving = useIsMutating(adminFormSettingsKeys.status(formId)) > 0

  const handleToggleStatus = useCallback(() => {
    if (!status || isLoadingFormSettings || isSaving) return

    const nextStatus =
      status === FormStatus.Public ? FormStatus.Private : FormStatus.Public

    if (
      nextStatus === FormStatus.Public &&
      (responseMode === FormResponseMode.Encrypt ||
        responseMode === FormResponseMode.Multirespondent)
    ) {
      return onOpenActivationModal()
    }

    return mutateFormStatus.mutate(nextStatus)
  }, [
    isLoadingFormSettings,
    isSaving,
    mutateFormStatus,
    onOpenActivationModal,
    responseMode,
    status,
  ])

  const isForceConvertFromEmailToStorage =
    adminForm?.responseMode === FormResponseMode.Email &&
    adminForm.isForceConvertToStorageMode
  const emailModeConvertModalProps = useDisclosure()
  const { onOpen: onOpenEmailModeConvertModal } = emailModeConvertModalProps

  const incompleteWorkflowModalProps = useDisclosure()
  const { onOpen: onOpenIncompleteWorkflowModal } = incompleteWorkflowModalProps
  const { labels: incompleteStepLabels, firstStepId } =
    useIncompleteWorkflowStepLabels(adminForm)
  const {
    messages: authenticationPublishErrors,
    firstStepId: authenticationStepId,
  } = useAuthenticationPublishErrors(adminForm)
  const activationRequirements = []
  if (needsFormServiceId)
    activationRequirements.push(
      t('features.adminForm.settings.general.status.supplySingpassEServiceId'),
    )
  if (stepMissingServiceId)
    activationRequirements.push(
      t('features.adminForm.settings.general.status.supplyStepEServiceIds'),
    )
  const hasAuthenticationErrors = authenticationPublishErrors.length > 0
  const isWorkflow =
    adminForm?.responseMode === FormResponseMode.Multirespondent
  const hasBlockers =
    activationRequirements.length > 0 || hasAuthenticationErrors

  const onFormToggleStatusClick = useCallback(() => {
    if (!isFormPublic && authenticationPublishErrors.length > 0) return
    if (!isFormPublic && incompleteStepLabels.length > 0) {
      return onOpenIncompleteWorkflowModal()
    }
    if (!isFormPublic && isForceConvertFromEmailToStorage) {
      return onOpenEmailModeConvertModal()
    }
    return handleToggleStatus()
  }, [
    handleToggleStatus,
    incompleteStepLabels.length,
    authenticationPublishErrors.length,
    isForceConvertFromEmailToStorage,
    isFormPublic,
    onOpenEmailModeConvertModal,
    onOpenIncompleteWorkflowModal,
  ])

  // A failed settings request must never enable editing from partial data.
  // The admin form can still tell the admin whether responses are open.
  if (settingsQuery.isError || formQuery.isError) {
    const confirmedStatus = adminForm?.status ?? status
    return (
      <Stack>
        {confirmedStatus && (
          <FormStatusBanner
            isFormPublic={confirmedStatus === FormStatus.Public}
          />
        )}
        <FormStatusLoadError
          isFetching={settingsQuery.isFetching || formQuery.isFetching}
          onRetry={() => {
            if (settingsQuery.isError) void settingsQuery.refetch()
            if (formQuery.isError) void formQuery.refetch()
          }}
        />
      </Stack>
    )
  }

  return (
    <Skeleton isLoaded={!isLoadingFormSettings && !isLoadingForm && !!status}>
      <Stack>
        {emailModeConvertModalProps.isOpen &&
          isForceConvertFromEmailToStorage &&
          formSettings && (
            <EmailModeConvertModal
              {...emailModeConvertModalProps}
              formTitle={formSettings.title}
              formId={formId}
            />
          )}
        <IncompleteWorkflowModal
          {...incompleteWorkflowModalProps}
          formId={formId}
          incompleteStepLabels={incompleteStepLabels}
          firstStepId={firstStepId}
          onNavigateToFix={onNavigateToFix}
        />
        {secretKeyActivationModalProps.isOpen &&
          (formSettings?.responseMode === FormResponseMode.Encrypt ||
            formSettings?.responseMode ===
              FormResponseMode.Multirespondent) && (
            <SecretKeyActivationModal
              formId={formId}
              source={source}
              isSaving={isSaving}
              isSavingOrigin={mutateFormOrigins.isLoading}
              onActivate={(onSuccess) =>
                mutateFormStatus.mutate(FormStatus.Public, { onSuccess })
              }
              onSaveOrigin={(origin, onSuccess) =>
                mutateFormOrigins.mutate(origin, { onSuccess })
              }
              {...secretKeyActivationModalProps}
              publicKey={formSettings.publicKey}
              askFormOrigin={askFormOrigin}
            />
          )}
        <FormStatusBanner isFormPublic={isFormPublic} id={statusId}>
          <Switch
            isDisabled={
              !adminForm ||
              !status ||
              isSaving ||
              hasBlockers ||
              isArchivePending
            }
            aria-label={t(
              'features.adminForm.settings.general.status.ariaLabel',
            )}
            aria-describedby={[statusId, hasBlockers ? noticeId : '']
              .filter(Boolean)
              .join(' ')}
            isLoading={isSaving}
            isChecked={isFormPublic}
            onChange={onFormToggleStatusClick}
          />
        </FormStatusBanner>
        {mutateFormStatus.isError && (
          <InlineMessage role="alert" variant="error">
            {mutateFormStatus.error?.message ||
              t('features.adminForm.settings.general.status.saveFailed')}
          </InlineMessage>
        )}
        {/* Every reason the form can't be opened yet sits in this one notice. */}
        <AuthenticationDraftNotice
          id={noticeId}
          errors={authenticationPublishErrors}
          activationRequirements={activationRequirements}
          mb={0}
        >
          {source === 'Share' &&
            (needsFormServiceId ||
              (hasAuthenticationErrors && !isWorkflow)) && (
              <Link
                as={RouterLink}
                display="block"
                mt="0.25rem"
                to={`${ADMINFORM_ROUTE}/${formId}/settings/singpass`}
                onClick={onNavigateToFix}
              >
                {t('features.adminForm.settings.general.status.fixSettings')}
              </Link>
            )}
          {source === 'Share' &&
            (stepMissingServiceId ||
              (hasAuthenticationErrors && isWorkflow)) && (
              <Link
                as={RouterLink}
                display="block"
                mt="0.25rem"
                to={`${ADMINFORM_ROUTE}/${formId}`}
                state={{
                  ...OPEN_WORKFLOW_TAB_STATE,
                  stepId: stepMissingServiceId?._id ?? authenticationStepId,
                }}
                onClick={onNavigateToFix}
              >
                {t('features.adminForm.settings.general.status.fixWorkflow')}
              </Link>
            )}
        </AuthenticationDraftNotice>
      </Stack>
    </Skeleton>
  )
}
