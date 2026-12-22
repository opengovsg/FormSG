import { Meta, StoryFn } from '@storybook/react-vite'

import { FormStatus } from 'formsg-shared/types'
import { DateString } from 'formsg-shared/types/generic'

import {
  getAdminFormCollaborators,
  getAdminFormSettings,
  getAdminFormView,
  patchAdminFormSettings,
} from '~/mocks/msw/handlers/admin-form'
import { getUser } from '~/mocks/msw/handlers/user'

import { getMobileViewGlobals, StoryRouter } from '~utils/storybook'

import { AdminFormNavbar, AdminFormNavbarProps } from './AdminFormNavbar'

const MOCK_FORM = {
  _id: 'mock-form-id',
  title: 'Storybook Test Form',
  lastModified: '2020-01-01T00:00:00.000Z' as DateString,
} as NonNullable<AdminFormNavbarProps['formInfo']>

export default {
  title: 'Features/AdminForm/AdminFormNavbar',
  component: AdminFormNavbar,
  decorators: [StoryRouter({ path: 'test', initialEntries: ['/test'] })],
  parameters: {
    layout: 'fullscreen',
    // Pages fill the viewport; fit-to-content would crop them.
    argos: { fitToContent: false },
  },
  args: {
    formInfo: MOCK_FORM,
    previewFormLink: '/test',
  },
} as Meta<AdminFormNavbarProps>

const Template: StoryFn<AdminFormNavbarProps> = (args) => (
  <AdminFormNavbar {...args} />
)
export const DefaultEditor = Template.bind({})

export const DefaultViewOnly = Template.bind({})
DefaultViewOnly.args = {
  formInfo: MOCK_FORM,
  viewOnly: true,
  previewFormLink: '/test',
}

const formStatusHandlers = (status: FormStatus) => ({
  msw: {
    handlers: {
      form: [
        getUser(),
        getAdminFormCollaborators(),
        getAdminFormView({ overrides: { status } }),
        getAdminFormSettings({ overrides: { status } }),
        patchAdminFormSettings(),
      ],
    },
  },
})

export const FormStatusOpen = Template.bind({})
FormStatusOpen.args = {
  formInfo: { ...MOCK_FORM, status: FormStatus.Public },
  showFormStatus: true,
}
FormStatusOpen.parameters = formStatusHandlers(FormStatus.Public)

export const FormStatusClosed = Template.bind({})
FormStatusClosed.args = {
  formInfo: { ...MOCK_FORM, status: FormStatus.Private },
  showFormStatus: true,
}
FormStatusClosed.parameters = formStatusHandlers(FormStatus.Private)

export const FormStatusViewOnly = Template.bind({})
FormStatusViewOnly.args = {
  formInfo: { ...MOCK_FORM, status: FormStatus.Public },
  showFormStatus: true,
  viewOnly: true,
}

export const Skeleton = Template.bind({})
Skeleton.args = {
  formInfo: undefined,
  previewFormLink: '/test',
}

export const Mobile = Template.bind({})
Mobile.args = {
  formInfo: {
    ...MOCK_FORM,
    title:
      'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  },
  previewFormLink: '/test',
}
Mobile.globals = getMobileViewGlobals()
