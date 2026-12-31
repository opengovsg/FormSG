import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Link as ReactLink } from 'react-router'
import { Text } from '@chakra-ui/react'

import { PaymentChannel } from 'formsg-shared/types'
import { FormResponseMode, FormSettings } from 'formsg-shared/types/form'

import InlineMessage from '~components/InlineMessage'
import Link from '~components/Link'
import Toggle from '~components/Toggle'

import { useMutateFormSettings } from '../../mutations'

interface FormSingleSubmissionPerNricToggleProps {
  settings: FormSettings
  isDisabled: boolean
}

export const FormSingleSubmissionToggle = ({
  settings,
  isDisabled,
}: FormSingleSubmissionPerNricToggleProps): JSX.Element => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.adminForm.settings.singpass.singleSubmission',
  })
  const { mutateIsSingleSubmission } = useMutateFormSettings()
  const isSingleSubmission = !!settings?.isSingleSubmission
  const isLoading = !settings || mutateIsSingleSubmission.isLoading

  const isPaymentsEnabled =
    settings &&
    settings.responseMode === FormResponseMode.Encrypt &&
    (settings.payments_channel.channel !== PaymentChannel.Unconnected ||
      settings.payments_field.enabled)

  const handleToggleIsSingleSubmission = useCallback(() => {
    if (isLoading) return
    const nextIsSingleSubmission = !settings.isSingleSubmission
    return mutateIsSingleSubmission.mutate(nextIsSingleSubmission)
  }, [settings, isLoading, mutateIsSingleSubmission])

  return (
    <>
      <Toggle
        containerStyles={{ opacity: isDisabled ? 0.8 : 1 }}
        isDisabled={isDisabled || isPaymentsEnabled}
        isLoading={isLoading}
        isChecked={isSingleSubmission}
        label={t('label')}
        onChange={handleToggleIsSingleSubmission}
      />
      {isPaymentsEnabled ? (
        <InlineMessage mt="1rem">
          <Text>
            {t('paymentsBefore')}{' '}
            <Link as={ReactLink} to={'payments'}>
              {t('paymentsLink')}
            </Link>
            {t('paymentsAfter')}
          </Text>
        </InlineMessage>
      ) : null}
    </>
  )
}
