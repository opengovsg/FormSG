import '~features/brand/tokens/landing.css'

import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, within } from 'storybook/test'

import { MagneticArea } from '~features/brand/magnets'

import { Templates } from './Templates'

const meta = {
  title: 'Brand/Templates',
  component: Templates,
  decorators: [
    (Story) => (
      <div data-brand-landing="">
        <MagneticArea mode="landing">
          <Story />
        </MagneticArea>
      </div>
    ),
  ],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Templates>

export default meta
export const Default: StoryObj<typeof meta> = {}
export const Preview: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole('button', {
        name: 'View template for Applications with Singpass',
      }),
    )
    const dialog = await screen.findByRole('dialog', {
      name: 'Applications with Singpass',
    })
    await expect(
      within(dialog).getByText('128 Example Street'),
    ).toBeInTheDocument()
  },
}
