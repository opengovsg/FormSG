import { useTranslation } from 'react-i18next'
import { Text } from '@chakra-ui/react'

import Button, { ButtonProps } from '~components/Button'

export interface ResendOtpButtonProps extends ButtonProps {
  timer: number
  isDisabled: boolean
  isLoading: boolean
  onButtonClick: () => void
}

// Exported for testing
export const ResendOtpButton = ({
  isDisabled,
  isLoading,
  onButtonClick,
  timer,
  ...buttonProps
}: ResendOtpButtonProps): JSX.Element => {
  const { t } = useTranslation()
  return (
    <Button
      isDisabled={isDisabled}
      isLoading={isLoading}
      onClick={onButtonClick}
      type="button"
      variant="reverse"
      colorScheme="primary"
      {...buttonProps}
    >
      {t('features.publicForm.components.fields.verification.resend.label')}
      <Text as="span" data-visual-test="transparent">
        {timer > 0 && ` in ${timer}s`}
      </Text>
    </Button>
  )
}
