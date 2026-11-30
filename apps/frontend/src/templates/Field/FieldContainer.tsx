/**
 * Field container layout that all rendered form fields share.
 * @precondition There must be a parent `react-hook-form#FormProvider`
 * component as this component relies on methods the FormProvider component
 * provides.
 */
import { useRef } from 'react'
import { FieldError, useFormState } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  Box,
  chakra,
  FormControl,
  Grid,
  HStack,
  useDisclosure,
} from '@chakra-ui/react'
import { get } from 'lodash'

import { FormColorTheme, Language } from 'formsg-shared/types/form'

import { getValueInSelectedLanguage } from '~utils/multiLanguage'
import Badge from '~components/Badge'
import FormErrorMessage from '~components/FormControl/FormErrorMessage'
import FormLabel from '~components/FormControl/FormLabel'
import Tooltip from '~components/Tooltip'

import { FormFieldWithQuestionNo } from '~features/form/types'

export type BaseFieldProps = {
  schema: Pick<
    FormFieldWithQuestionNo,
    | '_id'
    | 'required'
    | 'description'
    | 'title'
    | 'disabled'
    | 'questionNumber'
    | 'titleTranslations'
    | 'descriptionTranslations'
  >
  /**
   * Color theme of form, if available. Defaults to `FormColorTheme.Blue`
   */
  colorTheme?: FormColorTheme
  /**
   * Optional key of error to display in form error message.
   * If not provided, will default to given `schema._id`.
   */
  errorKey?: string

  /**
   * Whether or not the field was prefilled.
   */
  isPrefilled?: boolean

  /**
   * Badge naming where the field's value comes from, shown next to the
   * question name, e.g. "Myinfo", also used for login identity fields.
   */
  sourceBadge?: string
  hasVerifiedMyinfoValue?: boolean

  /**
   * Badge naming the login that fills the field, shown before `sourceBadge`,
   * e.g. "Singpass" on the NRIC/FIN login identity field.
   */
  loginBadge?: string

  /**
   * Optional specification for error message variant.
   */
  errorVariant?: 'white'
  /**
   * Better visibility of values in the disabled component when set to true.
   */
  isHighContrast?: boolean
}

export interface FieldContainerProps extends BaseFieldProps {
  children: React.ReactNode
}

export const FieldContainer = ({
  schema,
  children,
  errorKey,
  sourceBadge,
  hasVerifiedMyinfoValue,
  loginBadge,
  errorVariant,
  isHighContrast,
}: FieldContainerProps): JSX.Element => {
  const { i18n, t } = useTranslation()
  const badgeRef = useRef<HTMLButtonElement>(null)
  const { isOpen, onOpen, onClose } = useDisclosure()
  const { errors, isSubmitting, isValid } = useFormState({ name: schema._id })

  const error: FieldError | undefined = get(errors, errorKey ?? schema._id) as
    | FieldError
    | undefined
  const selectedLanguage = i18n.language as Language

  const title = getValueInSelectedLanguage({
    defaultValue: schema.title,
    translations: schema.titleTranslations,
    selectedLanguage,
  })
  const description = getValueInSelectedLanguage({
    defaultValue: schema.description,
    translations: schema.descriptionTranslations,
    selectedLanguage,
  })

  const sourceTag = sourceBadge && (
    <Badge variant="subtle" colorScheme="secondary">
      {sourceBadge}
    </Badge>
  )

  return (
    <FormControl
      isRequired={schema.required}
      isDisabled={schema.disabled}
      isReadOnly={isValid && isSubmitting}
      isInvalid={!!error}
      id={schema._id}
    >
      <Grid
        gridTemplateAreas={"'formlabel myinfobadge'"}
        gridTemplateColumns={'1fr auto'}
      >
        <FormLabel
          useMarkdownForDescription
          gridArea="formlabel"
          questionNumber={
            schema.questionNumber ? `${schema.questionNumber}.` : undefined
          }
          isHighContrast={isHighContrast}
          description={description}
        >
          {title}
        </FormLabel>
        {(loginBadge || sourceBadge) && (
          <HStack gridArea="myinfobadge" spacing="0.5rem" align="start">
            {loginBadge && (
              <Badge variant="subtle" colorScheme="secondary">
                {loginBadge}
              </Badge>
            )}
            {hasVerifiedMyinfoValue ? (
              <Tooltip
                label={t(
                  'features.publicForm.components.formFields.verifiedMyinfoExplanation',
                )}
                isOpen={isOpen}
                onOpen={onOpen}
                onClose={onClose}
                closeOnClick={false}
              >
                <chakra.button type="button" ref={badgeRef} onClick={onOpen}>
                  {sourceTag}
                </chakra.button>
              </Tooltip>
            ) : (
              sourceTag
            )}
          </HStack>
        )}
      </Grid>
      {hasVerifiedMyinfoValue ? (
        <Box
          onMouseEnter={onOpen}
          onMouseLeave={onClose}
          onClick={() => {
            badgeRef.current?.focus()
            onOpen()
          }}
          sx={{ '& :disabled': { pointerEvents: 'none' } }}
        >
          {children}
        </Box>
      ) : (
        children
      )}
      <FormErrorMessage variant={errorVariant}>
        {error?.message}
      </FormErrorMessage>
    </FormControl>
  )
}
