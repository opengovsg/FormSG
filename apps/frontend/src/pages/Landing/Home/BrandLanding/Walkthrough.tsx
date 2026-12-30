import './walkthrough.css'

import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Block } from '~features/brand/illustrations'

import { type Claim, staffClaim } from './staffClaim'
import {
  ApprovalScreen,
  BuilderScreen,
  ResponseScreen,
} from './WalkthroughScreens'

const steps = [
  {
    name: 'build',
    tiles: [
      {
        icon: 'add',
        shape: 'circle',
        colour: 'pastelBlue',
        label: 'build.addBlock',
      },
      {
        icon: 'cursor',
        shape: 'square',
        colour: 'blush',
        label: 'build.cursorBlock',
      },
    ],
  },
  {
    name: 'collect',
    tiles: [
      {
        icon: 'person',
        shape: 'arch',
        colour: 'blush',
        label: 'collect.personBlock',
      },
      {
        icon: 'document',
        shape: 'square',
        colour: 'mint',
        label: 'collect.documentBlock',
      },
    ],
  },
  {
    name: 'approve',
    tiles: [
      {
        icon: 'check',
        shape: 'circle',
        colour: 'mint',
        label: 'approve.checkBlock',
      },
      {
        icon: 'mail',
        shape: 'arch',
        colour: 'pastelBlue',
        label: 'approve.mailBlock',
      },
    ],
  },
] as const

// Measure the markers themselves. On mobile they sit centred against the
// heading, while on desktop they sit centred against the entire row.
const useTimeline = () => {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const track = root.querySelector<HTMLElement>('.v6b-track')
    const markers = Array.from(
      root.querySelectorAll<HTMLElement>('.v6b-marker'),
    )
    if (!track || markers.length < 2) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let points: number[] = []
    let visible = true
    const update = () => {
      frame = 0
      const cursor = motion.matches
        ? Infinity
        : window.innerHeight * 0.58 - root.getBoundingClientRect().top
      const progress =
        (cursor - points[0]) /
        Math.max(1, points[points.length - 1] - points[0])
      track.style.setProperty(
        '--progress',
        String(Math.max(0, Math.min(1, progress))),
      )
      markers.forEach((marker, i) =>
        marker.toggleAttribute('data-reached', cursor >= points[i]),
      )
    }
    const measure = () => {
      const top = root.getBoundingClientRect().top
      points = markers.map((marker) => {
        const rect = marker.getBoundingClientRect()
        return rect.top - top + rect.height / 2
      })
      track.style.top = points[0] + 'px'
      track.style.height = points[points.length - 1] - points[0] + 'px'
      cancelAnimationFrame(frame)
      update()
    }
    const schedule = () => {
      if (visible && !frame && !motion.matches)
        frame = requestAnimationFrame(update)
    }
    const visibility =
      window.IntersectionObserver &&
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        if (visible) schedule()
      })
    visibility?.observe(root)
    const observer = window.ResizeObserver && new ResizeObserver(measure)
    observer?.observe(root)
    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    motion.addEventListener('change', measure)
    return () => {
      observer?.disconnect()
      visibility?.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      motion.removeEventListener('change', measure)
      cancelAnimationFrame(frame)
    }
  }, [])
  return ref
}

export const Walkthrough = () => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.brandLanding.walkthrough',
  })
  const [claim, setClaim] = useState<Claim>(staffClaim)
  const timeline = useTimeline()
  return (
    <section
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
      <div ref={timeline} className="v6b-steps">
        <div className="v6b-track" aria-hidden="true" />
        {steps.map(({ name, tiles }, index) => (
          <div key={name} className="v6b-step" data-step={name}>
            <div className="v6b-step-copy">
              <div className="v6b-step-art">
                {tiles.map(({ label, ...tile }) => (
                  <Block
                    key={label}
                    {...tile}
                    magnet={t(label)}
                    size="var(--tile)"
                  />
                ))}
              </div>
              <h3 data-display="step">
                <span
                  className="v6b-marker"
                  data-magnet-protect=""
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                {t(`${name}.title`)}
              </h3>
              <p>{t(`${name}.body`)}</p>
            </div>
            <div className="v6b-walk-demo" data-magnet-protect="">
              {name === 'build' && <BuilderScreen />}
              {name === 'collect' && (
                <ResponseScreen claim={claim} onSelect={setClaim} />
              )}
              {name === 'approve' && (
                <ApprovalScreen key={claim.id} claim={claim} />
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
