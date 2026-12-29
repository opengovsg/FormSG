import { Box, Center } from '@chakra-ui/react'

import { useIsDesktop } from '~hooks/useIsMobile'

import { Block } from '~features/brand/illustrations/Block'

export default function LoginIllustration() {
  const desktop = useIsDesktop()
  return (
    <Center aria-hidden="true" w="100%" h="100%" overflow="hidden">
      <Box w="100%" maxW={desktop ? '29rem' : '30rem'}>
        <LoginBlocks compact={!desktop} />
      </Box>
    </Center>
  )
}

const tiles = [
  { icon: 'lock', shape: 'arch', colour: 'mint', x: 12, y: 76, size: 205 },
  {
    icon: 'document',
    shape: 'square',
    colour: 'pastelBlue',
    x: 222,
    y: 76,
    size: 100,
  },
  { icon: 'check', shape: 'circle', colour: 'navy', x: 327, y: 76, size: 100 },
  {
    icon: 'person',
    shape: 'circle',
    colour: 'blush',
    x: 222,
    y: 181,
    size: 100,
  },
  {
    icon: 'mail',
    shape: 'rightArch',
    colour: 'peach',
    x: 327,
    y: 181,
    size: 100,
  },
] as const

const LoginBlocks = ({ compact = false }: { compact?: boolean }) => (
  <div
    aria-hidden="true"
    style={{
      width: '100%',
      position: 'relative',
      aspectRatio: compact ? '440/228' : '440/360',
    }}
  >
    {tiles.map(({ icon, shape, colour, x, y, size }) => (
      <Block
        key={icon}
        icon={icon}
        shape={shape}
        colour={colour}
        ink={icon === 'check' ? 'white' : '#191919'}
        strokeWidth={400 / size}
        size={(100 * size) / 440 + '%'}
        style={{
          position: 'absolute',
          left: (100 * x) / 440 + '%',
          top: 100 * (compact ? (y - 64) / 228 : y / 360) + '%',
        }}
      />
    ))}
  </div>
)
