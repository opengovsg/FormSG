import { Meta, StoryFn } from '@storybook/react-vite'

import {
  mockExistingFormHistory,
  mockVersionHistory,
} from './mockVersionHistory'
import {
  VersionHistoryModal,
  VersionHistoryModalProps,
} from './VersionHistoryModal'

export default {
  title: 'Features/AdminForm/VersionHistoryModal',
  component: VersionHistoryModal,
  args: {
    isOpen: true,
    onClose: () => undefined,
    entries: mockVersionHistory,
    isFormOpen: false,
    canRestore: true,
    userEmail: 'jane_tan@agency.gov.sg',
  },
  parameters: { layout: 'fullscreen' },
} as Meta<VersionHistoryModalProps>

const Template: StoryFn<VersionHistoryModalProps> = (args) => (
  <VersionHistoryModal {...args} />
)

export const Default = Template.bind({})

export const OlderVersion = Template.bind({})
OlderVersion.args = { initialEntryId: 'e3' }

export const FormOpen = Template.bind({})
FormOpen.args = { initialEntryId: 'e3', isFormOpen: true }

export const Viewer = Template.bind({})
Viewer.args = { initialEntryId: 'e3', canRestore: false }

export const BlockedVersion = Template.bind({})
BlockedVersion.args = { initialEntryId: 'e1' }

export const SettingsChange = Template.bind({})
SettingsChange.args = { initialEntryId: 'e8' }

export const ResponseAccess = Template.bind({})
ResponseAccess.args = { initialEntryId: 'e9' }

export const MovedField = Template.bind({})
MovedField.args = { initialEntryId: 'e2e' }

export const SeveralSettings = Template.bind({})
SeveralSettings.args = { initialEntryId: 'e4b' }

/** A form made before History launched */
export const ExistingForm = Template.bind({})
ExistingForm.args = { entries: mockExistingFormHistory }
