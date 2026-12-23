import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'
import { Box, Flex } from '@chakra-ui/react'

import { Language } from 'formsg-shared/types'

import { FEATURE_TOUR_KEY_PREFIX } from '~constants/localStorage'
import { ADMINFORM_RESULTS_SUBROUTE, ADMINFORM_ROUTE } from '~constants/routes'
import { useLocalStorage } from '~hooks/useLocalStorage'
import InlineMessage from '~components/InlineMessage'
import { NavigationPrompt } from '~templates/NavigationPrompt'

import { NavigationSaveGuard } from '~features/admin-form/common/NavigationSaveGuard'
import { useUser } from '~features/user/queries'

import { useIsFormArchivePending } from '../common/archive/useIsFormArchivePending'
import { DirtyModal } from '../common/components/DirtyModal'
import { useAdminForm, useAdminFormCollaborators } from '../common/queries'

import {
  isDirtySelector,
  useDirtyFieldStore,
} from './builder-and-design/useDirtyFieldStore'
import { CreatePageContent } from './common/CreatePageContent'
import { CreatePageSidebar } from './common/CreatePageSidebar'
import { CreatePageSidebarProvider } from './common/CreatePageSidebarContext'
import { OpenFieldListTabOnArrival } from './common/OpenFieldListTabOnArrival'
import { OpenWorkflowTabOnArrival } from './common/OpenWorkflowTabOnArrival'
import { StageFieldOnArrival } from './common/StageFieldOnArrival'
import { FeatureTour } from './featureTour/FeatureTour'
import { useUsesStepLoginRules } from './workflow/hooks/useUsesStepLoginRules'

export const CreatePage = (): JSX.Element => {
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')

  const { hasEditAccess, isLoading: isCollabLoading } =
    useAdminFormCollaborators(formId)
  const navigate = useNavigate()
  const { i18n, t } = useTranslation()
  const { data: adminForm } = useAdminForm()
  const isArchivePending = useIsFormArchivePending(adminForm)

  // Redirect view-only collaborators to results screen.
  useEffect(() => {
    // Always default language key back to English
    i18n.changeLanguage(Language.ENGLISH)

    if (!isCollabLoading && !hasEditAccess)
      navigate(`${ADMINFORM_ROUTE}/${formId}/${ADMINFORM_RESULTS_SUBROUTE}`)
  }, [formId, hasEditAccess, i18n, isCollabLoading, navigate])

  const { user, isLoading } = useUser()
  const localStorageFeatureTourKey = useMemo(() => {
    if (!user?._id) {
      return null
    }
    return `${FEATURE_TOUR_KEY_PREFIX}${user?._id}`
  }, [user?._id])
  const [hasAdminSeenFeatureTour, setHasAdminSeenFeatureTour] =
    useLocalStorage<boolean>(localStorageFeatureTourKey)

  const shouldFeatureTourRender = useMemo(() => {
    return !isLoading && !hasAdminSeenFeatureTour && !isArchivePending
  }, [isLoading, hasAdminSeenFeatureTour, isArchivePending])

  const isDirty = useDirtyFieldStore(isDirtySelector)
  const isStepLoginEnabled = useUsesStepLoginRules()

  return (
    <>
      {isStepLoginEnabled ? (
        <NavigationSaveGuard fallbackDirty={isDirty} />
      ) : (
        <NavigationPrompt when={isDirty} />
      )}
      <CreatePageSidebarProvider>
        <OpenWorkflowTabOnArrival />
        <OpenFieldListTabOnArrival />
        <StageFieldOnArrival />
        <DirtyModal />
        <Flex h="100%" w="100%" direction="column" bg="neutral.200">
          {isArchivePending ? (
            <Box
              px={{ base: '1.5rem', md: '1.75rem', lg: '2rem' }}
              pt={{ base: '1.5rem', lg: '2rem' }}
            >
              <InlineMessage variant="warning" mx="auto" maxW="42.5rem">
                {t('features.adminForm.modals.archivedForm.readOnlyBanner')}
              </InlineMessage>
            </Box>
          ) : null}
          <Flex
            flex={1}
            minH={0}
            w="100%"
            overflow="auto !important"
            direction="row"
            data-testid="create-page-body"
            // `inert` blocks mouse and keyboard on everything inside, which is
            // the only way to freeze a builder full of custom controls at once.
            {...(isArchivePending ? { inert: '' } : {})}
            opacity={isArchivePending ? 0.6 : undefined}
          >
            {shouldFeatureTourRender && (
              <FeatureTour onClose={() => setHasAdminSeenFeatureTour(true)} />
            )}
            <CreatePageSidebar />
            <CreatePageContent />
          </Flex>
        </Flex>
      </CreatePageSidebarProvider>
    </>
  )
}
