import { RefObject, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  FormControl,
  FormErrorMessage,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Skeleton,
  Stack,
  Text,
  useBreakpointValue,
} from '@chakra-ui/react'

import {
  FormFieldDto,
  TablesOnSubmit,
  TablesPrefillDto,
} from 'formsg-shared/types'

import { ApiError } from '~typings/core'

import { HttpError } from '~services/ApiService'
import Button from '~components/Button'
import { SingleSelect } from '~components/Dropdown'
import FormLabel from '~components/FormControl/FormLabel'
import InlineMessage from '~components/InlineMessage'
import { ModalCloseButton } from '~components/Modal'
import Radio from '~components/Radio'

import { useSaveTablesPrefill } from '../../mutations'
import { useTablesColumns, useTablesTables } from '../../queries'

import { getMatchableColumns, suggestPrefill } from './suggestPrefill'
import { CannotUpdateText } from './TablesLoginText'
import { TablesLoadError } from './TablesParts'

interface SetUpPrefillModalProps {
  onClose: () => void
  /** The questions that can be filled in. */
  questions: FormFieldDto[]
  /** What is saved now, if the user may see it. */
  saved?: TablesPrefillDto['prefill']
  canUpdateRows: boolean
  /** Where focus goes when this closes. */
  finalFocusRef: RefObject<HTMLElement>
}

const getSaveErrorKey = (error: ApiError) => {
  switch (error instanceof HttpError && error.code) {
    case 403:
    case 404:
      return 'noAccess'
    case 409:
      return 'changed'
    default:
      return 'saveError'
  }
}

