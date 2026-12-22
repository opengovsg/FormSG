import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BiLinkExternal } from 'react-icons/bi'
import { Box, Divider, Skeleton, Stack, Text } from '@chakra-ui/react'
import { formatInTimeZone } from 'date-fns-tz'

import { TablesConnectionDto } from 'formsg-shared/types'

import { HttpError } from '~services/ApiService'
import Button from '~components/Button'
import InlineMessage from '~components/InlineMessage'

import { useDisconnectTables } from '../../mutations'
import { useTablesConnection } from '../../queries'

import { DisconnectTablesModal } from './DisconnectTablesModal'

type Connected = Extract<TablesConnectionDto, { status: 'connected' }>

const HEADING_ID = 'tables-connection'

const formatDate = (date: string) =>
  formatInTimeZone(date, 'Asia/Singapore', 'd MMM yyyy, h:mm a')

export const TablesSection = (): JSX.Element | null => {
  const { t } = useTranslation()
  const {
    data: connection,
    error,
    isError,
    isFetching,
    refetch,
  } = useTablesConnection()
  const disconnect = useDisconnectTables()
  // Kept while the dialog is open, so that it still names the database after
  // the form is disconnected.
  const [toDisconnect, setToDisconnect] = useState<Connected>()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const sectionRef = useRef<HTMLDivElement>(null)
  const disconnectButtonRef = useRef<HTMLButtonElement>(null)

  // Tables was turned off since the form was loaded.
  if (error instanceof HttpError && error.code === 404) return null

  const connectButton = connection?.connectUrl ? (
    <Button
      as="a"
      href={connection.connectUrl}
      target="_blank"
      rel="noopener noreferrer"
      rightIcon={<BiLinkExternal fontSize="1.25rem" />}
      aria-label={t(
        'features.adminForm.settings.webhooks.tables.connectAriaLabel',
      )}
    >
      {t('features.adminForm.settings.webhooks.tables.connect')}
    </Button>
  ) : (
    <InlineMessage>
      <Text>
        {connection?.takesPayments
          ? t(
              'features.adminForm.settings.webhooks.tables.paymentsNotConnected',
            )
          : t('features.adminForm.settings.webhooks.tables.cannotConnect')}
      </Text>
    </InlineMessage>
  )

  const renderConnection = () => {
    // What was read before is still shown if reading it again fails.
    if (!connection) {
      return isError ? (
        <Stack spacing="1rem" align="flex-start">
          <InlineMessage variant="error" role="alert">
            <Text>
              {t('features.adminForm.settings.webhooks.tables.loadError')}
            </Text>
          </InlineMessage>
          <Button
            variant="outline"
            isLoading={isFetching}
            onClick={() => void refetch()}
          >
            {t('features.adminForm.settings.webhooks.tables.tryAgain')}
          </Button>
        </Stack>
      ) : (
        <Skeleton
          h="6rem"
          role="status"
          aria-label={t('features.adminForm.settings.webhooks.tables.loading')}
        />
      )
    }
    switch (connection.status) {
      case 'none':
        return (
          <Stack spacing="1.5rem" align="flex-start">
            <Text textStyle="body-2" color="secondary.500">
              {t('features.adminForm.settings.webhooks.tables.description')}
            </Text>
            {connectButton}
          </Stack>
        )
      case 'disconnected':
        return (
          <Stack spacing="1.5rem" align="flex-start">
            <InlineMessage>
              <Text overflowWrap="anywhere">
                {t('features.adminForm.settings.webhooks.tables.disconnected', {
                  database: connection.databaseName,
                  date: formatDate(connection.disconnectedAt),
                })}
              </Text>
            </InlineMessage>
            {!connection.isTablesTold && (
              <InlineMessage variant="warning">
                <Text>
                  {t(
                    'features.adminForm.settings.webhooks.tables.tablesNotTold',
                  )}
                </Text>
              </InlineMessage>
            )}
            {connectButton}
          </Stack>
        )
      case 'connected':
        return (
          <Stack spacing="1.5rem" align="flex-start">
            {connection.takesPayments && (
              <InlineMessage variant="warning">
                <Text>
                  {t(
                    'features.adminForm.settings.webhooks.tables.paymentsConnected',
                  )}
                </Text>
              </InlineMessage>
            )}
            <Stack as="dl" spacing="1rem">
              {[
                {
                  label: t(
                    'features.adminForm.settings.webhooks.tables.databaseLabel',
                  ),
                  value: connection.databaseName,
                },
                {
                  label: t(
                    'features.adminForm.settings.webhooks.tables.connectedByLabel',
                  ),
                  value: connection.connectedBy,
                },
                {
                  label: t(
                    'features.adminForm.settings.webhooks.tables.connectedAtLabel',
                  ),
                  value: formatDate(connection.connectedAt),
                },
              ].map(({ label, value }) => (
                <Box key={label}>
                  <Text as="dt" textStyle="subhead-1" color="secondary.700">
                    {label}
                  </Text>
                  <Text
                    as="dd"
                    textStyle="body-1"
                    color="secondary.500"
                    overflowWrap="anywhere"
                  >
                    {value}
                  </Text>
                </Box>
              ))}
            </Stack>
            <Button
              ref={disconnectButtonRef}
              variant="outline"
              colorScheme="danger"
              onClick={() => {
                setToDisconnect(connection)
                setIsModalOpen(true)
              }}
            >
              {t('features.adminForm.settings.webhooks.tables.disconnect')}
            </Button>
          </Stack>
        )
    }
  }

  return (
    <>
      <Divider my="2.5rem" />
      <Box
        as="section"
        ref={sectionRef}
        tabIndex={-1}
        aria-labelledby={HEADING_ID}
        _focus={{ outline: 'none' }}
      >
        <Text
          as="h3"
          id={HEADING_ID}
          textStyle="subhead-1"
          color="secondary.700"
          mb="0.75rem"
        >
          {t('features.adminForm.settings.webhooks.tables.title')}
        </Text>
        {renderConnection()}
      </Box>
      <DisconnectTablesModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isLoading={disconnect.isLoading}
        databaseName={toDisconnect?.databaseName ?? ''}
        finalFocusRef={
          connection?.status === 'connected' ? disconnectButtonRef : sectionRef
        }
        onDisconnect={() => {
          if (!toDisconnect) return
          disconnect.mutate(toDisconnect.connectionId, {
            onSuccess: () => setIsModalOpen(false),
          })
        }}
      />
    </>
  )
}
