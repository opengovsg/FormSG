import { useMemo } from 'react'
import { Box, Stack, Text } from '@chakra-ui/react'

import Button from '~components/Button'
import InlineMessage from '~components/InlineMessage'

import { useAdminForm } from '../common/queries'
import {
  AcknowledgementOffPreview,
  EmailMessagePreview,
} from '../settings/components/ScanEmailPreview'
import { useAdminFormSettings } from '../settings/queries'

import {
  buildEmailPreviewCatalog,
  EmailPreviewOption,
} from './emailPreviewCatalog'

interface SharedEmailPreviewArgs {
  enabled: boolean
  snapshot?: EmailPreviewOption[]
  urlSelection: string | null
  snapshotSelection?: string
}

export function useSharedEmailPreview({
  enabled,
  snapshot,
  urlSelection,
  snapshotSelection,
}: SharedEmailPreviewArgs) {
  const loadSaved = enabled && snapshot === undefined
  const form = useAdminForm({ enabled: loadSaved })
  const settings = useAdminFormSettings(undefined, loadSaved)
  const options = useMemo(() => {
    if (snapshot) return snapshot
    if (!form.data || !settings.data) return []
    return buildEmailPreviewCatalog(form.data, settings.data).options
  }, [form.data, settings.data, snapshot])
  const selected =
    options.find((entry) => entry.value === urlSelection) ??
    options.find((entry) => entry.value === snapshotSelection) ??
    options[0]

  let status: 'loading' | 'ready' | 'error' = 'ready'
  if (!snapshot && (!form.data || !settings.data)) {
    status = form.isError || settings.isError ? 'error' : 'loading'
  }
  const retry = () => {
    if (!form.data) void form.refetch()
    if (!settings.data) void settings.refetch()
  }

  return { options, selected, status, retry }
}

export function SharedEmailPreview({
  state,
  onEditSettings,
  showSavedNotice,
}: {
  state: ReturnType<typeof useSharedEmailPreview>
  onEditSettings: () => void
  showSavedNotice: boolean
}) {
  return (
    <Box
      as="section"
      aria-label="Email preview"
      w="100%"
      maxW="48rem"
      mx="auto"
      px={{ base: '1rem', md: '1.5rem' }}
      py="1.5rem"
    >
      {state.status === 'loading' ? (
        <Text role="status" textStyle="body-1">
          Loading email settings…
        </Text>
      ) : state.status === 'error' ? (
        <Stack spacing="1rem" align="flex-start">
          <InlineMessage variant="error" role="alert">
            Email settings could not be loaded.
          </InlineMessage>
          <Button variant="outline" onClick={state.retry}>
            Retry
          </Button>
        </Stack>
      ) : (
        <Stack spacing="1rem">
          {showSavedNotice && (
            <InlineMessage variant="info">
              Showing saved email settings.
            </InlineMessage>
          )}
          {state.selected?.acknowledgementOff ? (
            <AcknowledgementOffPreview />
          ) : state.selected ? (
            <EmailMessagePreview {...state.selected.props} fullPage />
          ) : (
            <Stack spacing="1rem" align="flex-start">
              <Text as="h2" textStyle="h4">
                This form has no emails configured to send
              </Text>
              <Button variant="outline" onClick={onEditSettings}>
                Edit email settings
              </Button>
            </Stack>
          )}
        </Stack>
      )}
    </Box>
  )
}
