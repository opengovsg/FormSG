import type { Meta, StoryObj } from '@storybook/react-vite'

import { getLandingStats } from '~/mocks/msw/handlers/landing'

import { LANDING_ROUTE } from '~constants/routes'
import { StoryRouter } from '~utils/storybook'

import BrandLanding from '.'

const meta = {
  title: 'Pages/BrandLanding',
  component: BrandLanding,
  decorators: [
    StoryRouter({ initialEntries: [LANDING_ROUTE], path: LANDING_ROUTE }),
  ],
  parameters: {
    layout: 'fullscreen',
    argos: { fitToContent: false },
    msw: {
      handlers: {
        default: [
          getLandingStats({
            overrides: {
              agencyCount: 167,
              formCount: 413258,
              submissionCount: 271482193,
            },
          }),
        ],
      },
    },
  },
} satisfies Meta<typeof BrandLanding>

export default meta
export const Default: StoryObj<typeof meta> = {}
export const Loading: StoryObj<typeof meta> = {
  parameters: {
    msw: { handlers: { default: [getLandingStats({ delay: 'infinite' })] } },
  },
}

export const Phone: StoryObj<typeof meta> = {
  globals: { viewport: { value: 'mobile1' } },
}
export const Tablet: StoryObj<typeof meta> = {
  globals: { viewport: { value: 'tablet' } },
}
