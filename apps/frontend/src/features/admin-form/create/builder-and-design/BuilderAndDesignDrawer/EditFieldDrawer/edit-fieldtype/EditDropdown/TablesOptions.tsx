import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Skeleton, Stack, Text } from '@chakra-ui/react'

import Button from '~components/Button'
import InlineMessage from '~components/InlineMessage'

import { TablesConfirmModal } from '~features/admin-form/settings/components/TablesSection/TablesConfirmModal'
import {
  formatDate,
  TablesDetails,
  TablesLoadError,
} from '~features/admin-form/settings/components/TablesSection/TablesParts'

import { ChooseColumnModal } from './ChooseColumnModal'
import { useStopTablesDropdown, useTablesDropdown } from './useTablesDropdown'

/** Lets a dropdown that is saved take its options from a column in Tables. */
export const TablesOptions = ({
  fieldId,
}: {
  fieldId: string
}): JSX.Element | null => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.adminForm.sidebar.fields.dropdown.tables',
  })
  const { data, isError, isFetching, refetch } = useTablesDropdown(fieldId)
  const stop = useStopTablesDropdown(fieldId)
  const [open, setOpen] = useState<'choose' | 'stop'>()
  const close = () => setOpen(undefined)
  const sectionRef = useRef<HTMLDivElement>(null)

  const renderContent = () => {
    if (!data) {
      return isError ? (
        <TablesLoadError
          message={t('loadError')}
          isLoading={isFetching}
          onRetry={() => void refetch()}
        />
      ) : (
        <Skeleton h="2.75rem" role="status" aria-label={t('loading')} />
      )
    }
    const { source, canSetUp, isUsedForRouting } = data
    if (!source) {
      return isUsedForRouting ? (
        <Text textStyle="body-2" color="secondary.500">
          {t('usedForRouting')}
        </Text>
      ) : (
        <>
          <Text textStyle="body-2" color="secondary.500">
            {t('description')}
          </Text>
          <Button variant="outline" onClick={() => setOpen('choose')}>
            {t('choose')}
          </Button>
        </>
      )
    }
    const { details, problem, missingInLogic } = source
    return (
      <>
        {problem && (
          <InlineMessage variant="warning">
            <Text>
              {t(`problems.${problem}`, { person: source.setUpBy })}{' '}
              {t('keepsList')}
            </Text>
          </InlineMessage>
        )}
        {!!missingInLogic.length && (
          <InlineMessage variant="warning">
            <Text overflowWrap="anywhere">
              {t('missingInLogic', {
                options: missingInLogic
                  .map((option) => `"${option}"`)
                  .join(', '),
              })}
            </Text>
          </InlineMessage>
        )}
        <Text textStyle="body-2" color="secondary.500">
          {t('readOnly')}
          {!details && problem !== 'unknown' && ` ${t('hidden')}`}
        </Text>
        <TablesDetails
          details={[
            ...(details
              ? [
                  {
                    label: t('tableLabel'),
                    value: t('tableName', {
                      database: details.table.databaseName,
                      table: details.table.name,
                    }),
                  },
                ]
              : []),
            ...(details?.column
              ? [{ label: t('columnLabel'), value: details.column.name }]
              : []),
            { label: t('setUpByLabel'), value: source.setUpBy },
            {
              label: t('refreshedAtLabel'),
              value: formatDate(source.refreshedAt),
            },
          ]}
        />
        <Stack direction={{ base: 'column', md: 'row' }}>
          {canSetUp && !isUsedForRouting && (
            <Button variant="outline" onClick={() => setOpen('choose')}>
              {t('change')}
            </Button>
          )}
          <Button
            variant="clear"
            colorScheme="danger"
            onClick={() => setOpen('stop')}
          >
            {t('stop')}
          </Button>
        </Stack>
      </>
    )
  }

  if (data && !data.source && !data.canSetUp) return null
  return (
    <Box
      as="section"
      ref={sectionRef}
      tabIndex={-1}
      aria-labelledby="tables-options"
      _focus={{ outline: 'none' }}
    >
      <Stack spacing="1rem" align="stretch">
        <Text
          as="h3"
          id="tables-options"
          textStyle="subhead-1"
          color="secondary.700"
        >
          {t('title')}
        </Text>
        {renderContent()}
      </Stack>
      {open === 'choose' && (
        <ChooseColumnModal
          onClose={close}
          fieldId={fieldId}
          saved={data?.source?.details}
          finalFocusRef={sectionRef}
        />
      )}
      <TablesConfirmModal
        isOpen={open === 'stop'}
        onClose={close}
        onConfirm={() =>
          data?.source &&
          stop.mutate(data.source.sourceId, { onSettled: close })
        }
        isLoading={stop.isLoading}
        title={t('stopModal.title')}
        description={t('stopModal.description')}
        action={t('stop')}
        finalFocusRef={sectionRef}
      />
    </Box>
  )
}
