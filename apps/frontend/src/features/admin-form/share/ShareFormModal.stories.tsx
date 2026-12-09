import { MemoryRouter } from 'react-router'
import { useDisclosure } from '@chakra-ui/react'
import { Meta, StoryFn } from '@storybook/react-vite'

import { FormStatus } from 'formsg-shared/types'

import {
  getAdminFormCollaborators,
  getAdminFormSettings,
  getAdminFormView,
  patchAdminFormSettings,
} from '~/mocks/msw/handlers/admin-form'
import { getUser } from '~/mocks/msw/handlers/user'

import { fullScreenDecorator } from '~utils/storybook'

import { ShareFormModal, ShareFormModalProps } from './ShareFormModal'

const shareHandlers = (status: FormStatus) => [
  getUser(),
  getAdminFormCollaborators(),
  getAdminFormView({ overrides: { status } }),
  getAdminFormSettings({ overrides: { status } }),
  patchAdminFormSettings(),
]

export default {
  title: 'Pages/AdminFormPage/Share/ShareFormModal',
  component: ShareFormModal,
  decorators: [
    (storyFn) => <MemoryRouter>{storyFn()}</MemoryRouter>,
    fullScreenDecorator,
  ],
  parameters: {
    layout: 'fullscreen',
    msw: { handlers: { form: shareHandlers(FormStatus.Public) } },
    // Pages fill the viewport; fit-to-content would crop them.
    argos: { fitToContent: false },
  },
} as Meta

const Template: StoryFn<ShareFormModalProps> = (args) => {
  const modalProps = useDisclosure({ defaultIsOpen: true })

  return (
    <ShareFormModal
      {...args}
      {...modalProps}
      onClose={() => console.log('close modal')}
    />
  )
}
export const Default = Template.bind({})
Default.args = {
  formId: 'mock-storybook-id',
}

export const Loading = Template.bind({})

export const PrivateFormWarning = Template.bind({})
PrivateFormWarning.args = {
  ...Default.args,
  isFormPrivate: true,
}
PrivateFormWarning.parameters = {
  msw: { handlers: { form: shareHandlers(FormStatus.Private) } },
}
