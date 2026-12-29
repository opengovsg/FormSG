import { CSSProperties } from 'react'
import { Box } from '@chakra-ui/react'

import { icons } from './icons'

const radius = 'var(--block-radius, 0)'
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
  blue: '#2F60CE',
  pastelBlue: '#C5D4F6',
  blush: '#FFCDC2',
  green: '#05E3AB',
  navy: '#23489B',
  peach: '#FFDEBE',
  transparent: 'transparent',
}

type BlockProps = {
  icon?: keyof typeof icons
  shape?: keyof typeof corners
  colour?: string
  size?: CSSProperties['width']
  ink?: string
  strokeWidth?: number
  magnet?: string
  lift?: boolean
  style?: CSSProperties
  offsetY?: number
}

export const Block = ({
  icon,
  shape = 'square',
  colour = 'pastelBlue',
  size = '4rem',
  magnet,
  lift,
  ink = colour === 'blue' || colour === 'navy' ? '#FFF' : '#1E1E1E',
  strokeWidth = 4,
  style,
  offsetY = 0,
}: BlockProps) => {
  const Icon = icon && icons[icon]
  const background = Object.prototype.hasOwnProperty.call(palette, colour)
    ? palette[colour as keyof typeof palette]
    : colour
  return (
    <Box
      as="span"
      aria-hidden="true"
      data-magnet={magnet}
      style={{
        position: 'relative',
        display: 'inline-flex',
        verticalAlign: 'middle',
        width: size,
        aspectRatio: '1',
        flexShrink: 0,
        ...style,
      }}
      sx={
        lift && !magnet
          ? {
              '@media (hover: hover) and (prefers-reduced-motion: no-preference)':
                {
                  transition: 'transform 240ms ease-out',
                  '&:hover': { transform: 'translateY(-3px) rotate(-5deg)' },
                },
            }
          : undefined
      }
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
