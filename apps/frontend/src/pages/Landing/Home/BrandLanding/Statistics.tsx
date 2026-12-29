import { useTranslation } from 'react-i18next'
import { Skeleton, VisuallyHidden } from '@chakra-ui/react'

import { Block } from '~features/brand/illustrations'
import { AgencyLogoRail } from '~features/brand/rail'

import { useLanding } from '../queries'

const format = new Intl.NumberFormat('en-SG', {
  notation: 'compact',
  maximumFractionDigits: 0,
})
const exact = new Intl.NumberFormat('en-SG')
const metrics = [
  { key: 'agencyCount', icon: 'person', colour: 'mint', shape: 'arch' },
  { key: 'formCount', icon: 'document', colour: 'pastelBlue', shape: 'square' },
  { key: 'submissionCount', icon: 'check', colour: 'peach', shape: 'circle' },
] as const

export const Statistics = () => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.brandLanding.stats',
  })
  const { data, isLoading, isError } = useLanding()
  const available =
    !isError && data && metrics.every(({ key }) => Number.isFinite(data[key]))
  return (
    <section className="v6b-panel v6b-adoption" id="adoption">
      <h2 data-display="section">{t('heading')}</h2>
      {(isLoading || available) && (
        <ul aria-busy={isLoading}>
          {metrics.map(({ key, icon, colour, shape }) => (
            <li key={key}>
              <Block
                magnet={'Statistics ' + icon}
                icon={icon}
                colour={colour}
                shape={shape}
                size="var(--stat-icon)"
              />
              {available ? (
                <>
                  <span aria-hidden="true" data-display="stat">
                    {format.format(data[key])}
                  </span>
                  <VisuallyHidden>{exact.format(data[key])} </VisuallyHidden>
                </>
              ) : (
                <Skeleton h="1.1em" w="70%" mx="auto" data-display="stat" />
              )}
              <span className="v6b-stat-label">{t(key)}</span>
            </li>
          ))}
        </ul>
      )}
      <div data-magnet-protect="">
        <AgencyLogoRail
          listLabel={t('list')}
          pauseLabel={t('pause')}
          playLabel={t('play')}
        />
      </div>
    </section>
  )
}
