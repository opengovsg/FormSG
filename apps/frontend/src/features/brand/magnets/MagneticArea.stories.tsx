import { Flex, Stack } from '@chakra-ui/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, within } from 'storybook/test'

import { Block } from '../illustrations/Block'

import { ArrangeBlocks, MagneticArea } from '.'

const meta = {
  title: 'Brand/MagneticArea',
  component: MagneticArea,
  args: { mode: 'landing' },
  render: ({ mode }) => (
    <MagneticArea mode={mode}>
      <Stack spacing={8} align="center" minH="20rem" pt="6rem" bg="#E6EDFB">
        <Flex gap="4px" wrap="wrap">
          <Block magnet="Document" icon="document" />
          <Block magnet="Lock" icon="lock" colour="mint" shape="arch" />
          <Block
            magnet="Envelope"
            icon="mail"
            colour="peach"
            shape="rightArch"
          />
          <Block magnet="Check" icon="check" colour="navy" shape="circle" />
        </Flex>
        <p>Drag blocks or use the controls below.</p>
        <ArrangeBlocks />
      </Stack>
    </MagneticArea>
  ),
} satisfies Meta<typeof MagneticArea>
export default meta
export const Default: StoryObj<typeof meta> = {}
export const Login: StoryObj<typeof meta> = { args: { mode: 'login' } }

export const ArrangeWithoutDragging: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(
      canvas.getByRole('button', { name: 'Arrange blocks' }),
    )
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Move block' }),
    )
    const reset = await canvas.findByRole('button', { name: 'Reset blocks' })
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Document moved above Lock.',
    )
    await userEvent.click(reset)
    await expect(reset).not.toBeInTheDocument()
    await expect(
      canvas.getByRole('button', { name: 'Arrange blocks' }),
    ).toHaveFocus()
  },
}
