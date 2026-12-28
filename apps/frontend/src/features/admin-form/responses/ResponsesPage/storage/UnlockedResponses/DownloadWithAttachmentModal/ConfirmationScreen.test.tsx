import { ChakraProvider, Modal, ModalContent } from '@chakra-ui/react'
import { GrowthBook, GrowthBookProvider } from '@growthbook/growthbook-react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { featureFlags } from 'formsg-shared/constants'
import { BasicField, Language } from 'formsg-shared/types'

import i18n from '~/i18n/i18n'

import { theme } from '~theme/index'

import { BASICFIELD_TO_DRAWER_META } from '~features/admin-form/create/constants'

import { DownloadOptions } from '../../types'
import { FOLDER_NAME_FIELD_TYPES } from '../../utils/responseFolderName'

import { ConfirmationScreen } from './ConfirmationScreen'

vi.mock('~features/admin-form/common/queries', () => ({
  useAdminForm: () => ({
    data: {
      form_fields: [
        { _id: 'name', fieldType: BasicField.ShortText, title: 'Name' },
      ],
    },
  }),
}))

const mocks = vi.hoisted(() => ({ isOneZip: true }))

vi.mock('~features/admin-form/responses/hooks', () => ({
  useIsOneZipDownload: () => mocks.isOneZip,
  useResponsesDownloadVersion: () => ['v2', vi.fn()],
}))

const NAME = { _id: 'name', fieldType: BasicField.ShortText }

const renderScreen = (downloadOptions: DownloadOptions) => {
  const growthbook = new GrowthBook({
    features: {
      [featureFlags.attachmentsFolderNamePicker]: { defaultValue: true },
    },
  })
  render(
    <GrowthBookProvider growthbook={growthbook}>
      <ChakraProvider theme={theme}>
        <Modal isOpen onClose={vi.fn()}>
          <ModalContent>
            <ConfirmationScreen
              downloadOptions={downloadOptions}
              onCancel={vi.fn()}
              onDownload={vi.fn()}
              isDownloading={false}
              responsesCount={2}
            />
          </ModalContent>
        </Modal>
      </ChakraProvider>
    </GrowthBookProvider>,
  )
}

const openRow = (name: RegExp) =>
  userEvent.setup().click(screen.getByRole('button', { name }))

const getPreviewRows = () =>
  within(screen.getByRole('group', { name: 'How files are saved' }))
    .getAllByRole('paragraph')
    .map(({ textContent }) => textContent)

describe('ConfirmationScreen file name preview', () => {
  beforeAll(() => i18n.changeLanguage(Language.ENGLISH))

  it('starts closed, then opens to the CSV and a folder per response named by the picked question', async () => {
    renderScreen({
      isDownloadCsv: true,
      isDownloadAttachments: true,
      isDownloadPdf: true,
      folderNameField: NAME,
    })
    expect(getPreviewRows()).toEqual(['Form title - Form ID.zip'])

    await openRow(/\.zip/)

    expect(getPreviewRows()).toEqual([
      'Form title - Form ID.zip',
      'Form title - Form ID.csv',
      'Name - RefNo Response ID 1',
      'Name - RefNo Response ID 2',
      '…',
    ])
    expect(screen.queryByText(/single \.zip file/)).not.toBeInTheDocument()
  })

  it('opens a folder to show its PDF and attachments, and closes it again', async () => {
    renderScreen({
      isDownloadCsv: false,
      isDownloadAttachments: true,
      isDownloadPdf: true,
      folderNameField: NAME,
    })
    await openRow(/\.zip/)

    await openRow(/Response ID 1/)
    expect(getPreviewRows()).toEqual([
      'Form title - Form ID.zip',
      'Name - RefNo Response ID 1',
      'Name - RefNo Response ID 1.pdf',
      'Question Number - File name',
      'Name - RefNo Response ID 2',
      '…',
    ])

    await openRow(/Response ID 1/)
    expect(getPreviewRows()).toHaveLength(4)
  })

  it('names folders by Response ID only, holding only attachments when PDFs are not downloaded', async () => {
    renderScreen({
      isDownloadCsv: false,
      isDownloadAttachments: true,
      isDownloadPdf: false,
    })
    await openRow(/\.zip/)
    await openRow(/Response ID 1/)

    expect(getPreviewRows()).toEqual([
      'Form title - Form ID.zip',
      'RefNo Response ID 1',
      'Question Number - File name',
      'RefNo Response ID 2',
      '…',
    ])
  })

  it('shows PDFs instead of folders when attachments are not downloaded', async () => {
    renderScreen({
      isDownloadCsv: false,
      isDownloadAttachments: false,
      isDownloadPdf: true,
      folderNameField: NAME,
    })
    await openRow(/\.zip/)

    expect(getPreviewRows()).toEqual([
      'Form title - Form ID.zip',
      'Name - RefNo Response ID 1.pdf',
      'Name - RefNo Response ID 2.pdf',
      '…',
    ])
  })
})

describe('ConfirmationScreen folder name picker', () => {
  beforeAll(() => i18n.changeLanguage(Language.ENGLISH))

  it('lists every field type admins can use', () => {
    renderScreen({
      isDownloadCsv: false,
      isDownloadAttachments: true,
      isDownloadPdf: true,
    })
    const description = screen.getByText(/^Names will start with/)
    FOLDER_NAME_FIELD_TYPES.forEach((fieldType) =>
      expect(description).toHaveTextContent(
        BASICFIELD_TO_DRAWER_META[fieldType].label,
      ),
    )
  })
})

describe('ConfirmationScreen in v1', () => {
  beforeAll(() => i18n.changeLanguage(Language.ENGLISH))
  beforeEach(() => {
    mocks.isOneZip = false
  })
  afterEach(() => {
    mocks.isOneZip = true
  })

  it('keeps the sentence and shows no preview', () => {
    renderScreen({
      isDownloadCsv: true,
      isDownloadAttachments: true,
      isDownloadPdf: true,
    })
    expect(screen.getByText(/separate \.zip file/)).toBeInTheDocument()
    expect(
      screen.queryByRole('group', { name: 'How files are saved' }),
    ).not.toBeInTheDocument()
  })
})
