import '~features/brand/tokens/landing.css'

import { Meta } from '@storybook/react-vite'

import { Walkthrough } from './Walkthrough'

export default {
  title: 'Brand/Staff claim walkthrough',
  component: Walkthrough,
  parameters: { layout: 'fullscreen' },
} as Meta

export const StaffClaim = () => (
  <div data-brand-landing="">
    <Walkthrough />
  </div>
)
