import { useCallback, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useQueryClient } from 'react-query'
import { useParams } from 'react-router'
import { FormControl, Text } from '@chakra-ui/react'
import { extend, pick } from 'lodash'

import {
  AdminFormDto,
  TablesDropdownDto,
  WorkflowType,
} from 'formsg-shared/types'
import { DropdownFieldBase } from 'formsg-shared/types/field'

import { createBaseValidationRules } from '~utils/fieldValidation'
import FormErrorMessage from '~components/FormControl/FormErrorMessage'
import FormLabel from '~components/FormControl/FormLabel'
import InlineMessage from '~components/InlineMessage'
import Input from '~components/Input'
import Textarea from '~components/Textarea'
import Toggle from '~components/Toggle'

import { adminFormKeys } from '~features/admin-form/common/queries'
import {
  FieldBuilderState,
  useFieldBuilderStore,
} from '~features/admin-form/create/builder-and-design/useFieldBuilderStore'
import { useIsTablesOn } from '~features/admin-form/settings/hooks/useIsTablesOn'

import { useAdminFormWorkflow } from '../../../../../../create/workflow/hooks/useAdminFormWorkflow'
import { CreatePageDrawerContentContainer } from '../../../../../common'
import {
  SPLIT_TEXTAREA_TRANSFORM,
  SPLIT_TEXTAREA_VALIDATION,
} from '../common/constants'
import { FormFieldDrawerActions } from '../common/FormFieldDrawerActions'
import { EditFieldProps } from '../common/types'
import { useEditFieldForm } from '../common/useEditFieldForm'

import { TablesOptions } from './TablesOptions'
import { useTablesDropdown } from './useTablesDropdown'

type EditDropdownProps = EditFieldProps<DropdownFieldBase>

const EDIT_DROPDOWN_FIELD_KEYS = ['title', 'description', 'required'] as const

type EditDropdownKeys = (typeof EDIT_DROPDOWN_FIELD_KEYS)[number]

type EditDropdownInputs = Pick<DropdownFieldBase, EditDropdownKeys> & {
  fieldOptionsString: string // Differs from fieldOptions in DropdownFieldBase because input is a string. Will be converted to array using SPLIT_TEXTAREA_TRANSFORM
}

const transformDropdownFieldToEditForm = (
  field: DropdownFieldBase,
): EditDropdownInputs => {
  return {
    ...pick(field, EDIT_DROPDOWN_FIELD_KEYS),
    fieldOptionsString: SPLIT_TEXTAREA_TRANSFORM.input(field.fieldOptions),
  }
}

const transformDropdownEditFormToField = (
  inputs: EditDropdownInputs,
  originalField: DropdownFieldBase,
): DropdownFieldBase => {
  return extend({}, originalField, inputs, {
    fieldOptions: SPLIT_TEXTAREA_TRANSFORM.output(inputs.fieldOptionsString),
  })
}

/** Gives the open field and the loaded form the list that is saved. */
const useApplySavedOptions = (fieldId?: string) => {
  const { formId = '' } = useParams()
  const queryClient = useQueryClient()
  return useCallback(
    (options: TablesDropdownDto['field']) => {
      const { stateData, updateEditState } = useFieldBuilderStore.getState()
      if (
        stateData.state === FieldBuilderState.EditingField &&
        stateData.field._id === fieldId
      ) {
        updateEditState({ ...stateData.field, ...options } as never)
      }
      queryClient.setQueryData<AdminFormDto | undefined>(
        adminFormKeys.id(formId),
        (form) =>
          form && {
            ...form,
            form_fields: form.form_fields.map((field) =>
              field._id === fieldId
                ? ({ ...field, ...options } as typeof field)
                : field,
            ),
          },
      )
    },
    [fieldId, formId, queryClient],
  )
}

