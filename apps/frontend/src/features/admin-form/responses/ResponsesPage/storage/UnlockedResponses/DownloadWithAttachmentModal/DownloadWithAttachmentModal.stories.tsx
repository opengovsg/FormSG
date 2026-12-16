import { useState } from 'react'
import { useDisclosure } from '@chakra-ui/react'
import { GrowthBook, GrowthBookProvider } from '@growthbook/growthbook-react'
import { Meta, StoryFn } from '@storybook/react-vite'
import { http, HttpResponse } from 'msw'

import { featureFlags } from 'formsg-shared/constants'
import { BasicField, FormFieldDto } from 'formsg-shared/types'

import { createMockForm } from '~/mocks/msw/handlers/admin-form'

import {
  fullScreenDecorator,
  getMobileViewGlobals,
  StoryRouter,
  viewportModes,
} from '~utils/storybook'

import {
  DownloadWithAttachmentFlowStates,
  DownloadWithAttachmentModal,
  DownloadWithAttachmentModalProps,
} from './DownloadWithAttachmentModal'

export default {
  title: 'Features/Storage/DownloadWithAttachmentModal',
  component: DownloadWithAttachmentModal,
  decorators: [fullScreenDecorator],
  args: {
    responsesCount: 12345,
    downloadOptions: {
      isDownloadAttachments: true,
      isDownloadCsv: true,
      isDownloadPdf: false,
    },
  },
  parameters: {
    layout: 'fullscreen',
    // Pages fill the viewport; fit-to-content would crop them.
    argos: { fitToContent: false },
  },
} as Meta<DownloadWithAttachmentModalProps>

const Template: StoryFn<DownloadWithAttachmentModalProps> = (args) => {
  const modalProps = useDisclosure({ defaultIsOpen: true })
  return (
    <DownloadWithAttachmentModal
      {...modalProps}
      {...args}
      onDownload={() => console.log('Downloading...')}
      onClose={() => console.log('close modal')}
      onCancel={() => console.log('cancel download')}
    />
  )
}

export const ConfirmationScreenResponsesAndAttachmentsAndPdfsDesktop =
  Template.bind({})
ConfirmationScreenResponsesAndAttachmentsAndPdfsDesktop.args = {
  downloadPercentage: 0,
  isDownloading: false,
  responsesCount: 9001,
  downloadOptions: {
    isDownloadAttachments: true,
    isDownloadCsv: true,
    isDownloadPdf: true,
  },
}

export const ConfirmationStateResponseAndAttachmentsDesktop = Template.bind({})
ConfirmationStateResponseAndAttachmentsDesktop.parameters = {
  argos: { modes: viewportModes('mobile') },
}
ConfirmationStateResponseAndAttachmentsDesktop.args = {
  downloadPercentage: 0,
  isDownloading: false,
  responsesCount: 9001,
  downloadOptions: {
    isDownloadAttachments: true,
    isDownloadCsv: true,
    isDownloadPdf: false,
  },
}

export const ConfirmationScreenResponsesAndPdfsDesktop = Template.bind({})
ConfirmationScreenResponsesAndPdfsDesktop.args = {
  downloadPercentage: 0,
  isDownloading: false,
  responsesCount: 9001,
  downloadOptions: {
    isDownloadAttachments: false,
    isDownloadCsv: true,
    isDownloadPdf: true,
  },
}

export const ConfirmationScreenAttachmentsAndPdfsDesktop = Template.bind({})
ConfirmationScreenAttachmentsAndPdfsDesktop.args = {
  downloadPercentage: 0,
  isDownloading: false,
  responsesCount: 9001,
  downloadOptions: {
    isDownloadAttachments: true,
    isDownloadCsv: false,
    isDownloadPdf: true,
  },
}

export const ConfirmationStateAttachmentsOnlyDesktop = Template.bind({})
ConfirmationStateAttachmentsOnlyDesktop.parameters = {
  argos: { modes: viewportModes('mobile') },
}
ConfirmationStateAttachmentsOnlyDesktop.args = {
  downloadPercentage: 0,
  isDownloading: false,
  responsesCount: 9001,
  downloadOptions: {
    isDownloadAttachments: true,
    isDownloadCsv: false,
    isDownloadPdf: false,
  },
}

