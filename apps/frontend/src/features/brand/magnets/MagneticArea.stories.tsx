import { Flex, Stack } from '@chakra-ui/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'

import { Block } from '../illustrations/Block'

import { MagneticArea } from '.'

const meta = {
  title: 'Brand/MagneticArea',
  component: MagneticArea,
  render: () => (
    <MagneticArea>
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
        <p>Drag a block or select it to arrange the blocks.</p>
      </Stack>
    </MagneticArea>
  ),
} satisfies Meta<typeof MagneticArea>
export default meta
export const Default: StoryObj<typeof meta> = {}

export const ArrangeWithoutDragging: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.click(
      canvas.getByRole('button', { name: 'Arrange blocks' }),
    )
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Move block' }),
    )
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Arrange blocks' }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard('{Enter}')
    const reset = await screen.findByRole('button', { name: 'Reset blocks' })
    await userEvent.click(reset)
    await waitFor(() => expect(reset).not.toBeInTheDocument())
    await expect(
      canvas.getByRole('button', { name: 'Arrange blocks' }),
    ).toHaveFocus()
  },
}