export const EditDropdown = ({ field }: EditDropdownProps): JSX.Element => {
  const { t } = useTranslation()
  const { formWorkflow } = useAdminFormWorkflow()
  const {
    register,
    formState: { errors },
    buttonText,
    handleUpdateField,
    isLoading,
    handleCancel,
    resetField,
  } = useEditFieldForm<EditDropdownInputs, DropdownFieldBase>({
    field,
    transform: {
      input: transformDropdownFieldToEditForm,
      output: transformDropdownEditFormToField,
    },
    mode: 'onBlur',
  })

  const isTablesOn = useIsTablesOn()
  // A field that is being created has no ID.
  const savedId = '_id' in field ? String(field._id) : undefined
  const tables = useTablesDropdown(isTablesOn ? savedId : undefined)
  const isFromTables = !!tables.data?.source
  const applySavedOptions = useApplySavedOptions(savedId)
  const savedOptions = tables.data?.source && tables.data.field
  useEffect(() => {
    if (!savedOptions) return
    applySavedOptions(savedOptions)
    resetField('fieldOptionsString', {
      defaultValue: SPLIT_TEXTAREA_TRANSFORM.input(savedOptions.fieldOptions),
    })
  }, [applySavedOptions, resetField, savedOptions])

  const requiredValidationRule = useMemo(
    () =>
      createBaseValidationRules<EditDropdownInputs, 'title'>({
        required: true,
      }),
    [],
  )

  const isFieldUsedForConditionalRouting = useMemo(() => {
    return formWorkflow?.some(
      (workflow) =>
        (workflow.workflow_type === WorkflowType.Conditional &&
          workflow.conditional_field === field._id) ||
        (workflow.workflow_type === WorkflowType.Hybrid &&
          workflow.dropdown_fields.some((id) => id === field._id)),
    )
  }, [formWorkflow, field._id])

  return (
    <CreatePageDrawerContentContainer>
      <FormControl isRequired isReadOnly={isLoading} isInvalid={!!errors.title}>
        <FormLabel>
          {t('features.adminForm.sidebar.fields.commonFieldComponents.title')}
        </FormLabel>
        <Input autoFocus {...register('title', requiredValidationRule)} />
        <FormErrorMessage>{errors?.title?.message}</FormErrorMessage>
      </FormControl>
      <FormControl isReadOnly={isLoading} isInvalid={!!errors.description}>
        <FormLabel>
          {t(
            'features.adminForm.sidebar.fields.commonFieldComponents.description',
          )}
        </FormLabel>
        <Textarea {...register('description')} />
        <FormErrorMessage>{errors?.description?.message}</FormErrorMessage>
      </FormControl>
      <FormControl isReadOnly={isLoading}>
        <Toggle
          {...register('required')}
          label={t(
            'features.adminForm.sidebar.fields.commonFieldComponents.required',
          )}
        />
      </FormControl>
      <FormControl
        isRequired
        isReadOnly={isLoading || tables.isLoading || isFromTables}
        isInvalid={!!errors.fieldOptionsString}
      >
        <FormLabel
          description={
            isFromTables
              ? t('features.adminForm.sidebar.fields.dropdown.tables.readOnly')
              : undefined
          }
        >
          {t('features.adminForm.sidebar.fields.radio.options.title')}
        </FormLabel>
        <Textarea
          variant={isFromTables ? 'readOnly' : undefined}
          placeholder={t(
            'features.adminForm.sidebar.fields.radio.options.placeholder',
          )}
          {...register('fieldOptionsString', {
            validate: SPLIT_TEXTAREA_VALIDATION,
          })}
        />
        <FormErrorMessage>
          {errors?.fieldOptionsString?.message}
        </FormErrorMessage>
        {isFieldUsedForConditionalRouting ? (
          <InlineMessage mt="1rem" variant="warning">
            {t(
              'features.adminForm.sidebar.fields.dropdown.conditionalRoutingWarning',
            )}
          </InlineMessage>
        ) : null}
      </FormControl>
      {isTablesOn &&
        (savedId ? (
          <TablesOptions fieldId={savedId} />
        ) : (
          <Text textStyle="body-2" color="secondary.500">
            {t('features.adminForm.sidebar.fields.dropdown.tables.saveFirst')}
          </Text>
        ))}
      <FormFieldDrawerActions
        isLoading={isLoading}
        buttonText={buttonText}
        handleClick={handleUpdateField}
        handleCancel={handleCancel}
      />
    </CreatePageDrawerContentContainer>
  )
}
