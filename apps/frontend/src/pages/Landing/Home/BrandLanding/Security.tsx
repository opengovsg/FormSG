import './security.css'

import { useTranslation } from 'react-i18next'
import { VisuallyHidden } from '@chakra-ui/react'

import { Block } from '~features/brand/illustrations/Block'
import { ScreenFrame } from '~features/brand/illustrations/ScreenFrame'

import { BrandSection } from './BrandSection'

const fields = ['name', 'email', 'amount'] as const
const mask = '••••••••'
const SampleResponse = () => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.brandLanding.security',
  })
  return (
    <div className="v6b-security-sample">
      <div className="v6b-security-blocks" aria-hidden="true">
        <Block icon="document" size="var(--v6b-block-size)" />
        <Block
          icon="lock"
          size="var(--v6b-block-size)"
          colour="mint"
          shape="arch"
        />
        <Block
          icon="check"
          size="var(--v6b-block-size)"
          colour="blue"
          shape="circle"
        />
      </div>
      <ScreenFrame
        heading={t('sample')}
        headingAs="h3"
        className="v6b-security-card"
      >
        <dl>
          {fields.map((field) => (
            <div key={field}>
              <dt>{t(field)}</dt>
              <dd>
                <span aria-hidden="true">{mask}</span>
                <VisuallyHidden>{t('masked')}</VisuallyHidden>
              </dd>
            </div>
          ))}
        </dl>
      </ScreenFrame>
    </div>
  )
}

export const Security = () => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.brandLanding.security',
  })
  return (
    <BrandSection
      isInsetPanel
      mobilePadding="44px 20px"
      id="security"
      className="v6b-security"
      aria-labelledby="v6b-security-title"
    >
      <div className="v6b-security-grid">
        <div className="v6b-security-copy">
          <h2 id="v6b-security-title" data-display="section">
            {t('heading')}
          </h2>
          <p>{t('description')}</p>
          <dl>
            <dt>{t('classification')}</dt>
            <dd>{t('classificationLimit')}</dd>
            <dt>{t('sensitivity')}</dt>
            <dd>{t('sensitivityLimit')}</dd>
          </dl>
        </div>
        <SampleResponse />
      </div>
    </BrandSection>
  )
}
