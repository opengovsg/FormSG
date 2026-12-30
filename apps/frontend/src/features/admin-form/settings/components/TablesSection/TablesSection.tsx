import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BiLinkExternal } from 'react-icons/bi'
import { Skeleton, Stack, Text } from '@chakra-ui/react'

import { TablesConnectionDto, TablesPrefillDto } from 'formsg-shared/types'

import { HttpError } from '~services/ApiService'
import Button from '~components/Button'
import InlineMessage from '~components/InlineMessage'

import { useDisconnectTables } from '../../mutations'
import { useTablesConnection, useTablesPrefill } from '../../queries'

import { TablesConfirmModal } from './TablesConfirmModal'
import {
  formatDate,
  TablesDetails,
  TablesLoadError,
  TablesPart,
} from './TablesParts'

type Connected = Extract<TablesConnectionDto, { status: 'connected' }>

/** What goes on after the form is disconnected, if answers are filled in now. */
const getStillFillsIn = ({
  usesSingpass,
  canUpdateRows,
  prefill,
}: TablesPrefillDto) => {
  if (!usesSingpass || !prefill || prefill.problem) return
  return prefill.onSubmit === 'update' &&
    canUpdateRows &&
    !prefill.hasUpdateProblem
    ? 'stillFillsInWithoutUpdating'
    : 'stillFillsIn'
}

export const TablesSection = (): JSX.Element | null => {
  const { t } = useTranslation()
  const {
    data: connection,
    error,
    isError,
    isFetching,
    refetch,
  } = useTablesConnection()
  const prefill = useTablesPrefill()
  const disconnect = useDisconnectTables()
  // Kept while the dialog is open, so that it still names the database after
  // the form is disconnected.
  const [toDisconnect, setToDisconnect] = useState<Connected>()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const sectionRef = useRef<HTMLDivElement>(null)
  const disconnectButtonRef = useRef<HTMLButtonElement>(null)

  // Tables was turned off since the form was loaded.
  if (error instanceof HttpError && error.code === 404) return null

  const stillFillsIn = prefill.isSuccess && getStillFillsIn(prefill.data)

  const connectButton = connection?.connectUrl ? (
    <Button
      as="a"
      alignSelf="flex-start"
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
        <TablesLoadError
          message={t('features.adminForm.settings.webhooks.tables.loadError')}
          isLoading={isFetching}
          onRetry={() => void refetch()}
        />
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
          <Stack spacing="1.5rem">
            <Text textStyle="body-2" color="secondary.500">
              {t('features.adminForm.settings.webhooks.tables.description')}
            </Text>
            {connectButton}
          </Stack>
        )
      case 'disconnected':
        return (
          <Stack spacing="1.5rem">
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
          <Stack spacing="1.5rem">
            {connection.takesPayments && (
              <InlineMessage variant="warning">
                <Text>
                  {t(
                    'features.adminForm.settings.webhooks.tables.paymentsConnected',
                  )}
                </Text>
              </InlineMessage>
            )}
            {!connection.takesPayments && (
              <Text textStyle="body-2" color="secondary.500">
                {t(
                  'features.adminForm.settings.webhooks.tables.connectedDescription',
                )}
              </Text>
            )}
            <TablesDetails
              details={[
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
              ]}
            />
            <Button
              ref={disconnectButtonRef}
              alignSelf="flex-start"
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
      <TablesPart
        id="tables-connection"
        ref={sectionRef}
        title={t('features.adminForm.settings.webhooks.tables.title')}
      >
        {renderConnection()}
      </TablesPart>
      <TablesConfirmModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isLoading={disconnect.isLoading}
        title={t(
          'features.adminForm.settings.webhooks.tables.disconnectModal.title',
          { database: toDisconnect?.databaseName ?? '' },
        )}
        description={[
          t(
            'features.adminForm.settings.webhooks.tables.disconnectModal.description',
          ),
          ...(stillFillsIn
            ? [
                t(
                  `features.adminForm.settings.webhooks.tables.disconnectModal.${stillFillsIn}`,
                ),
              ]
            : []),
        ].join(' ')}
        action={t('features.adminForm.settings.webhooks.tables.disconnect')}
        finalFocusRef={
          connection?.status === 'connected' ? disconnectButtonRef : sectionRef
        }
        onConfirm={() => {
          if (!toDisconnect) return
          disconnect.mutate(toDisconnect.connectionId, {
            onSuccess: () => setIsModalOpen(false),
          })
        }}
      />
    </>
  )
}
