import { Trans, useTranslation } from 'react-i18next'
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
      {timer > 0 ? (
        // Wrapped so that the button's flex layout keeps the label as one item
        <span>
          <Trans
            t={t}
            i18nKey="features.publicForm.components.fields.verification.resend.countdownLabel"
            values={{ timer }}
            components={{
              countdown: <Text as="span" data-visual-test="transparent" />,
            }}
          />
        </span>
      ) : (
        t('features.publicForm.components.fields.verification.resend.label')
      )}
    </Button>
  )
}
