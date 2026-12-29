import './tokens/landing.css'

import { Box, Flex, SimpleGrid, Text } from '@chakra-ui/react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { HeroIllustration, LoginBlocks } from './illustrations'
import { ArrangeBlocks, MagneticArea } from './magnets'
import { AgencyLogoRail } from './rail'

const meta = {
  title: 'Brand/Foundations',
  parameters: { layout: 'fullscreen' },
} satisfies Meta
export default meta

export const BuildingBlocks: StoryObj = {
  render: () => (
    <Box data-brand-landing="" py="var(--brand-inset)">
      <MagneticArea mode="landing">
        <SimpleGrid
          maxW="80rem"
          mx="auto"
          px="6%"
          columns={{ base: 1, md: 2 }}
          alignItems="center"
          gap="2rem"
        >
          <Box data-magnet-protect="">
            <h1 data-display="hero">
              Build <span style={{ color: 'var(--brand-blue)' }}>secure</span>{' '}
              government forms in minutes
            </h1>
            <Text mt="1.5rem" fontSize="1.125rem" color="var(--brand-body)">
              If you’re a public officer in Singapore, you can create and share
              forms for free. No coding needed.
            </Text>
          </Box>
          <Box>
            <HeroIllustration description="A field being placed into a form." />
            <Flex justify="center" mt="1rem">
              <ArrangeBlocks />
            </Flex>
          </Box>
        </SimpleGrid>
        <Box
          bg="var(--brand-mint)"
          borderRadius="var(--brand-radius)"
          m="var(--brand-inset)"
          py="2.5rem"
        >
          <Box px="4%" mb="2rem" textAlign="center">
            <h2 data-display="section">
              Used across government, healthcare and education
            </h2>
          </Box>
          <AgencyLogoRail
            listLabel="Organisations using FormSG"
            pauseLabel="Pause logo scrolling"
            playLabel="Play logo scrolling"
          />
        </Box>
      </MagneticArea>
    </Box>
  ),
}

export const IllustrationPanel: StoryObj = {
  render: () => (
    <Box bg="#e6edfb" h="max(32rem, 100vh)" maxW="42rem" mx="auto">
      <MagneticArea mode="login">
        <Flex
          direction="column"
          align="center"
          justify="center"
          h="full"
          gap="1.5rem"
        >
          <Box w="80%" maxW="27.5rem">
            <LoginBlocks />
          </Box>
          <ArrangeBlocks />
        </Flex>
      </MagneticArea>
    </Box>
  ),
}
