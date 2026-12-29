import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Center, Divider, HStack, Link } from '@chakra-ui/react'

import { DEFAULT_FOOTER_ICON_LINK } from '~components/Footer/common/constants'

const Wordmark = lazy<React.ComponentType<React.SVGProps<SVGSVGElement>>>(() =>
  import('~features/brand/logos/formsg.svg?react').catch(() => ({
    default: () => <BrandName />,
  })),
)

const BrandName = () => {
  const { t } = useTranslation()
  return <>{t('features.brandLanding.appName')}</>
}

export const LoginWordmark = ({ compact = false }: { compact?: boolean }) => {
  const { t } = useTranslation()
  return (
    <Center
      as="span"
      w={compact ? '6.22rem' : '8.3rem'}
      h={compact ? '1.125rem' : '1.5rem'}
      sx={compact ? { '& svg :is(path,rect)': { fill: '#344361' } } : undefined}
    >
      <Suspense fallback={<BrandName />}>
        <Wordmark
          role="img"
          aria-label={t('features.brandLanding.appName')}
          style={{ width: '100%', height: '100%' }}
        />
      </Suspense>
    </Center>
  )
}

export const LoginMarks = () => (
  <HStack justify="center" spacing="1.5rem" h="2.25rem">
    <Link
      isExternal
      href={window.location.origin}
      aria-label="Link to application homepage"
      title="Link to application homepage"
      colorScheme="secondary"
    >
      <LoginWordmark compact />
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
