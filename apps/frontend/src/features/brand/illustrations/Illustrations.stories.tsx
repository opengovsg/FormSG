import { Box, Flex, Text } from '@chakra-ui/react'
import { Meta } from '@storybook/react-vite'

import { Block } from './Block'
import { HeroIllustration } from './HeroIllustration'
import { icons } from './icons'
import { LoginBlocks } from './LoginBlocks'
import { ScreenFrame } from './ScreenFrame'

export default {
  title: 'Brand/Illustrations',
  parameters: { layout: 'padded' },
} as Meta

export const OpticalSizing = () => (
  <Flex wrap="wrap" gap="1.5rem">
    {(Object.keys(icons) as (keyof typeof icons)[]).map((icon) => (
      <Box key={icon} textAlign="center">
        <Block icon={icon} lift shape={icon === 'smile' ? 'none' : 'square'} />
        <Text>{icon}</Text>
      </Box>
    ))}
  </Flex>
)

export const Hero = () => (
  <Box maxW="34rem">
    <HeroIllustration />
  </Box>
)

export const Login = () => (
  <Box maxW="34rem" background="#e6edfb" p="2rem">
    <LoginBlocks />
  </Box>
)

export const ExampleScreen = () => (
  <ScreenFrame maxW="28rem" description="A staff claim of $32.50">
    <Text p="1rem" borderBottom="1px solid #DDE3EF" fontWeight={600}>
      Staff claim
    </Text>
    <Flex justify="space-between" p="1rem">
      <span>Claim amount</span>
      <span>$32.50</span>
    </Flex>
  </ScreenFrame>
)