export const ConfirmationScreenPdfsOnlyDesktop = Template.bind({})
ConfirmationScreenPdfsOnlyDesktop.args = {
  downloadPercentage: 0,
  isDownloading: false,
  responsesCount: 9001,
  downloadOptions: {
    isDownloadAttachments: false,
    isDownloadCsv: false,
    isDownloadPdf: true,
  },
}

const oneZipGrowthBook = new GrowthBook({
  features: {
    [featureFlags.attachmentsMultiUploadAndOneZip]: { defaultValue: true },
  },
})

export const ConfirmationScreenOneZipDesktop = Template.bind({})
ConfirmationScreenOneZipDesktop.decorators = [
  (Story) => (
    <GrowthBookProvider growthbook={oneZipGrowthBook}>
      <Story />
    </GrowthBookProvider>
  ),
]
ConfirmationScreenOneZipDesktop.args =
  ConfirmationScreenResponsesAndAttachmentsAndPdfsDesktop.args

const NAME_FIELD = {
  _id: 'name-field',
  fieldType: BasicField.ShortText,
  title: 'Name',
} as FormFieldDto

const folderNamePickerGrowthBook = new GrowthBook({
  features: {
    [featureFlags.attachmentsMultiUploadAndOneZip]: { defaultValue: true },
    [featureFlags.attachmentsFolderNamePicker]: { defaultValue: true },
  },
})

const FolderNamePickerTemplate: StoryFn<DownloadWithAttachmentModalProps> = (
  args,
) => {
  const [downloadOptions, setDownloadOptions] = useState(args.downloadOptions)
  return (
    <Template
      {...args}
      downloadOptions={downloadOptions}
      onDownloadOptionsChange={setDownloadOptions}
    />
  )
}

export const ConfirmationScreenFolderNamePickerDesktop =
  FolderNamePickerTemplate.bind({})
ConfirmationScreenFolderNamePickerDesktop.decorators = [
  (Story) => (
    <GrowthBookProvider growthbook={folderNamePickerGrowthBook}>
      <Story />
    </GrowthBookProvider>
  ),
  StoryRouter({
    initialEntries: ['/admin/form/61540ece3d4a6e50ac0cc6ff'],
    path: '/admin/form/:formId',
  }),
]
ConfirmationScreenFolderNamePickerDesktop.parameters = {
  msw: {
    handlers: [
      http.get('/api/v3/admin/forms/:formId', () =>
        HttpResponse.json(createMockForm({ form_fields: [NAME_FIELD] })),
      ),
    ],
  },
}
ConfirmationScreenFolderNamePickerDesktop.args = {
  ...ConfirmationScreenResponsesAndAttachmentsAndPdfsDesktop.args,
  downloadOptions: {
    isDownloadAttachments: true,
    isDownloadCsv: true,
    isDownloadPdf: true,
    folderNameField: { _id: NAME_FIELD._id, fieldType: BasicField.ShortText },
  },
}

export const DownloadingStateDesktop = Template.bind({})
DownloadingStateDesktop.parameters = {
  argos: { modes: viewportModes('mobile') },
}
DownloadingStateDesktop.args = {
  initialState: [DownloadWithAttachmentFlowStates.Progress, -1],
  downloadPercentage: 30,
  isDownloading: false,
  responsesCount: 12345,
}

export const DownloadingStateOneZipDesktop = Template.bind({})
DownloadingStateOneZipDesktop.decorators =
  ConfirmationScreenOneZipDesktop.decorators
DownloadingStateOneZipDesktop.args = DownloadingStateDesktop.args

export const CompleteStateDesktop = Template.bind({})
CompleteStateDesktop.parameters = { argos: { modes: viewportModes('mobile') } }
CompleteStateDesktop.args = {
  downloadMetadata: {
    errorCount: 0,
    successCount: 12345,
    expectedCount: 12345,
  },
}

export const CanceledStateDesktop = Template.bind({})
CanceledStateDesktop.args = {
  downloadMetadata: {
    isCanceled: true,
  },
}

export const PartialSuccessStateDesktop = Template.bind({})
PartialSuccessStateDesktop.args = {
  downloadMetadata: {
    errorCount: 10,
    successCount: 12335,
    expectedCount: 12345,
  },
}

export const PartialSuccessStateMobile = Template.bind({})
PartialSuccessStateMobile.args = {
  downloadMetadata: {
    errorCount: 1,
    successCount: 1,
    expectedCount: 2,
  },
}

PartialSuccessStateMobile.globals = getMobileViewGlobals()
