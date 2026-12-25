import { forwardRef, useMemo } from 'react'
import { Controller, get, useFormContext, useFormState } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  Box,
  CheckboxGroup as ChakraCheckboxGroup,
  CheckboxGroupProps as ChakraCheckboxGroupProps,
  FormControl,
  useMultiStyleConfig,
} from '@chakra-ui/react'

import { FormColorTheme, Language } from 'formsg-shared/types'

import { CHECKBOX_THEME_KEY } from '~theme/components/Checkbox'
import { useCheckboxValidationRules } from '~utils/fieldValidation'
import { getFieldOptionsInSelectedLanguage } from '~utils/multiLanguage'
import Checkbox from '~components/Checkbox'
import { CheckboxProps } from '~components/Checkbox/Checkbox'
import FormErrorMessage from '~components/FormControl/FormErrorMessage'

import { BaseFieldProps, FieldContainer } from '../FieldContainer'
import { CheckboxFieldInputs, CheckboxFieldSchema } from '../types'

import {
  CHECKBOX_OTHERS_INPUT_KEY,
  CHECKBOX_OTHERS_INPUT_VALUE,
} from './constants'

export interface CheckboxFieldProps extends BaseFieldProps {
  schema: CheckboxFieldSchema
  disableRequiredValidation?: boolean
}

/**
 * @precondition Must have a parent `react-hook-form#FormProvider` component.
 */
export const CheckboxField = ({
  schema,
  disableRequiredValidation,
  colorTheme = FormColorTheme.Blue,
  isHighContrast,
}: CheckboxFieldProps): JSX.Element => {
  const { t, i18n } = useTranslation()
  const fieldColorScheme = useMemo(
    () => `theme-${colorTheme}` as const,
    [colorTheme],
  )
  const styles = useMultiStyleConfig(CHECKBOX_THEME_KEY, {
    colorScheme: fieldColorScheme,
  })

  const othersInputName = useMemo(
    () => `${schema._id}.${CHECKBOX_OTHERS_INPUT_KEY}` as const,
    [schema._id],
  )
  const checkboxInputName = useMemo(
    () => `${schema._id}.value` as const,
    [schema._id],
  )

  const validationRules = useCheckboxValidationRules(
    schema,
    disableRequiredValidation,
  )

  const englishCheckboxOptions = schema.fieldOptions
  const selectedLanguage = i18n.language as Language

  const { register, getValues, control, trigger } =
    useFormContext<CheckboxFieldInputs>()
  const { isValid, isSubmitting, errors } = useFormState<CheckboxFieldInputs>({
    name: schema._id,
  })

  const fieldOptions = getFieldOptionsInSelectedLanguage({
    defaultValue: englishCheckboxOptions,
    translations: schema.fieldOptionsTranslations,
    selectedLanguage,
  })

  const othersValidationRules = useMemo(
    () => ({
      validate: (value?: string) => {
        const currCheckedVals = getValues(checkboxInputName)
        return (
          !(
            Array.isArray(currCheckedVals) &&
            currCheckedVals.includes(CHECKBOX_OTHERS_INPUT_VALUE)
          ) ||
          !!value ||
          t(
            'features.publicForm.components.fields.option.otherInvalidInputError',
          )
        )
      },
    }),
    [checkboxInputName, getValues, t],
  )
  return (
    <FieldContainer
      schema={schema}
      errorKey={checkboxInputName}
      isHighContrast={isHighContrast}
    >
      <Box aria-label={`${schema.questionNumber}. ${schema.title}`} role="list">
        <Controller
          name={checkboxInputName}
          control={control}
          rules={validationRules}
          render={({ field: { ref, onBlur, value, ...field } }) => (
            <CheckboxGroup
              {...field}
              value={value}
              // Chakra appends in click order. Store selections in the
              // form's option order (Others last) so responses read the
              // same no matter the order respondents clicked in.
              onChange={(selected) => {
                const order = [
                  ...englishCheckboxOptions,
                  CHECKBOX_OTHERS_INPUT_VALUE,
                ]
                field.onChange(
                  [...selected].sort(
                    (a, b) =>
                      order.indexOf(String(a)) - order.indexOf(String(b)),
                  ),
                )
              }}
            >
              {fieldOptions.map((o, idx) => (
                <Checkbox
                  name={checkboxInputName}
                  colorScheme={fieldColorScheme}
                  key={idx}
                  // Value will always be the default english field option
                  // so that upon form submission, the selected value submitted
                  // and collected will always be the english field option regardless
                  // of the language of the form.
                  value={englishCheckboxOptions[idx]}
                  aria-label={o}
                  onBlur={idx === 0 ? onBlur : undefined}
                  {...(idx === 0 ? { ref } : {})}
                  isHighContrast={isHighContrast}
                >
                  {o}
                </Checkbox>
              ))}
              {fieldOptions.length === 1 ? (
                // React-hook-form quirk where the value will not be set in an array if there is only a single checkbox option.
                // This is a workaround to set the value in an array by registering a hidden checkbox with the same id.
                // See https://github.com/react-hook-form/react-hook-form/issues/7834#issuecomment-1040735711.
                <input type="checkbox" hidden value="" />
              ) : null}
              {schema.othersRadioButton ? (
                <Checkbox.OthersWrapper
                  colorScheme={fieldColorScheme}
                  disabled={schema.disabled}
                >
                  <FormControl
                    isRequired={schema.required}
                    isDisabled={schema.disabled}
                    isReadOnly={isValid && isSubmitting}
                    isInvalid={!!get(errors, othersInputName)}
                  >
                    <OtherCheckboxField
                      name={checkboxInputName}
                      colorScheme={fieldColorScheme}
                      value={CHECKBOX_OTHERS_INPUT_VALUE}
                      isInvalid={!!get(errors, checkboxInputName)}
                      {...(isHighContrast && { variant: 'highContrast' })}
                      onChange={() => {
                        trigger(othersInputName)
                      }}
                    />
                    <Checkbox.OthersInput
                      colorScheme={fieldColorScheme}
                      aria-label={t(
                        'features.publicForm.components.fields.option.othersResponseAriaLabel',
                      )}
                      // Grey out the "Others" input when the user has selected
                      // option(s) that do not include "Others", to make it clear
                      // that text typed here will not be submitted.
                      isDisabled={
                        schema.disabled ||
                        (Array.isArray(value) &&
                          value.length > 0 &&
                          !value.includes(CHECKBOX_OTHERS_INPUT_VALUE))
                      }
                      {...register(othersInputName, othersValidationRules)}
                      {...(isHighContrast && { variant: 'highContrast' })}
                    />
                    <FormErrorMessage
                      ml={styles.othersInput?.ml as string}
                      mb={0}
                    >
                      {get(errors, `${othersInputName}.message`)}
                    </FormErrorMessage>
                  </FormControl>
                </Checkbox.OthersWrapper>
              ) : null}
            </CheckboxGroup>
          )}
        />
      </Box>
    </FieldContainer>
  )
}

interface CheckboxGroupProps extends Omit<ChakraCheckboxGroupProps, 'value'> {
  value: false | string[]
}
const CheckboxGroup = ({ children, value, ...props }: CheckboxGroupProps) => (
  <ChakraCheckboxGroup {...props} value={!value ? undefined : value}>
    {children}
  </ChakraCheckboxGroup>
)

interface OtherCheckboxFieldProps extends CheckboxProps {
  value: string
}
const OtherCheckboxField = forwardRef<
  HTMLInputElement,
  OtherCheckboxFieldProps
>((props, ref) => <Checkbox.OthersCheckbox {...props} ref={ref} />)
