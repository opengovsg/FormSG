import './security.css'

import { CSSProperties, useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePrefersReducedMotion, VisuallyHidden } from '@chakra-ui/react'

import Button from '~components/Button'

import { Block } from '~features/brand/illustrations/Block'
import { ScreenFrame } from '~features/brand/illustrations/ScreenFrame'

import { BrandSection } from './BrandSection'
import { formatAmount, staffClaim } from './staffClaim'

const fields = ['name', 'email', 'amount'] as const
const sample = { ...staffClaim, amount: formatAmount(staffClaim.amount) }
const mask = '••••••••'
const rowDuration = 420
const stagger = 65
const duration = rowDuration + (fields.length - 1) * stagger

// All three rows and the shackle share one reversible clock. An interruption
// starts from the last painted frame rather than restarting the animation.
function useReveal(reveal: boolean) {
  const reducedMotion = usePrefersReducedMotion()
  const position = useRef(0)
  const [time, setTime] = useState(0)
  const target = reveal ? duration : 0

  useEffect(() => {
    const start = performance.now()
    const from = position.current
    const direction = Math.sign(target - from)
    if (reducedMotion || !direction || !window.requestAnimationFrame) {
      position.current = target
      setTime(target)
      return
    }
    let frame: number
    const tick = (now: number) => {
      const elapsed = Math.max(0, now - start)
      const remaining = Math.abs(target - from)
      position.current = from + direction * Math.min(elapsed, remaining)
      setTime(position.current)
      if (elapsed < remaining) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, reducedMotion])
  return time
}

function displayValue(value: string, row: number, time: number) {
  const progress = Math.min(
    1,
    Math.max(0, (time - row * stagger) / rowDuration),
  )
  return (
    value.slice(0, Math.floor(value.length * progress)) +
    mask.slice(0, Math.ceil(mask.length * (1 - progress)))
  )
}

const SampleResponse = () => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.brandLanding.security',
  })
  const id = useId()
  const [reveal, setReveal] = useState(false)
  const time = useReveal(reveal)
  const open = Math.min(time / 240, 1)
  const lockStyle = {
    '--v6b-lock-angle': -26 * open * open * (3 - 2 * open) + 'deg',
  } as CSSProperties
  const finished = time === (reveal ? duration : 0)

  return (
    <div className="v6b-security-sample">
      <div className="v6b-security-blocks" aria-hidden="true">
        <Block
          icon="document"
          magnet="sample-document"
          size="var(--v6b-block-size)"
        />
        <Block
          icon="lock"
          magnet="sample-lock"
          size="var(--v6b-block-size)"
          colour="mint"
          shape="arch"
          style={lockStyle}
        />
        <Block
          icon="check"
          magnet="sample-check"
          size="var(--v6b-block-size)"
          colour="blue"
          shape="circle"
        />
      </div>
      <ScreenFrame
        data-magnet-protect=""
        heading={t('sample')}
        headingAs="h3"
        className="v6b-security-card"
      >
        <VisuallyHidden id={id + '-explanation'}>
          {t('explanation')}
        </VisuallyHidden>
        <dl id={id}>
          {fields.map((field, row) => (
            <div key={field}>
              <dt>{t(field)}</dt>
              <dd>
                {finished && reveal ? (
                  sample[field]
                ) : (
                  <>
                    <span aria-hidden="true">
                      {displayValue(sample[field], row, time)}
                    </span>
                    <VisuallyHidden>{t('masked')}</VisuallyHidden>
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
        <Button
          type="button"
          aria-expanded={reveal}
          aria-controls={id}
          aria-describedby={id + '-explanation'}
          onClick={() => setReveal((current) => !current)}
        >
          {reveal ? t('encrypt') : t('decrypt')}
        </Button>
        <VisuallyHidden role="status">
          {finished ? (reveal ? t('revealed') : t('concealed')) : ''}
        </VisuallyHidden>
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
