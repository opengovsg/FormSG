import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Box, Container, Grid, useDisclosure } from '@chakra-ui/react'

import { ROLLOUT_ANNOUNCEMENT_KEY_PREFIX } from '~constants/localStorage'
import { useLocalStorage } from '~hooks/useLocalStorage'
import InlineMessage from '~components/InlineMessage'

import { RolloutAnnouncementModal } from '~features/rollout-announcement/RolloutAnnouncementModal'
import { useUser } from '~features/user/queries'

import CreateFormModal from './components/CreateFormModal'
import {
  EmptyDefaultWorkspace,
  EmptyNewWorkspace,
} from './components/EmptyWorkspace'
import { WorkspaceFormRows } from './components/WorkspaceFormRow'
import { WorkspaceHeader } from './components/WorkspaceHeader'
import { useWorkspaceContext } from './WorkspaceContext'

/**
 * Dashboard Message
 * TODO: move to growthbook
 *
 * Example usage DASHBOARD_MESSAGE = `Introducing payments! Citizens can now pay for fees and services directly on your form. [Learn more](${GUIDE_PAYMENTS_ENTRY})`
 */
const DASHBOARD_MESSAGE = ``

export const WorkspaceContent = (): JSX.Element => {
  const { isLoading, totalFormsCount, isDefaultWorkspace } =
    useWorkspaceContext()
  const [searchParams, setSearchParams] = useSearchParams()
  // `?create=1&title=` deep link, e.g. handed out by the FormSG MCP server's
  // create_form tool: the secret key must be generated and saved here in the
  // browser, never by the server or the model.
  const [deepLinkTitle, setDeepLinkTitle] = useState(
    () => searchParams.get('title') ?? undefined,
  )
  const createFormModalDisclosure = useDisclosure({
    defaultIsOpen: searchParams.get('create') === '1',
  })
  const { user, isLoading: isUserLoading } = useUser()

  // Strip the deep link params so a refresh doesn't reopen the modal.
  useEffect(() => {
    if (!searchParams.has('create') && !searchParams.has('title')) return
    setSearchParams(
      (params) => {
        params.delete('create')
        params.delete('title')
        return params
      },
      { replace: true },
    )
    // Only on mount: later param changes belong to other features (filters).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const ROLLOUT_ANNOUNCEMENT_KEY = useMemo(
    () => ROLLOUT_ANNOUNCEMENT_KEY_PREFIX + user?._id,
    [user],
  )
  const [hasSeenAnnouncement, setHasSeenAnnouncement] =
    useLocalStorage<boolean>(ROLLOUT_ANNOUNCEMENT_KEY, false)

  const isAnnouncementModalOpen = useMemo(
    () => !isUserLoading && hasSeenAnnouncement === false,
    [isUserLoading, hasSeenAnnouncement],
  )

  return (
    <>
      <CreateFormModal
        isOpen={createFormModalDisclosure.isOpen}
        onClose={() => {
          // The prefill is for the deep-linked open only.
          setDeepLinkTitle(undefined)
          createFormModalDisclosure.onClose()
        }}
        defaultTitle={deepLinkTitle}
      />
      <RolloutAnnouncementModal
        onClose={() => setHasSeenAnnouncement(true)}
        isOpen={isAnnouncementModalOpen}
      />
      {totalFormsCount === 0 && isDefaultWorkspace ? (
        <EmptyDefaultWorkspace
          handleOpenCreateFormModal={createFormModalDisclosure.onOpen}
          isLoading={isLoading}
        />
      ) : (
        <Grid
          bg="neutral.100"
          templateColumns="1fr"
          templateRows="auto 1fr auto"
          minH="100vh"
          templateAreas=" 'header' 'main'"
          overflowY="auto"
        >
          <Container
            gridArea="header"
            maxW="100%"
            borderBottom="1px solid var(--chakra-colors-neutral-300)"
            px={{ base: '2rem', md: '4rem' }}
            py="1rem"
          >
            {isDefaultWorkspace && DASHBOARD_MESSAGE && (
              <InlineMessage
                useMarkdown
                mb="2rem"
                mx="-2rem"
                justifyContent="center"
              >
                {DASHBOARD_MESSAGE}
              </InlineMessage>
            )}
            <WorkspaceHeader
              handleOpenCreateFormModal={createFormModalDisclosure.onOpen}
            />
          </Container>
          {totalFormsCount === 0 && !isDefaultWorkspace ? (
            <EmptyNewWorkspace isLoading={isLoading} />
          ) : (
            <Box gridArea="main">
              <WorkspaceFormRows />
            </Box>
          )}

          <Container pt={{ base: '1rem', md: '1.5rem' }} />
        </Grid>
      )}
    </>
  )
}
