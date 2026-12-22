import { useTranslation } from 'react-i18next'
import { Text } from '@chakra-ui/react'

import { SINGPASS_PARTNER_SUPPORT_LINK } from 'formsg-shared/constants/links'
import { FormAuthType } from 'formsg-shared/types/form'

import Link from '~components/Link'

interface EsrvcHelperTextProps {
  authType: FormAuthType
}

export const EsrvcHelperText = ({
  authType,
}: EsrvcHelperTextProps): JSX.Element => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.adminForm.settings.singpass.esrvcHelperText',
  })
  switch (authType) {
    case FormAuthType.CP:
    case FormAuthType.MyInfo:
      return (
        <Text textStyle="body-2" color="secondary.400">
          {t('contact')}{' '}
          <Link isExternal href={SINGPASS_PARTNER_SUPPORT_LINK}>
            {t('partnerSupport')}
          </Link>{' '}
          {t('forEsrvcId')}
        </Text>
      )
    default:
      return <></>
  }
}
