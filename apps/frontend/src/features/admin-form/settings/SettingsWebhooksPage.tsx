import { useTranslation } from 'react-i18next'
import { Divider, Skeleton, Text } from '@chakra-ui/react'

import { PlumberTile } from '~features/admin-form/create/integration/CreatePageIntegrationTab'

import { CategoryHeader } from './components/CategoryHeader'
import { TablesPrefillSection, TablesSection } from './components/TablesSection'
import { WebhooksSection } from './components/WebhooksSection'
import { WebhooksErrorMsg } from './components/WebhooksSection/WebhooksErrorMsg'
import { useIntegrationsFlags } from './hooks/useIntegrationsFlags'
import { useIsTablesOn } from './hooks/useIsTablesOn'
import { useAdminFormSettings } from './queries'

export const SettingsWebhooksPage = (): JSX.Element => {
  const { t } = useTranslation()
  const { isLoading, isError, isRefetching, refetch } = useAdminFormSettings()

  const { isPlumberInSettings, isIntegrationsTab } = useIntegrationsFlags()
  const isTablesOn = useIsTablesOn()

  if (isError) {
    return <WebhooksErrorMsg onRetry={refetch} isRetrying={isRefetching} />
  }

  const otherIntegrations = (
    <>
      {isPlumberInSettings ? (
        <>
          <Divider my="2.5rem" />
          <Text as="h3" textStyle="subhead-1" color="secondary.700">
            {t('features.adminForm.settings.webhooks.otherTools')}
          </Text>
          <PlumberTile
            mt="0.75rem"
            target="_blank"
            rel="noopener noreferrer"
            hasArrow={false}
            _hover={{ bg: 'primary.100' }}
            _active={{ bg: 'primary.200' }}
            _focusVisible={{
              outline: 'none',
              boxShadow: '0 0 0 2px var(--chakra-colors-primary-500)',
            }}
          />
        </>
      ) : null}
    </>
  )

  return (
    <Skeleton isLoaded={!isLoading}>
      <CategoryHeader>
        {isIntegrationsTab || isTablesOn
          ? t('features.adminForm.settings.webhooks.integrationsTitle')
          : t('features.adminForm.settings.webhooks.title')}
      </CategoryHeader>
      <WebhooksSection />
      {isTablesOn && (
        <>
          <TablesSection />
          <TablesPrefillSection />
        </>
      )}
      {otherIntegrations}
    </Skeleton>
  )
}
