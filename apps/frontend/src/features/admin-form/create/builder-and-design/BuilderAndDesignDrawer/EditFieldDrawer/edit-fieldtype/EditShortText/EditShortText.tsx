import { useEffect, useMemo } from 'react'
import { Controller, RegisterOptions } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  Box,
  FormControl,
  InputGroup,
  InputRightElement,
  SimpleGrid,
} from '@chakra-ui/react'
import { extend, isEmpty, pick } from 'lodash'

import {
  ShortTextFieldBase,
  TextSelectedValidation,
} from 'formsg-shared/types/field'

import { GUIDE_PREFILL } from '~constants/links'
import { createBaseValidationRules } from '~utils/fieldValidation'
import { SingleSelect } from '~components/Dropdown'
import FormErrorMessage from '~components/FormControl/FormErrorMessage'
import FormLabel from '~components/FormControl/FormLabel'
import Input from '~components/Input'
import NumberInput from '~components/NumberInput'
import Textarea from '~components/Textarea'
import Toggle from '~components/Toggle'
import { CopyButton } from '~templates/CopyButton'

import { validateNumberInput } from '~features/admin-form/create/builder-and-design/utils/validateNumberInput'

import { CreatePageDrawerContentContainer } from '../../../../../common'
import { FormFieldDrawerActions } from '../common/FormFieldDrawerActions'
import { EditFieldProps } from '../common/types'
import { useEditFieldForm } from '../common/useEditFieldForm'

export type EditShortTextProps = EditFieldProps<ShortTextFieldBase>

const EDIT_SHORTTEXT_FIELD_KEYS = [
  'title',
  'description',
  'required',
  'allowPrefill',
  'lockPrefill',
] as const

type EditShortTextInputs = Pick<
  ShortTextFieldBase,
  (typeof EDIT_SHORTTEXT_FIELD_KEYS)[number]
> & {
  ValidationOptions: {
    selectedValidation: TextSelectedValidation | ''
    customVal: number | ''
  }
}

const transformShortTextFieldToEditForm = (
  field: ShortTextFieldBase,
): EditShortTextInputs => {
  const nextValidationOptions = {
    selectedValidation:
      field.ValidationOptions.selectedValidation || ('' as const),
    customVal:
      (!!field.ValidationOptions.selectedValidation &&
        field.ValidationOptions.customVal) ||
      ('' as const),
  }
  return {
    ...pick(field, EDIT_SHORTTEXT_FIELD_KEYS),
    ValidationOptions: nextValidationOptions,
  }
}

const transformShortTextEditFormToField = (
  inputs: EditShortTextInputs,
  originalField: ShortTextFieldBase,
): ShortTextFieldBase => {
  const nextValidationOptions =
    inputs.ValidationOptions.selectedValidation === ''
      ? {
          selectedValidation: null,
          customVal: null,
        }
      : inputs.ValidationOptions
  return extend({}, originalField, inputs, {
    ValidationOptions: nextValidationOptions,
  })
}

