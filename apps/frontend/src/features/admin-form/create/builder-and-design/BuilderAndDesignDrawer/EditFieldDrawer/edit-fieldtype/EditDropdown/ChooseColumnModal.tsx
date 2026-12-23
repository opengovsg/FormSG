import { RefObject, useRef, useState } from 'react'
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

import { TablesDropdownDto } from 'formsg-shared/types'

import { ApiError } from '~typings/core'

import { HttpError } from '~services/ApiService'
import Button from '~components/Button'
import Checkbox from '~components/Checkbox'
import { SingleSelect } from '~components/Dropdown'
import FormLabel from '~components/FormControl/FormLabel'
import InlineMessage from '~components/InlineMessage'
import { ModalCloseButton } from '~components/Modal'

import { TablesLoadError } from '~features/admin-form/settings/components/TablesSection/TablesParts'
import {
  useTablesColumns,
  useTablesTables,
} from '~features/admin-form/settings/queries'

import { useSaveTablesDropdown } from './useTablesDropdown'

interface ChooseColumnModalProps {
  onClose: () => void
  fieldId: string
  /** What is used now, if the user may see it. */
  saved?: NonNullable<TablesDropdownDto['source']>['details']
  /** Where focus goes when this closes. */
  finalFocusRef: RefObject<HTMLElement>
}

const getSaveErrorKey = (error: ApiError) => {
  if (!(error instanceof HttpError)) return 'saveError'
  switch (error.code) {
    case 403:
    case 404:
      return 'noAccess'
    case 409:
      return 'changed'
    case 422:
      return (
        (['empty', 'tooMany', 'tooLong'] as const).find(
          (problem) => problem === error.message,
        ) ?? 'saveError'
      )
    default:
      return 'saveError'
  }
}

const isPersonal = (error: ApiError | null) =>
  error instanceof HttpError &&
  error.code === 422 &&
  error.message === 'personal'

/** A warning that has to be accepted for each choice of column. */
const Acceptance = ({
  id,
  variant,
  warning,
  label,
  isChecked,
  isMissing,
  onChange,
  inputRef,
}: {
  id: string
  variant: 'warning' | 'error'
  warning: string
  label: string
  isChecked: boolean
  isMissing: boolean
  onChange: (isChecked: boolean) => void
  inputRef: RefObject<HTMLInputElement>
}) => {
  const { t } = useTranslation()
  return (
    <FormControl id={id} isRequired isInvalid={isMissing && !isChecked}>
      <InlineMessage
        id={`${id}-warning`}
        variant={variant}
        mb="0.5rem"
        role={variant === 'error' ? 'alert' : undefined}
      >
        <Text>{warning}</Text>
      </InlineMessage>
      <Checkbox
        ref={inputRef}
        isChecked={isChecked}
        aria-describedby={`${id}-warning`}
        onChange={(event) => onChange(event.target.checked)}
      >
        {label}
      </Checkbox>
      <FormErrorMessage>
        {t(
          'features.adminForm.sidebar.fields.dropdown.tables.modal.acceptRequired',
        )}
      </FormErrorMessage>
    </FormControl>
  )
}

