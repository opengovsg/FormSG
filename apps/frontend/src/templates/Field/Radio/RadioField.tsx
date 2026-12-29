import { useMemo } from 'react'
import { Controller, useFormContext, useFormState } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FormControl, useMultiStyleConfig } from '@chakra-ui/react'
import { get } from 'lodash'

import { FormColorTheme, Language } from 'formsg-shared/types'

import { RADIO_THEME_KEY } from '~theme/components/Radio'
import { useRadioValidationRules } from '~utils/fieldValidation'
import { getFieldOptionsInSelectedLanguage } from '~utils/multiLanguage'
import FormErrorMessage from '~components/FormControl/FormErrorMessage'
import Radio, { OthersInput } from '~components/Radio'

import { BaseFieldProps, FieldContainer } from '../FieldContainer'
import { RadioFieldInputs, RadioFieldSchema } from '../types'

import { RADIO_OTHERS_INPUT_KEY, RADIO_OTHERS_INPUT_VALUE } from './constants'

export interface RadioFieldProps extends BaseFieldProps {
  schema: RadioFieldSchema
  disableRequiredValidation?: boolean
}

/**
 * @precondition Must have a parent `react-hook-form#FormProvider` component.
 */
export const RadioField = ({
  schema,
  disableRequiredValidation,
  colorTheme = FormColorTheme.Blue,
  isHighContrast,
}: RadioFieldProps): JSX.Element => {
  const { t, i18n } = useTranslation()
  const fieldColorScheme = useMemo(
    () => `theme-${colorTheme}` as const,
    [colorTheme],
  )
  const styles = useMultiStyleConfig(RADIO_THEME_KEY, {
    colorScheme: fieldColorScheme,
  })

  const othersInputName = useMemo(
    () => `${schema._id}.${RADIO_OTHERS_INPUT_KEY}` as const,
    [schema._id],
  )
  const radioInputName = useMemo(
    () => `${schema._id}.value` as const,
    [schema._id],
  )

  const validationRules = useRadioValidationRules(
    schema,
    disableRequiredValidation,
  )

  const englishRadioOptions = schema.fieldOptions

  const { register, getValues, trigger } = useFormContext<RadioFieldInputs>()
  const { isValid, isSubmitting, errors } = useFormState<RadioFieldInputs>({
    name: schema._id,
  })

  const othersValidationRules = useMemo(
    () => ({
      validate: (value?: string) => {
        return (
          !schema.othersRadioButton ||
          !(getValues(radioInputName) === RADIO_OTHERS_INPUT_VALUE) ||
          !!value ||
          t(
            'features.publicForm.components.fields.option.otherInvalidInputError',
          )
        )
      },
    }),
    [getValues, radioInputName, schema.othersRadioButton, t],
  )

  const fieldOptions = getFieldOptionsInSelectedLanguage({
    defaultValue: englishRadioOptions,
    translations: schema.fieldOptionsTranslations,
    selectedLanguage: i18n.language as Language,
  })

  return (
    <FieldContainer
      schema={schema}
      errorKey={radioInputName}
      isHighContrast={isHighContrast}
    >
      <Controller
        name={radioInputName}
        rules={validationRules}
        defaultValue=""
        // `ref` omitted so the radiogroup will not have a ref and only the
        // radio themselves get the ref.
        render={({ field: { ref, onChange, value, ...rest } }) => (
          <Radio.RadioGroup
            colorScheme={fieldColorScheme}
            {...rest}
            value={value}
            onChange={(nextValue) => {
              onChange(nextValue)
              // Trigger validation of others input if Other radio is selected.
              if (value === RADIO_OTHERS_INPUT_VALUE) trigger(othersInputName)
            }}
            aria-label={`${schema.questionNumber}. ${schema.title}`}
            aria-invalid={
              !!get(errors, radioInputName) || !!get(errors, othersInputName)
            }
            aria-required={schema.required}
          >
            {fieldOptions.map((option, idx) => (
              <Radio
                key={idx}
                // Value will always be the default english field option
                // so that upon form submission, the selected value submitted
                // and collected will always be the english field option regardless
                // of the language of the form.
                value={englishRadioOptions[idx]}
                {...(idx === 0 ? { ref } : {})}
                // Required should apply to radio group rather than individual radio.
                isRequired={false}
                isDisabled={schema.disabled}
              >
                {option}
              </Radio>
            ))}
            {schema.othersRadioButton ? (
              <Radio.OthersWrapper
                colorScheme={fieldColorScheme}
                value={RADIO_OTHERS_INPUT_VALUE}
                disabled={schema.disabled}
              >
                <FormControl
                  isRequired={schema.required}
                  // Grey out the "Others" input unless the "Others" option is
                  // the selected one. This makes it clear that text typed here
                  // will not be submitted when another option is selected.
                  isDisabled={
                    schema.disabled ||
                    (!!value && value !== RADIO_OTHERS_INPUT_VALUE)
                  }
                  isReadOnly={isValid && isSubmitting}
                  isInvalid={!!get(errors, othersInputName)}
                >
                  <OthersInput
                    aria-label={t(
                      'features.publicForm.components.fields.option.othersResponseAriaLabel',
                    )}
                    {...register(othersInputName, othersValidationRules)}
                    isHighContrast={isHighContrast}
                  />
                  <FormErrorMessage
                    ml={styles.othersInput?.ml as string}
                    mb={0}
                  >
                    {/* @ts-expect-error FIXME: type inference */}
                    {get(errors, `${othersInputName}.message`)}
                  </FormErrorMessage>
                </FormControl>
              </Radio.OthersWrapper>
            ) : null}
          </Radio.RadioGroup>
        )}
      />
    </FieldContainer>
  )
}
