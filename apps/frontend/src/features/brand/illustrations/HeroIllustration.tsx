import { useEffect, useRef } from 'react'

import { Block } from './Block'
import Field from './field.svg?react'
import Question from './question.svg?react'

const tiles = [
  {
    icon: 'smile',
    shape: 'none',
    colour: 'transparent',
    x: 65,
    y: 297,
    size: 100,
  },
  { icon: 'pencil', shape: 'circle', colour: 'blush', x: 65, y: 87, size: 100 },
  { icon: 'lock', shape: 'arch', colour: 'mint', x: 173, y: 4, size: 80 },
  { icon: 'check', shape: 'circle', colour: 'green', x: 380, y: 87, size: 100 },
  {
    icon: undefined,
    shape: 'quarter',
    colour: 'pastelBlue',
    x: 380,
    y: 192,
    size: 100,
  },
] as const

// The resting markup is the complete mid-drag pose. Canceling any in-flight
// animation restores it immediately, including on early pickup.
const animateHero = (hero: HTMLDivElement) => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (motion.matches || !window.IntersectionObserver || !hero.animate) return

  const animations: Animation[] = []
  const play = (
    element: Element | null,
    frames: Keyframe[],
    duration: number,
    delay: number,
    easing = 'cubic-bezier(.22,.75,.3,1)',
  ) => {
    if (!element) return
    animations.push(
      element.animate(frames, {
        duration,
        delay,
        fill: 'backwards',
        easing,
      }),
    )
  }

  let stopped = false
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (stopped || entry.intersectionRatio < 0.45) return
      observer.disconnect()
      // Animate the inner artwork so the outer drag target never changes size.
      hero.querySelectorAll('span[data-tile]').forEach((tile, i) => {
        const { x } = tiles[i]
        const dx = x < 170 ? -24 : x > 300 ? 24 : 0
        play(
          tile,
          [
            {
              transform: 'translate(' + dx + '%, ' + (dx ? 10 : -10) + '%)',
              opacity: 0,
            },
            { transform: 'none', opacity: 1 },
          ],
          540,
          100 + i * 105,
        )
      })
      const tick = hero.querySelector('[data-icon="check"] path')
      play(
        tick,
        [
          { strokeDasharray: '80', strokeDashoffset: 80 },
          { strokeDasharray: '80', strokeDashoffset: 0 },
        ],
        310,
        1040,
      )
      play(
        hero.querySelector('[data-pointer]'),
        [
          { transform: 'translate(48px,60px)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        490,
        1430,
      )
      play(
        hero.querySelector('[data-field]'),
        [
          { transform: 'translate(-42px,18px)' },
          { transform: 'translate(3px,-3px)', offset: 0.72 },
          { transform: 'none' },
        ],
        750,
        1925,
      )
      play(
        hero.querySelector('[data-slot]'),
        [{ opacity: 0.35 }, { opacity: 1 }],
        460,
        1940,
      )
      // Hint at magnetic pickup once, after the cursor settles.
      play(
        hero.querySelector('[data-icon="smile"] svg'),
        [
          { transform: 'none', easing: 'ease-in-out' },
          { transform: 'translate(-14%, -5%) rotate(-6deg)', offset: 0.5 },
          { transform: 'translateX(1.5%)', offset: 0.84 },
          { transform: 'none' },
        ],
        720,
        2830,
        'linear',
      )
    },
    { threshold: 0.45 },
  )
  const stop = () => {
    stopped = true
    observer.disconnect()
    for (const animation of animations) animation.cancel()
    hero.removeEventListener('pointerdown', stop, true)
    motion.removeEventListener('change', stop)
  }
  hero.addEventListener('pointerdown', stop, true)
  motion.addEventListener('change', stop)
  observer.observe(hero)
  return stop
}

export const HeroIllustration = ({ description }: { description?: string }) => {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current) return animateHero(ref.current)
  }, [])
  return (
    <div
      ref={ref}
      role={description ? 'img' : undefined}
      aria-label={description}
      aria-hidden={description ? undefined : true}
      style={{ position: 'relative', width: '100%', aspectRatio: '540/420' }}
    >
      <Question style={{ display: 'block', width: '100%', height: '100%' }} />
      <div
        data-magnet="Hero field"
        data-form-field=""
        style={{
          position: 'absolute',
          left: (95 * 100) / 540 + '%',
          top: '50%',
          width: (129 * 100) / 540 + '%',
          aspectRatio: '129 / 53',
        }}
      >
        <Field
          data-tile=""
          style={{ display: 'block', width: '100%', overflow: 'visible' }}
        />
      </div>
      {tiles.map(({ icon, shape, colour, x, y, size }) => (
        <Block
          key={icon ?? shape}
          magnet={'Hero ' + (icon ?? 'quarter circle')}
          icon={icon}
          shape={shape}
          colour={colour}
          size={(size * 100) / 540 + '%'}
          // Match the form’s 4-unit lines even on the smaller lock.
          strokeWidth={400 / size}
          offsetY={icon === 'lock' ? 3 : 0}
          style={{
            position: 'absolute',
            left: (x * 100) / 540 + '%',
            top: (y * 100) / 420 + '%',
          }}
        />
      ))}
    </div>
  )
}
