import { Trans, useTranslation } from 'react-i18next'
import { Link as ReactLink, useLocation } from 'react-router'
import { Box, Flex } from '@chakra-ui/react'

import { LOGIN_ROUTE } from '~constants/routes'
import { useIsMobile } from '~hooks/useIsMobile'
import Button from '~components/Button'
import Link from '~components/Link'

import { HeroIllustration } from '~features/brand/illustrations'
import { ArrangeBlocks } from '~features/brand/magnets'

export const Hero = () => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.brandLanding',
  })
  const { search } = useLocation()
  const mobile = useIsMobile()
  return (
    <section className="v6b-hero">
      <Box data-magnet-protect="">
        <h1 data-display="hero">
          <Trans
            i18nKey="features.brandLanding.hero.title"
            components={{
              accent: <span style={{ color: 'var(--brand-blue)' }} />,
              agency: <span className="v6b-line" />,
              last: <span className="v6b-last" />,
            }}
          />
        </h1>
        <p>{t('hero.description')}</p>
        <Flex
          align="center"
          justify={{ base: 'center', md: 'start' }}
          wrap="wrap"
          rowGap={3}
          columnGap={6}
        >
          <Button isFullWidth={mobile} as={ReactLink} to={LOGIN_ROUTE}>
            {t('create')}
          </Button>
          <Link
            href={search + '#how-it-works'}
            gap={1}
            variant="standalone"
            display="inline-flex"
            alignItems="center"
            minH="2.75rem"
          >
            {t('hero.tour')} <span aria-hidden="true">↓</span>
          </Link>
        </Flex>
      </Box>
      <Box
        w="100%"
        maxW={{ base: '28rem', md: 'none' }}
        mx="auto"
        textAlign="center"
      >
        <HeroIllustration description={t('hero.artwork')} />
        <ArrangeBlocks />
      </Box>
    </section>
  )
}
