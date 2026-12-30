import { useTranslation } from 'react-i18next'
import { Divider, HStack, Link } from '@chakra-ui/react'

import { DEFAULT_FOOTER_ICON_LINK } from '~components/Footer/common/constants'

import { BrandLogo } from '~features/brand/logos/BrandLogo'

export const LoginMarks = () => {
  const { t } = useTranslation()
  return (
    <HStack justify="center" spacing="1.5rem" h="2.25rem">
      <Link
        isExternal
        href={window.location.origin}
        aria-label={t('features.app.publicHeader.logoTitle')}
        colorScheme="secondary"
      >
        <BrandLogo variant="wordmark" tone="navy" width="6.22rem" />
      </Link>
      <Divider orientation="vertical" h="1.5rem" borderColor="#344361" />
      <Link
        isExternal
        href={DEFAULT_FOOTER_ICON_LINK.href}
        title={DEFAULT_FOOTER_ICON_LINK.label}
        colorScheme="secondary"
      >
        <DEFAULT_FOOTER_ICON_LINK.Icon height="1.5rem" fill="#344361" />
      </Link>
    </HStack>
  )
}
