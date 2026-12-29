import '~features/brand/tokens/landing.css'
import './layout.css'

import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { Flex } from '@chakra-ui/react'

import { AppFooter } from '~/app/AppFooter'
import { AppPublicHeader } from '~/app/AppPublicHeader'

import {
  FORM_GUIDE,
  GUIDE_DATA_CLASSIFICATION,
  GUIDE_E2EE,
  OGP_FORMSG_REPO,
} from '~constants/links'
import { LANDING_ROUTE } from '~constants/routes'
import Link from '~components/Link'

import Wordmark from '~features/brand/logos/formsg.svg?react'
import { ArrangeBlocks, MagneticArea } from '~features/brand/magnets'

import { CallToAction } from './CallToAction'
import { Hero } from './Hero'
import { Security } from './Security'
import { Statistics } from './Statistics'
import { Templates } from './Templates'
import { Testimonial } from './Testimonial'
import { Walkthrough } from './Walkthrough'

const BrandLanding = () => {
  const { search, hash } = useLocation()
  // Native fragment navigation can run before the lazy landing bundle mounts.
  useEffect(() => {
    if (hash === '#how-it-works' || hash === '#main') {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    }
  }, [hash])
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.brandLanding',
  })
  return (
    <div data-brand-landing="">
      <a className="v6b-skip" href={search + '#main'}>
        {t('skip')}
      </a>
      <AppPublicHeader
        homeHref={LANDING_ROUTE}
        guideLabel={t('guideLabel')}
        logo={
          <Wordmark
            role="img"
            aria-label={t('home')}
            style={{ width: 'clamp(6.5rem, 12vw, 9rem)', height: 'auto' }}
          />
        }
        containerProps={{
          bg: 'white',
          px: 'var(--landing-edge)',
          py: 4,
          flexWrap: 'wrap',
          rowGap: 2,
          sx: {
            '& > .chakra-stack': {
              flexWrap: 'wrap',
              maxWidth: '100%',
              gap: 'clamp(8px, 3vw, 40px)',
            },
          },
        }}
      />
      <main id="main" tabIndex={-1}>
        <MagneticArea mode="landing">
          <Hero />
          <Statistics />
          <Security />
          <Walkthrough />
          <Templates />
          <Testimonial />
          <CallToAction />
          <details className="v6b-art-controls" data-magnet-protect="">
            <summary>{t('artControls')}</summary>
            <ArrangeBlocks />
          </details>
        </MagneticArea>
      </main>
      <Flex
        wrap="wrap"
        columnGap={6}
        rowGap={3}
        px="var(--landing-edge)"
        mb={6}
        justify="center"
      >
        <Link href={GUIDE_DATA_CLASSIFICATION}>
          {t('closing.classification')}
        </Link>
        <Link href={GUIDE_E2EE}>{t('closing.encryption')}</Link>
        <Link href={FORM_GUIDE}>{t('closing.faq')}</Link>
        <Link href={OGP_FORMSG_REPO}>GitHub</Link>
      </Flex>
      <AppFooter appName="FormSG" />
    </div>
  )
}

export default BrandLanding
