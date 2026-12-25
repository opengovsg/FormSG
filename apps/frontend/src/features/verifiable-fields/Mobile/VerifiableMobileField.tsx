import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, VisuallyHidden } from '@chakra-ui/react'

import { baseMobileValidationFn } from '~utils/fieldValidation'
import { MobileFieldInput, MobileFieldProps } from '~templates/Field/Mobile'
import { MobileFieldSchema } from '~templates/Field/types'

import { VerifiableFieldContainer } from '../components/VerifiableFieldContainer'
import { VerifiableFieldSchema } from '../types'
import { useVerifiableField } from '../VerifiableFieldContext'
import { VerifiableFieldProvider } from '../VerifiableFieldProvider'

export type VerifiableMobileFieldSchema =
  VerifiableFieldSchema<MobileFieldSchema>

export interface VerifiableMobileFieldProps extends MobileFieldProps {
  schema: VerifiableMobileFieldSchema
  disableRequiredValidation?: boolean
}

/**
 * @example
 * { value: '+65 9876 5432', signature: some-signature }
 */
const InnerVerifiableMobileField = ({
  schema,
  disableRequiredValidation,
  ...formContainerProps
}: VerifiableMobileFieldProps): JSX.Element => {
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
        'features.publicForm.components.fields.verification.mobileField.verified',
      )
    }
    return t(
      'features.publicForm.components.fields.verification.mobileField.requiresVerification',
    )
  }, [hasSignature, t])

  return (
    <VerifiableFieldContainer schema={schema} {...formContainerProps}>
      <Box w="100%">
        <VisuallyHidden id={`verifiable-description-${schema._id}`}>
          {a11yLabel}
        </VisuallyHidden>
        <MobileFieldInput
          schema={schema}
          disableRequiredValidation={disableRequiredValidation}
          handleInputChange={handleInputChange}
          phoneNumberInputProps={{
            isSuccess: hasSignature,
            onKeyDown: handleKeyDown,
            'aria-describedby': `verifiable-description-${schema._id}`,
          }}
        />
      </Box>
    </VerifiableFieldContainer>
  )
}

export const VerifiableMobileField = ({
  schema,
  ...props
}: VerifiableMobileFieldProps) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'utils.fieldValidation',
  })
  const validateInputForVfn = useMemo(
    () => baseMobileValidationFn(schema, t),
    [schema, t],
  )

  return (
    <VerifiableFieldProvider
      schema={schema}
      validateInputForVfn={validateInputForVfn}
    >
      <InnerVerifiableMobileField schema={schema} {...props} />
    </VerifiableFieldProvider>
  )
}
