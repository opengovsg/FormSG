import './palette.css'

import { CSSProperties } from 'react'
import { Box } from '@chakra-ui/react'

import { icons } from './icons'

const radius = '10%'
const corners = {
  square: radius,
  circle: '50%',
  arch: `50% 50% ${radius} ${radius}`,
  rightArch: `${radius} 50% 50% ${radius}`,
  quarter: `${radius} 100% ${radius} ${radius}`,
  none: '0',
}

const palette = {
  mint: '#8FEACE',
  blue: 'var(--brand-blue)',
  pastelBlue: '#C5D4F6',
  blush: '#FFCDC2',
  green: '#05E3AB',
  navy: '#23489B',
  peach: '#FFDEBE',
  transparent: 'transparent',
}

type BlockProps = {
  magnet?: string
  magnetLabel?: string
  icon?: keyof typeof icons
  shape?: keyof typeof corners
  colour?: keyof typeof palette
  size?: CSSProperties['width']
  ink?: string
  strokeWidth?: number
  style?: CSSProperties
  offsetY?: number
}

export const Block = ({
  magnet,
  magnetLabel,
  icon,
  shape = 'square',
  colour = 'pastelBlue',
  size = '4rem',
  ink = colour === 'blue' || colour === 'navy' ? '#FFF' : '#1E1E1E',
  strokeWidth = 4,
  style,
  offsetY = 0,
}: BlockProps) => {
  const Icon = icon && icons[icon]
  const background = palette[colour]
  return (
    <Box
      as="span"
      data-brand-block=""
      data-magnet={magnet}
      data-magnet-label={magnetLabel}
      aria-hidden="true"
      style={{
        position: 'relative',
        display: 'inline-flex',
        verticalAlign: 'middle',
        width: size,
        aspectRatio: '1',
        flexShrink: 0,
        ...style,
      }}
    >
      <span
        data-tile=""
        data-icon={icon}
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          borderRadius: corners[shape],
          background: shape === 'none' ? 'transparent' : background,
          color: ink,
        }}
      >
        {Icon && (
          <Icon
            width="100%"
            height="100%"
            strokeWidth={strokeWidth}
            style={
              offsetY
                ? { transform: 'translateY(' + offsetY + '%)' }
                : undefined
            }
          />
        )}
      </span>
    </Box>
  )
}
