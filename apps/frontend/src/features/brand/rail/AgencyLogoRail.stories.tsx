import { Box } from '@chakra-ui/react'
import { Meta, StoryObj } from '@storybook/react-vite'

import { AgencyLogoRail } from './AgencyLogoRail'

const meta = {
  title: 'Brand/AgencyLogoRail',
  component: AgencyLogoRail,
  decorators: [
    (Story) => (
      <Box bg="#E6FBF6" borderRadius="32px" py="40px">
        <Story />
      </Box>
    ),
  ],
  args: {
    listLabel: 'Organisations using FormSG',
    pauseLabel: 'Pause logo scrolling',
    playLabel: 'Play logo scrolling',
  },
} satisfies Meta<typeof AgencyLogoRail>

export default meta
export const Default: StoryObj<typeof meta> = {}
