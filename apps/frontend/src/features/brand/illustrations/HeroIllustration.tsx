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

export const HeroIllustration = ({ description }: { description?: string }) => {
  return (
    <div
      role={description ? 'img' : undefined}
      aria-label={description}
      aria-hidden={description ? undefined : true}
      style={{ position: 'relative', width: '100%', aspectRatio: '540/420' }}
    >
      <Question style={{ display: 'block', width: '100%', height: '100%' }} />
      <div
        style={{
          position: 'absolute',
          left: (95 * 100) / 540 + '%',
          top: '50%',
          width: (129 * 100) / 540 + '%',
          aspectRatio: '129 / 53',
        }}
      >
        <Field
          style={{ display: 'block', width: '100%', overflow: 'visible' }}
        />
      </div>
      {tiles.map(({ icon, shape, colour, x, y, size }) => (
        <Block
          key={icon ?? shape}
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
