import { GrowthBook, GrowthBookProvider } from '@growthbook/growthbook-react'
import { Decorator, Meta, StoryFn } from '@storybook/react-vite'

import { featureFlags } from 'formsg-shared/constants'

import { env } from '~/env'
import { authHandlers, otpGenerationResponse } from '~/mocks/msw/handlers/auth'

import { LOGIN_ROUTE } from '~constants/routes'
import { StoryRouter, viewportModes } from '~utils/storybook'

import { LoginPage } from './LoginPage'

const withGrowthBook =
  (growthbook: GrowthBook): Decorator =>
  (Story) => (
    <GrowthBookProvider growthbook={growthbook}>
      <Story />
    </GrowthBookProvider>
  )

export default {
  title: 'Pages/LoginPage',
  component: LoginPage,
  decorators: [
    // Flags loaded, all off. Stories override this with their own flags.
    withGrowthBook(new GrowthBook({ features: {} })),
    StoryRouter({
      initialEntries: [LOGIN_ROUTE],
      path: LOGIN_ROUTE,
    }),
  ],
  parameters: {
    layout: 'fullscreen',
    // Pages fill the viewport; fit-to-content would crop them.
    argos: { fitToContent: false },
    msw: { handlers: { default: authHandlers } },
  },
} as Meta

const Template: StoryFn = () => <LoginPage />
export const Desktop = Template.bind({})
Desktop.parameters = { argos: { modes: viewportModes('tablet', 'mobile') } }

export const InvalidAgencyResponse = Template.bind({})
InvalidAgencyResponse.parameters = {
  msw: {
    handlers: {
      default: [
        otpGenerationResponse({ isInvalid: true }),
        ...authHandlers.slice(1),
      ],
    },
  },
}

export const WithOneGovSg = Template.bind({})
WithOneGovSg.parameters = Desktop.parameters
WithOneGovSg.decorators = [
  withGrowthBook(
    new GrowthBook({
      features: { [featureFlags.ogpSuiteSso]: { defaultValue: true } },
    }),
  ),
]

export const FlagsLoading = Template.bind({})
FlagsLoading.decorators = [withGrowthBook(new GrowthBook())]

export const Refreshed = Template.bind({})
Refreshed.beforeEach = () => {
  const original = env.brandRefresh
  env.brandRefresh = true
  return () => {
    env.brandRefresh = original
  }
}
Refreshed.parameters = Desktop.parameters
