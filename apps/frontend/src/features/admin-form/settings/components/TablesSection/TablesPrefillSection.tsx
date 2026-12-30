import { Fragment, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Skeleton, Stack, Text } from '@chakra-ui/react'

import { FormResponseMode, TablesPrefillDto } from 'formsg-shared/types'
import { getTablesFillableFields } from 'formsg-shared/utils/tables-prefill'

import { HttpError } from '~services/ApiService'
import Button from '~components/Button'
import InlineMessage from '~components/InlineMessage'

import { useAdminForm } from '~features/admin-form/common/queries'

import { useRemoveTablesPrefill } from '../../mutations'
import { useTablesConnection, useTablesPrefill } from '../../queries'

import { SetUpPrefillModal } from './SetUpPrefillModal'
import { TablesConfirmModal } from './TablesConfirmModal'
import { CannotUpdateText, NeedsSingpassText } from './TablesLoginText'
import {
  formatDate,
  TablesDetails,
  TablesLoadError,
  TablesPart,
} from './TablesParts'

type Prefill = NonNullable<TablesPrefillDto['prefill']>

export const TablesPrefillSection = (): JSX.Element | null => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.adminForm.settings.webhooks.tablesPrefill',
  })
  const { data: form } = useAdminForm({ enabled: false })
  const { data, error, isError, isFetching, refetch } = useTablesPrefill()
  const connection = useTablesConnection()
  const remove = useRemoveTablesPrefill()
  const [isSettingUp, setIsSettingUp] = useState(false)
  // Kept while the dialog closes, so that what it says does not change.
  const [toRemove, setToRemove] = useState<Prefill>()
  const [isRemoving, setIsRemoving] = useState(false)
  const sectionRef = useRef<HTMLDivElement>(null)
  const setUpButtonRef = useRef<HTMLButtonElement>(null)
  const removeButtonRef = useRef<HTMLButtonElement>(null)

  const questions = useMemo(
    () =>
      form
        ? getTablesFillableFields(
            form.form_fields,
            form.responseMode === FormResponseMode.Multirespondent
              ? form.workflow
              : undefined,
          )
        : [],
    [form],
  )

  // Tables was turned off since the form was loaded.
  if (error instanceof HttpError && error.code === 404) return null

  const sendsResponses =
    connection.isSuccess &&
    connection.data.status === 'connected' &&
    !connection.data.takesPayments
  const canSetUp = !!data?.canSetUp && data.usesSingpass
  const renderPrefill = ({
    prefill,
    usesSingpass,
    canUpdateRows,
  }: TablesPrefillDto & {
    prefill: Prefill
  }) => {
    const { details, setUpBy, setUpAt } = prefill
    const problem = usesSingpass ? prefill.problem : 'login'
    const isUpdating = prefill.onSubmit === 'update'
    const problems = [
      ...(problem ? [t(`problems.${problem}`, { person: setUpBy })] : []),
      ...(isUpdating && problem && problem !== 'unknown'
        ? [t('problems.addsRows')]
        : isUpdating && !canUpdateRows
          ? [<CannotUpdateText />]
          : prefill.hasUpdateProblem
            ? [t('problems.update')]
            : []),
    ]
    return (
      <>
        {problems.length > 0 && (
          <InlineMessage variant="warning">
            <Text overflowWrap="anywhere">
              {problems.map((problem, at) => (
                <Fragment key={at}>
                  {at > 0 && ' '}
                  {problem}
                </Fragment>
              ))}
            </Text>
          </InlineMessage>
        )}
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
                  ...(details.matchColumn
                    ? [
                        {
                          label: t('matchColumnLabel'),
                          value: details.matchColumn.name,
                        },
                      ]
                    : []),
                  {
                    label: t('fieldsLabel'),
                    value: questions.flatMap(({ _id, title }) =>
                      details.fields
                        .filter(({ questionId }) => questionId === _id)
                        .map(({ column }) =>
                          t('fieldFrom', {
                            question: title,
                            column: column.name,
                          }),
                        ),
                    ),
                  },
                ]
              : []),
            {
              label: t('onSubmitLabel'),
              value: t(`onSubmit.${prefill.onSubmit}`),
            },
            { label: t('setUpByLabel'), value: setUpBy },
            { label: t('setUpAtLabel'), value: formatDate(setUpAt) },
          ]}
        />
        {!details && !prefill.problem && (
          <Text textStyle="body-2" color="secondary.500">
            {t('hidden')}
          </Text>
        )}
      </>
    )
  }

  const renderContent = () => {
    if (!data) {
      return isError ? (
        <TablesLoadError
          message={t('loadError')}
          isLoading={isFetching}
          onRetry={() => void refetch()}
        />
      ) : (
        <Skeleton h="6rem" role="status" aria-label={t('loading')} />
      )
    }
    const { prefill } = data
    return (
      <Stack spacing="1.5rem">
        {prefill ? (
          renderPrefill({ ...data, prefill })
        ) : (
          <Text textStyle="body-2" color="secondary.500">
            {t('description')}
          </Text>
        )}
        {!prefill && !canSetUp && (
          <InlineMessage>
            <Text>
              {data.canSetUp ? <NeedsSingpassText /> : t('cannotSetUp')}
            </Text>
          </InlineMessage>
        )}
        {/* The first button stays in place once this is set up, so that focus
            can return to it. */}
        <Stack
          alignSelf="flex-start"
          direction={{ base: 'column', md: 'row' }}
          spacing="1rem"
        >
          {canSetUp && (
            <Button
              ref={setUpButtonRef}
              variant={prefill ? 'outline' : 'solid'}
              onClick={() => setIsSettingUp(true)}
            >
              {t(prefill?.details ? 'change' : 'setUp')}
            </Button>
          )}
          {prefill && (
            <Button
              ref={removeButtonRef}
              variant="outline"
              colorScheme="danger"
              onClick={() => {
                setToRemove(prefill)
                setIsRemoving(true)
              }}
            >
              {t('remove')}
            </Button>
          )}
        </Stack>
      </Stack>
    )
  }

  return (
    <>
      <TablesPart id="tables-prefill" ref={sectionRef} title={t('title')}>
        {renderContent()}
      </TablesPart>
      {isSettingUp && (
        <SetUpPrefillModal
          onClose={() => setIsSettingUp(false)}
          questions={questions}
          saved={data?.prefill}
          canUpdateRows={!!data?.canUpdateRows}
          finalFocusRef={canSetUp ? setUpButtonRef : sectionRef}
        />
      )}
      <TablesConfirmModal
        isOpen={isRemoving}
        onClose={() => setIsRemoving(false)}
        isLoading={remove.isLoading}
        title={t('removeModal.title')}
        description={[
          t('removeModal.description'),
          ...(toRemove?.onSubmit === 'update' && sendsResponses
            ? [t('removeModal.addsRows')]
            : []),
        ].join(' ')}
        action={t('remove')}
        finalFocusRef={data?.prefill ? removeButtonRef : sectionRef}
        onConfirm={() => {
          if (!toRemove) return
          remove.mutate(toRemove.prefillId, {
            onSuccess: () => setIsRemoving(false),
          })
        }}
      />
    </>
  )
}
