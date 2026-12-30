import '~features/brand/tokens/landing.css'
import './layout.css'

import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'

import { AppFooter } from '~/app/AppFooter'
import { AppPublicHeader } from '~/app/AppPublicHeader'

import { LANDING_ROUTE } from '~constants/routes'

import Wordmark from '~features/brand/logos/formsg.svg?react'

import { Hero } from './Hero'
import { Statistics } from './Statistics'

const BrandLanding = () => {
  const { search, hash } = useLocation()
  // Native fragment navigation can run before the lazy landing bundle mounts.
  useEffect(() => {
    if (hash === '#main') {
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
        wrapActions
        containerProps={{
          bg: 'white',
          px: 'var(--landing-edge)',
          py: 4,
          flexWrap: 'wrap',
          rowGap: 2,
        }}
      />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Statistics />
      </main>
      <AppFooter appName={t('appName')} />
    </div>
  )
}

export default BrandLanding