export const SetUpPrefillModal = ({
  onClose,
  questions,
  saved: prefill,
  canUpdateRows,
  finalFocusRef,
}: SetUpPrefillModalProps): JSX.Element => {
  const { t } = useTranslation()
  const { t: tModal } = useTranslation('translation', {
    keyPrefix: 'features.adminForm.settings.webhooks.tablesPrefill.modal',
  })
  const modalSize = useBreakpointValue({
    base: 'mobile',
    xs: 'mobile',
    md: 'md',
  })
  const tables = useTablesTables()
  const save = useSaveTablesPrefill()

  const saved = prefill?.details
  const [chosenTableId, setChosenTableId] = useState<string>()
  // What the user chose for this table. The rest is saved or suggested.
  const [chosen, setChosen] = useState<{
    matchColumnId?: string
    fields: Record<string, string>
    onSubmit?: TablesOnSubmit
  }>({ fields: {} })
  const [isChecked, setIsChecked] = useState(false)
  const tableRef = useRef<HTMLInputElement>(null)
  const matchColumnRef = useRef<HTMLInputElement>(null)
  const firstFieldRef = useRef<HTMLInputElement>(null)

  const tableId =
    chosenTableId ??
    saved?.table.id ??
    tables.data?.find(({ getsResponses }) => getsResponses)?.id ??
    ''
  const table = tables.data?.find(({ id }) => id === tableId)
  const columns = useTablesColumns(table?.id)

  const before = useMemo(
    () =>
      saved?.table.id === tableId
        ? {
            matchColumnId: saved.matchColumn?.id,
            fields: Object.fromEntries(
              saved.fields.map(({ questionId, column }) => [
                questionId,
                column.id,
              ]),
            ),
          }
        : suggestPrefill(columns.data ?? [], questions),
    [saved, tableId, columns.data, questions],
  )

  // A choice that is gone from the form or the table does not count.
  const matchable = getMatchableColumns(columns.data ?? [])
  const matchColumn = matchable.find(
    ({ id }) => id === (chosen.matchColumnId ?? before.matchColumnId),
  )
  const fields = questions.flatMap(({ _id }) => {
    const columnId = chosen.fields[_id] ?? before.fields[_id]
    return columns.data?.some(({ id }) => id === columnId)
      ? [{ questionId: _id as string, columnId }]
      : []
  })
  const canUpdate = canUpdateRows && !!table?.getsResponses
  const onSubmit =
    chosen.onSubmit ??
    (saved?.table.id === tableId ? prefill?.onSubmit : undefined)
  const toItem = ({ id, name }: { id: string; name: string }) => ({
    value: id,
    label: name,
  })

  const handleSave = () => {
    setIsChecked(true)
    if (!table) return tableRef.current?.focus()
    if (!columns.data) return
    if (!matchColumn) return matchColumnRef.current?.focus()
    if (!fields.length) return firstFieldRef.current?.focus()
    save.mutate(
      {
        tableId: table.id,
        matchColumnId: matchColumn.id,
        fields,
        onSubmit: canUpdate && onSubmit === 'update' ? 'update' : 'add',
      },
      { onSuccess: onClose },
    )
  }

  const renderColumns = () => {
    if (!table) return null
    if (!columns.data) {
      return columns.isError ? (
        <TablesLoadError
          message={tModal('columnsError')}
          isLoading={columns.isFetching}
          onRetry={() => void columns.refetch()}
        />
      ) : (
        <Skeleton
          h="8rem"
          role="status"
          aria-label={tModal('loadingColumns')}
        />
      )
    }
    if (!matchable.length) {
      return (
        <InlineMessage variant="warning" role="alert">
          <Text>{tModal('noTextColumns')}</Text>
        </InlineMessage>
      )
    }
    return (
      <>
        <FormControl
          id="tables-prefill-match"
          isRequired
          isInvalid={isChecked && !matchColumn}
        >
          <FormLabel description={tModal('matchColumnDescription')}>
            {t(
              'features.adminForm.settings.webhooks.tablesPrefill.matchColumnLabel',
            )}
          </FormLabel>
          <SingleSelect
            name="tables-prefill-match"
            ref={matchColumnRef}
            portalMenu={false}
            isClearable={false}
            placeholder={tModal('matchColumnPlaceholder')}
            items={matchable.map(toItem)}
            value={matchColumn?.id ?? ''}
            onChange={(matchColumnId) =>
              setChosen((now) => ({ ...now, matchColumnId }))
            }
          />
          <FormErrorMessage>{tModal('matchColumnRequired')}</FormErrorMessage>
        </FormControl>
        <InlineMessage variant="warning">
          <Text>{tModal('warning')}</Text>
        </InlineMessage>
        <Stack
          spacing="1rem"
          role="group"
          aria-labelledby="tables-prefill-fields"
        >
          <Stack spacing="0.25rem">
            <Text
              as="h3"
              id="tables-prefill-fields"
              textStyle="subhead-1"
              color="secondary.700"
            >
              {tModal('fieldsTitle')}
            </Text>
            <Text textStyle="body-2" color="secondary.500">
              {tModal('fieldsDescription')}
            </Text>
          </Stack>
          {questions.map(({ _id, title }, at) => {
            const id = `tables-prefill-${_id}`
            const isMissing = isChecked && !fields.length && at === 0
            return (
              <FormControl key={_id} id={id} isRequired isInvalid={isMissing}>
                <FormLabel>{title}</FormLabel>
                <SingleSelect
                  name={id}
                  ref={at === 0 ? firstFieldRef : undefined}
                  portalMenu={false}
                  isRequired={false}
                  placeholder={tModal('fieldPlaceholder')}
                  items={(columns.data ?? []).map(toItem)}
                  value={
                    fields.find(({ questionId }) => questionId === _id)
                      ?.columnId ?? ''
                  }
                  onChange={(columnId) =>
                    setChosen((now) => ({
                      ...now,
                      fields: { ...now.fields, [_id]: columnId },
                    }))
                  }
                />
                <FormErrorMessage>{tModal('fieldsRequired')}</FormErrorMessage>
              </FormControl>
            )
          })}
        </Stack>
        {canUpdate ? (
          <FormControl isRequired>
            <FormLabel id="tables-prefill-on-submit">
              {t(
                'features.adminForm.settings.webhooks.tablesPrefill.onSubmitLabel',
              )}
            </FormLabel>
            <Radio.RadioGroup
              aria-labelledby="tables-prefill-on-submit"
              name="tables-prefill-on-submit"
              value={onSubmit ?? 'add'}
              onChange={(onSubmit: TablesOnSubmit) =>
                setChosen((now) => ({ ...now, onSubmit }))
              }
            >
              <Stack spacing="0.5rem">
                {(['add', 'update'] as const).map((value) => (
                  <Radio
                    key={value}
                    value={value}
                    allowDeselect={false}
                    aria-describedby={`tables-prefill-on-submit-${value}`}
                  >
                    <Text>
                      {t(
                        `features.adminForm.settings.webhooks.tablesPrefill.onSubmit.${value}`,
                      )}
                    </Text>
                    <Text
                      id={`tables-prefill-on-submit-${value}`}
                      textStyle="body-2"
                      color="secondary.500"
                    >
                      {tModal(`${value}Description`)}
                    </Text>
                  </Radio>
                ))}
              </Stack>
            </Radio.RadioGroup>
          </FormControl>
        ) : (
          <Text textStyle="body-2" color="secondary.500">
            {canUpdateRows ? tModal('updateUnavailable') : <CannotUpdateText />}
          </Text>
        )}
      </>
    )
  }

  const renderChoices = () => {
    if (!questions.length) {
      return (
        <InlineMessage>
          <Text>{tModal('noQuestions')}</Text>
        </InlineMessage>
      )
    }
    if (!tables.data) {
      return tables.isError ? (
        <TablesLoadError
          message={tModal('tablesError')}
          isLoading={tables.isFetching}
          onRetry={() => void tables.refetch()}
        />
      ) : (
        <Skeleton h="6rem" role="status" aria-label={tModal('loadingTables')} />
      )
    }
    if (!tables.data.length) {
      return (
        <InlineMessage>
          <Text>{tModal('noTables')}</Text>
        </InlineMessage>
      )
    }
    return (
      <>
        <FormControl
          id="tables-prefill-table"
          isRequired
          isInvalid={isChecked && !table}
        >
          <FormLabel>
            {t('features.adminForm.settings.webhooks.tablesPrefill.tableLabel')}
          </FormLabel>
          <SingleSelect
            name="tables-prefill-table"
            ref={tableRef}
            portalMenu={false}
            isClearable={false}
            placeholder={tModal('tablePlaceholder')}
            items={tables.data.map(
              ({ id, name, databaseName, getsResponses }) => ({
                value: id,
                label: t(
                  'features.adminForm.settings.webhooks.tablesPrefill.tableName',
                  { database: databaseName, table: name },
                ),
                description: getsResponses && tModal('tableGetsResponses'),
              }),
            )}
            value={table?.id ?? ''}
            onChange={(id) => {
              setChosenTableId(id)
              setChosen({ fields: {} })
              setIsChecked(false)
            }}
          />
          <FormErrorMessage>{tModal('tableRequired')}</FormErrorMessage>
        </FormControl>
        {renderColumns()}
      </>
    )
  }

  const canSave = !!questions.length && !!tables.data?.length

  return (
    <Modal
      isOpen
      onClose={onClose}
      size={modalSize}
      closeOnOverlayClick={false}
      closeOnEsc={!save.isLoading}
      finalFocusRef={finalFocusRef}
    >
      <ModalOverlay />
      <ModalContent>
        <ModalCloseButton isDisabled={save.isLoading} />
        <ModalHeader color="secondary.700" pr="3rem">
          {t('features.adminForm.settings.webhooks.tablesPrefill.title')}
        </ModalHeader>
        <ModalBody>
          <Stack spacing="1.5rem">{renderChoices()}</Stack>
        </ModalBody>
        <ModalFooter>
          <Stack w="100%" spacing="1rem">
            {save.isError && (
              <InlineMessage variant="error" role="alert">
                <Text>{tModal(getSaveErrorKey(save.error))}</Text>
              </InlineMessage>
            )}
            <Stack
              direction={{ base: 'column-reverse', md: 'row' }}
              justify="flex-end"
            >
              <Button
                variant="clear"
                colorScheme="secondary"
                isDisabled={save.isLoading}
                onClick={onClose}
              >
                {t('features.common.cancel')}
              </Button>
              {canSave && (
                <Button isLoading={save.isLoading} onClick={handleSave}>
                  {tModal('save')}
                </Button>
              )}
            </Stack>
          </Stack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}