export const EditShortText = ({ field }: EditShortTextProps): JSX.Element => {
  const {
    register,
    formState: { errors },
    getValues,
    buttonText,
    handleUpdateField,
    watch,
    control,
    clearErrors,
    isLoading,
    handleCancel,
    setValue,
  } = useEditFieldForm<EditShortTextInputs, ShortTextFieldBase>({
    field,
    transform: {
      input: transformShortTextFieldToEditForm,
      output: transformShortTextEditFormToField,
    },
  })
  const { t } = useTranslation()

  const requiredValidationRule = useMemo(
    () =>
      createBaseValidationRules<EditShortTextInputs, 'title'>({
        required: true,
      }),
    [],
  )

  const watchedSelectedValidation = watch(
    'ValidationOptions.selectedValidation',
  )

  const watchAllowPrefill = watch('allowPrefill')

  const customValValidationOptions: RegisterOptions<
    EditShortTextInputs,
    'ValidationOptions.customVal'
  > = useMemo(
    () => ({
      // customVal is required if there is selected validation.
      validate: {
        hasValidation: (val) => {
          return (
            !!val ||
            !getValues('ValidationOptions.selectedValidation') ||
            t('features.adminForm.sidebar.fields.number.error.numOfCharacter')
          )
        },
        validNumber: (val) => {
          // Check whether input is a valid number, avoid e
          return (
            !isNaN(Number(val)) ||
            t('features.adminForm.sidebar.fields.number.error.validNumber')
          )
        },
      },
      min: {
        value: 1,
        message: t('features.adminForm.sidebar.fields.number.error.min'),
      },
      max: {
        value: 10000,
        message: t('features.adminForm.sidebar.fields.number.error.max'),
      },
    }),
    [getValues, t],
  )

  // Effect to clear validation option errors when selection limit is toggled off.
  useEffect(() => {
    if (!watchedSelectedValidation) {
      clearErrors('ValidationOptions')
      setValue('ValidationOptions.customVal', '')
    }
  }, [clearErrors, setValue, watchedSelectedValidation])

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
        isReadOnly={isLoading}
        isInvalid={!isEmpty(errors.ValidationOptions)}
      >
        <FormLabel isRequired>
          {t(
            'features.adminForm.sidebar.fields.commonFieldComponents.noCharactersAllowed',
          )}
        </FormLabel>
        <SimpleGrid
          mt="0.5rem"
          columns={{ base: 2, md: 1, lg: 2 }}
          spacing="0.5rem"
        >
          <Controller
            name="ValidationOptions.selectedValidation"
            control={control}
            render={({ field }) => (
              <SingleSelect
                items={Object.values(TextSelectedValidation)}
                {...field}
              />
            )}
          />
          <Controller
            name="ValidationOptions.customVal"
            control={control}
            rules={customValValidationOptions}
            render={({ field: { onChange, ...rest } }) => (
              <NumberInput
                flex={1}
                inputMode="numeric"
                showSteppers={false}
                placeholder={t(
                  'features.adminForm.sidebar.fields.commonFieldComponents.charactersAllowedPlaceholder',
                )}
                isDisabled={!watchedSelectedValidation}
                onChange={validateNumberInput(onChange)}
                {...rest}
              />
            )}
          />
        </SimpleGrid>
        <FormErrorMessage>
          {errors?.ValidationOptions?.customVal?.message}
        </FormErrorMessage>
      </FormControl>
      <Box>
        <FormControl isReadOnly={isLoading}>
          <Toggle
            {...register('allowPrefill')}
            label={t(
              'features.adminForm.sidebar.fields.shortText.prefill.label',
            )}
            description={t(
              'features.adminForm.sidebar.fields.shortText.prefill.description',
              { guidePrefill: GUIDE_PREFILL },
            )}
          />
          {watchAllowPrefill ? (
            <>
              <InputGroup mt="0.5rem">
                <Input
                  isReadOnly
                  isDisabled={!field._id}
                  value={
                    field._id ??
                    t(
                      'features.adminForm.sidebar.fields.shortText.prefill.fieldIdPlaceholder',
                    )
                  }
                  hasInputRightElement={Boolean(field._id)}
                />
                {field._id ? (
                  <InputRightElement>
                    <CopyButton
                      stringToCopy={field._id}
                      aria-label={t(
                        'features.adminForm.sidebar.fields.shortText.prefill.copyFieldIdAriaLabel',
                      )}
                    />
                  </InputRightElement>
                ) : null}
              </InputGroup>
            </>
          ) : null}
        </FormControl>
        {watchAllowPrefill ? (
          <FormControl isReadOnly={isLoading} mt="1.5rem">
            <Controller
              name="lockPrefill"
              control={control}
              render={({ field: { value, onChange, ...rest } }) => (
                <Toggle
                  {...rest}
                  isChecked={!!value}
                  onChange={onChange}
                  label={t(
                    'features.adminForm.sidebar.fields.shortText.prefill.lock.label',
                  )}
                  description={t(
                    'features.adminForm.sidebar.fields.shortText.prefill.lock.description',
                  )}
                />
              )}
            />
          </FormControl>
        ) : null}
      </Box>
      <FormFieldDrawerActions
        isLoading={isLoading}
        buttonText={buttonText}
        handleClick={handleUpdateField}
        handleCancel={handleCancel}
      />
    </CreatePageDrawerContentContainer>
  )
}
