import { Meta, StoryFn } from '@storybook/react-vite'

import { getMobileViewGlobals, viewportModes } from '~utils/storybook'

import { ArchivedFormModal, ArchivedFormModalProps } from './ArchivedFormModal'

export default {
  title: 'Features/AdminForm/ArchivedFormModal',
  component: ArchivedFormModal,
  parameters: {
    layout: 'fullscreen',
    chromatic: { delay: 200 },
  },
} as Meta<ArchivedFormModalProps>

const Template: StoryFn<ArchivedFormModalProps> = (args) => (
  <ArchivedFormModal {...args} />
)

export const Default = Template.bind({})
Default.args = { isOpen: true, onClose: () => undefined }

export const Mobile = Template.bind({})
Mobile.args = Default.args
Mobile.globals = getMobileViewGlobals()
Mobile.parameters = { argos: { modes: viewportModes('mobile') } }
