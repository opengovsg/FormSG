import '~features/brand/tokens/landing.css'

import { MemoryRouter, useLocation } from 'react-router'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'

import { Templates } from './Templates'

const meta = {
  title: 'Brand/Templates',
  component: Templates,
  decorators: [
    (Story) => (
      <div data-brand-landing="">
        <MemoryRouter>
          <Story />
        </MemoryRouter>
      </div>
    ),
  ],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Templates>

export default meta
export const Default: StoryObj<typeof meta> = {}
export const Phone: StoryObj<typeof meta> = {
  globals: { viewport: { value: 'mobile1' } },
}

const Destination = () => <output>{useLocation().pathname}</output>

export const KeyboardNavigation: StoryObj<typeof meta> = {
  args: {
    ids: {
      leave: 'a'.repeat(24),
      particulars: 'b'.repeat(24),
      feedback: 'c'.repeat(24),
    },
  },
  render: (args) => (
    <>
      <Templates {...args} />
      <Destination />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const [name, letter] of [
      ['Leave application', 'a'],
      ['Staff particulars with Singpass', 'b'],
      ['Feedback form', 'c'],
    ]) {
      const link = canvas.getByRole('link', {
        name: 'View template for ' + name,
      })
      link.focus()
      await userEvent.keyboard('{Enter}')
      await expect(canvas.getByRole('status')).toHaveTextContent(
        '/' + letter.repeat(24) + '/use-template',
      )
    }
  },
}
