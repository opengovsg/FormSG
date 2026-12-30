import './tokens/landing.css'

import { Flex } from '@chakra-ui/react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { Block } from './illustrations/Block'
import { ScreenFrame } from './illustrations/ScreenFrame'
import Wordmark from './logos/formsg.svg?react'

export default { title: 'Brand/Foundations' } satisfies Meta

export const BuildingBlocks: StoryObj = {
  render: () => (
    <Flex data-brand-landing="" direction="column" align="start" gap={4}>
      <Wordmark width={140} />
      <h2 data-display="section">Staff claim</h2>
      <ScreenFrame heading="Sample response" description="A secure document">
        <Block icon="document" />
        <Block
          icon="lock"
          colour="mint"
          shape="arch"
          size="8rem"
          strokeWidth={2}
        />
      </ScreenFrame>
    </Flex>
  ),
}
