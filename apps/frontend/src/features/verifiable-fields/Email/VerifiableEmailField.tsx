import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, VisuallyHidden } from '@chakra-ui/react'

import { baseEmailValidationFn } from '~utils/fieldValidation'
import { EmailFieldInput, EmailFieldProps } from '~templates/Field/Email'
import { EmailFieldSchema } from '~templates/Field/types'

import { VerifiableFieldContainer } from '../components/VerifiableFieldContainer'
import { VerifiableFieldSchema } from '../types'
import { useVerifiableField } from '../VerifiableFieldContext'
import { VerifiableFieldProvider } from '../VerifiableFieldProvider'

export type VerifiableEmailFieldSchema = VerifiableFieldSchema<EmailFieldSchema>

export interface VerifiableEmailFieldProps extends EmailFieldProps {
  schema: VerifiableEmailFieldSchema
  disableRequiredValidation?: boolean
}

/**
 * @example
 * { value: 'form@open.gov.sg', signature: some-signature }
 */
const InnerVerifiableEmailField = ({
  schema,
  disableRequiredValidation,
  ...formContainerProps
}: VerifiableEmailFieldProps): JSX.Element => {
  const { t } = useTranslation()
  const { handleInputChange, handleVfnButtonClick, hasSignature } =
    useVerifiableField()
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      // Attempt to open verification box on enter.
      handleVfnButtonClick()
    }
  }

  const a11yLabel = useMemo(() => {
    if (hasSignature) {
      return t(
        'features.publicForm.components.fields.verification.emailField.verified',
      )
    }
    return t(
      'features.publicForm.components.fields.verification.emailField.requiresVerification',
    )
  }, [hasSignature, t])
  return (
    <VerifiableFieldContainer schema={schema} {...formContainerProps}>
      <Box w="100%">
        <VisuallyHidden id={`verifiable-description-${schema._id}`}>
          {a11yLabel}
        </VisuallyHidden>
        <EmailFieldInput
          schema={schema}
          disableRequiredValidation={disableRequiredValidation}
          handleInputChange={handleInputChange}
          isHighContrast={formContainerProps.isHighContrast}
          inputProps={{
            isSuccess: hasSignature,
            onKeyDown: handleKeyDown,
            'aria-describedby': `verifiable-description-${schema._id}`,
          }}
        />
      </Box>
    </VerifiableFieldContainer>
  )
}

export const VerifiableEmailField = ({
  schema,
  ...props
}: VerifiableEmailFieldProps) => {
  const { t } = useTranslation()
  const { t: tFieldValidation } = useTranslation('translation', {
    keyPrefix: 'utils.fieldValidation',
  })
  const validateInputForVfn = baseEmailValidationFn({
    schema,
    t: tFieldValidation,
    validationErrorMessages: t(
      'features.publicForm.components.fields.email.validation',
      { allowObjects: true },
    ),
  })
  return (
    <VerifiableFieldProvider
      schema={schema}
      validateInputForVfn={validateInputForVfn}
    >
      <InnerVerifiableEmailField schema={schema} {...props} />
    </VerifiableFieldProvider>
  )
}
