import { Flex } from '@chakra-ui/react'
import { GrowthBook, GrowthBookProvider } from '@growthbook/growthbook-react'
import { Meta, StoryFn } from '@storybook/react-vite'
import { screen, userEvent } from 'storybook/test'

import { featureFlags } from 'formsg-shared/constants'
import {
  AttachmentFieldBase,
  AttachmentSize,
  BasicField,
  FormResponseMode,
} from 'formsg-shared/types'

import { createFormBuilderMocks } from '~/mocks/msw/handlers/admin-form'

import { EditFieldDrawerDecorator, StoryRouter } from '~utils/storybook'

import { EditAttachment } from './EditAttachment'

const DEFAULT_ATTACHMENT_FIELD: AttachmentFieldBase = {
  title: 'Attachment field',
  description: '',
  required: true,
  disabled: false,
  fieldType: BasicField.Attachment,
  globalId: 'unused',
  attachmentSize: AttachmentSize.FourMb,
}

export default {
  title: 'Features/AdminForm/EditFieldDrawer/EditAttachment',
  component: EditAttachment,
  decorators: [
    StoryRouter({
      initialEntries: ['/61540ece3d4a6e50ac0cc6ff'],
      path: '/:formId',
    }),
    EditFieldDrawerDecorator,
  ],
  parameters: {
    msw: { handlers: { default: [...createFormBuilderMocks({}, 0)] } },
  },
  args: {
    field: DEFAULT_ATTACHMENT_FIELD,
  },
} as Meta<StoryArgs>

interface StoryArgs {
  field: AttachmentFieldBase
}

const Template: StoryFn<StoryArgs> = ({ field }) => {
  return <EditAttachment field={field} />
}

export const Default = Template.bind({})

export const Loading = Template.bind({})
Loading.parameters = {
  msw: { handlers: { default: [...createFormBuilderMocks({}, 'infinite')] } },
}

export const AttachmentExceedQuota = Template.bind({})
AttachmentExceedQuota.parameters = {
  msw: {
    handlers: {
      default: [
        ...createFormBuilderMocks(
          {
            form_fields: [
              {
                title: 'Attach something',
                description: 'Lorem ipsum what do you want to attach',
                required: true,
                disabled: false,
                fieldType: BasicField.Attachment,
                attachmentSize: AttachmentSize.FourMb,
                _id: '611b94dfbb9e300012f702a7',
              },
            ],
          },
          0,
        ),
      ],
    },
  },
}

export const AttachmentWithinQuota = Template.bind({})
AttachmentWithinQuota.parameters = {
  msw: {
    handlers: {
      default: [
        ...createFormBuilderMocks(
          {
            form_fields: [
              {
                title: 'Attach something',
                description: 'Lorem ipsum what do you want to attach',
                required: true,
                disabled: false,
                fieldType: BasicField.Attachment,
                attachmentSize: AttachmentSize.OneMb,
                _id: '611b94dfbb9e300012f702a7',
              },
            ],
          },
          0,
        ),
      ],
    },
  },
}

const restrictFileTypesFlag = new GrowthBook({
  features: {
    [featureFlags.attachmentsRestrictFileTypes]: { defaultValue: true },
  },
})

export const RestrictedFileTypes = Template.bind({})
RestrictedFileTypes.args = {
  field: {
    ...DEFAULT_ATTACHMENT_FIELD,
    allowedFileTypes: ['.doc', '.docx', '.pdf'],
  },
}
RestrictedFileTypes.decorators = [
  (Story) => (
    <GrowthBookProvider growthbook={restrictFileTypesFlag}>
      <Story />
    </GrowthBookProvider>
  ),
]
RestrictedFileTypes.parameters = {
  msw: {
    handlers: {
      default: [
        ...createFormBuilderMocks(
          { responseMode: FormResponseMode.Encrypt },
          0,
        ),
      ],
    },
  },
}
RestrictedFileTypes.play = async () => {
  await userEvent.click(
    await screen.findByRole('combobox', { name: /file types allowed/i }),
  )
  await screen.findByRole('option', { name: 'Document' })
}

const stickySaveBarFlag = new GrowthBook({
  features: {
    [featureFlags.builderStickySaveBar]: { defaultValue: true },
    [featureFlags.attachmentsRestrictFileTypes]: { defaultValue: true },
  },
})

export const MoreSettingsBelow = Template.bind({})
MoreSettingsBelow.decorators = [
  (Story) => (
    <GrowthBookProvider growthbook={stickySaveBarFlag}>
      <Flex h="38rem" flexDir="column">
        <Story />
      </Flex>
    </GrowthBookProvider>
  ),
]
