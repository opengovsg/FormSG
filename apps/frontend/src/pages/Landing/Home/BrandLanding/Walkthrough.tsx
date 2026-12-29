import './walkthrough.css'

import { useTranslation } from 'react-i18next'

import { Block } from '~features/brand/illustrations/Block'

import { BrandSection } from './BrandSection'
import {
  ApprovalScreen,
  BuilderScreen,
  ResponseScreen,
} from './WalkthroughScreens'

const steps = [
  {
    name: 'build',
    Screen: BuilderScreen,
    tiles: [
      {
        icon: 'add',
        shape: 'circle',
        colour: 'pastelBlue',
      },
      {
        icon: 'cursor',
        shape: 'square',
        colour: 'blush',
      },
    ],
  },
  {
    name: 'collect',
    Screen: ResponseScreen,
    tiles: [
      {
        icon: 'person',
        shape: 'arch',
        colour: 'blush',
      },
      {
        icon: 'document',
        shape: 'square',
        colour: 'mint',
      },
    ],
  },
  {
    name: 'approve',
    Screen: ApprovalScreen,
    tiles: [
      {
        icon: 'check',
        shape: 'circle',
        colour: 'mint',
      },
      {
        icon: 'mail',
        shape: 'arch',
        colour: 'pastelBlue',
      },
    ],
  },
] as const

export const Walkthrough = () => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.brandLanding.walkthrough',
  })
  return (
    <BrandSection
      className="v6b-walk"
      id="how-it-works"
      tabIndex={-1}
      aria-labelledby="v6b-walk-title"
    >
      <header>
        <h2 data-display="section" id="v6b-walk-title">
          {t('title')}
        </h2>
        <p>{t('subtitle')}</p>
      </header>
      <div className="v6b-steps">
        {steps.map(({ name, Screen, tiles }, index) => (
          <div key={name} className="v6b-step" data-step={name}>
            <div className="v6b-step-copy">
              <div className="v6b-step-art">
                {tiles.map((tile) => (
                  <Block key={tile.icon} {...tile} size="var(--tile)" />
                ))}
              </div>
              <h3 data-display="step">
                <span className="v6b-marker" aria-hidden="true">
                  {index + 1}
                </span>
                {t(`${name}.title`)}
              </h3>
              <p>{t(`${name}.body`)}</p>
            </div>
            <div className="v6b-walk-demo">
              <Screen />
            </div>
          </div>
        ))}
      </div>
    </BrandSection>
  )
}