export const ChooseColumnModal = ({
  onClose,
  fieldId,
  saved,
  finalFocusRef,
}: ChooseColumnModalProps): JSX.Element => {
  const { t } = useTranslation()
  const { t: tTables } = useTranslation('translation', {
    keyPrefix: 'features.adminForm.sidebar.fields.dropdown.tables',
  })
  const modalSize = useBreakpointValue({
    base: 'mobile',
    xs: 'mobile',
    md: 'md',
  })
  const tables = useTablesTables()
  const save = useSaveTablesDropdown(fieldId)

  const [tableId, setTableId] = useState(saved?.table.id ?? '')
  const [columnId, setColumnId] = useState(saved?.column?.id ?? '')
  const [acceptsPublic, setAcceptsPublic] = useState(false)
  const [hasPersonal, setHasPersonal] = useState(false)
  const [acceptsPersonal, setAcceptsPersonal] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const tableRef = useRef<HTMLInputElement>(null)
  const columnRef = useRef<HTMLInputElement>(null)
  const publicRef = useRef<HTMLInputElement>(null)
  const personalRef = useRef<HTMLInputElement>(null)

  // A choice that is gone from Tables does not count.
  const table = tables.data?.find(({ id }) => id === tableId)
  const columns = useTablesColumns(table?.id)
  const column = columns.data?.find(({ id }) => id === columnId)

  // Resetting the save instead would render before the choice is stored. The
  // dropdown then reports its choice again, without end.
  const isErrorOfChoice =
    save.isError &&
    save.variables?.tableId === tableId &&
    save.variables.columnId === columnId

  const handleChoose = (tableId: string, columnId: string) => {
    setTableId(tableId)
    setColumnId(columnId)
    // What was accepted was only for the choice before.
    setAcceptsPublic(false)
    setHasPersonal(false)
    setAcceptsPersonal(false)
    setIsSubmitted(false)
  }

  const handleSave = () => {
    setIsSubmitted(true)
    if (!table) return tableRef.current?.focus()
    if (!columns.data) return
    if (!column) return columnRef.current?.focus()
    if (!acceptsPublic) return publicRef.current?.focus()
    if (hasPersonal && !acceptsPersonal) return personalRef.current?.focus()
    save.mutate(
      {
        tableId: table.id,
        columnId: column.id,
        acceptsPublic,
        ...(acceptsPersonal && { acceptsPersonal }),
      },
      {
        onSuccess: onClose,
        onError: (error) => {
          if (!isPersonal(error)) return
          setHasPersonal(true)
          setIsSubmitted(false)
        },
      },
    )
  }

  const renderColumn = () => {
    if (!table) return null
    if (!columns.data) {
      return columns.isError ? (
        <TablesLoadError
          message={tTables('modal.columnsError')}
          isLoading={columns.isFetching}
          onRetry={() => void columns.refetch()}
        />
      ) : (
        <Skeleton
          h="5rem"
          role="status"
          aria-label={tTables('modal.loadingColumns')}
        />
      )
    }
    return (
      <>
        <FormControl
          id="tables-dropdown-column"
          isRequired
          isInvalid={isSubmitted && !column}
        >
          <FormLabel description={tTables('modal.columnDescription')}>
            {tTables('columnLabel')}
          </FormLabel>
          <SingleSelect
            name="tables-dropdown-column"
            ref={columnRef}
            portalMenu={false}
            isClearable={false}
            placeholder={tTables('modal.columnPlaceholder')}
            items={columns.data.map(({ id, name }) => ({
              value: id,
              label: name,
            }))}
            value={column?.id ?? ''}
            onChange={(id) => handleChoose(tableId, id)}
          />
          <FormErrorMessage>{tTables('modal.columnRequired')}</FormErrorMessage>
        </FormControl>
        <Acceptance
          id="tables-dropdown-public"
          variant="warning"
          warning={tTables('modal.warning')}
          label={tTables('modal.accept')}
          isChecked={acceptsPublic}
          isMissing={isSubmitted}
          onChange={setAcceptsPublic}
          inputRef={publicRef}
        />
        {hasPersonal && (
          <Acceptance
            id="tables-dropdown-personal"
            variant="error"
            warning={tTables('modal.personalWarning')}
            label={tTables('modal.acceptPersonal')}
            isChecked={acceptsPersonal}
            isMissing={isSubmitted}
            onChange={setAcceptsPersonal}
            inputRef={personalRef}
          />
        )}
      </>
    )
  }

  const renderChoices = () => {
    if (!tables.data) {
      return tables.isError ? (
        <TablesLoadError
          message={tTables('modal.tablesError')}
          isLoading={tables.isFetching}
          onRetry={() => void tables.refetch()}
        />
      ) : (
        <Skeleton
          h="5rem"
          role="status"
          aria-label={tTables('modal.loadingTables')}
        />
      )
    }
    if (!tables.data.length) {
      return (
        <InlineMessage>
          <Text>{tTables('modal.noTables')}</Text>
        </InlineMessage>
      )
    }
    return (
      <>
        <Text textStyle="body-2" color="secondary.500">
          {tTables('modal.description')}
        </Text>
        <FormControl
          id="tables-dropdown-table"
          isRequired
          isInvalid={isSubmitted && !table}
        >
          <FormLabel>{tTables('tableLabel')}</FormLabel>
          <SingleSelect
            name="tables-dropdown-table"
            ref={tableRef}
            portalMenu={false}
            isClearable={false}
            placeholder={tTables('modal.tablePlaceholder')}
            items={tables.data.map(({ id, name, databaseName }) => ({
              value: id,
              label: tTables('tableName', {
                database: databaseName,
                table: name,
              }),
            }))}
            value={table?.id ?? ''}
            onChange={(id) => handleChoose(id, '')}
          />
          <FormErrorMessage>{tTables('modal.tableRequired')}</FormErrorMessage>
        </FormControl>
        {renderColumn()}
      </>
    )
  }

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
          {tTables('title')}
        </ModalHeader>
        <ModalBody>
          <Stack spacing="1.5rem">{renderChoices()}</Stack>
        </ModalBody>
        <ModalFooter>
          <Stack w="100%" spacing="1rem">
            {isErrorOfChoice && !isPersonal(save.error) && (
              <InlineMessage variant="error" role="alert">
                <Text>{tTables(`modal.${getSaveErrorKey(save.error)}`)}</Text>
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
              {!!tables.data?.length && (
                <Button isLoading={save.isLoading} onClick={handleSave}>
                  {tTables('modal.save')}
                </Button>
              )}
            </Stack>
          </Stack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}
