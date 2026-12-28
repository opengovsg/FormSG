import { useTranslation } from 'react-i18next'
import {
  Badge,
  Box,
  Flex,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Stack,
  Text,
  Wrap,
} from '@chakra-ui/react'
import { useFeatureIsOn } from '@growthbook/growthbook-react'

import { featureFlags } from 'formsg-shared/constants'
import { Language } from 'formsg-shared/types'

import { useIsMobile } from '~hooks/useIsMobile'
import Button from '~components/Button'
import { SingleSelect } from '~components/Dropdown'
import FormLabel from '~components/FormControl/FormLabel'
import InlineMessage from '~components/InlineMessage'
import { ModalCloseButton } from '~components/Modal'
import { Switch } from '~components/Toggle/Switch'

import { useAdminForm } from '~features/admin-form/common/queries'
import { BASICFIELD_TO_DRAWER_META } from '~features/admin-form/create/constants'
import {
  V1Icon,
  V2Icon,
} from '~features/admin-form/responses/components/versionIcons'
import {
  useIsOneZipDownload,
  useResponsesDownloadVersion,
} from '~features/admin-form/responses/hooks'
import { augmentFieldWithQuestionNo } from '~features/form/utils'

import { DownloadOptions, isCsvOnlyDownload } from '../../types'
import { FOLDER_NAME_FIELD_TYPES } from '../../utils/responseFolderName'

import { FileNamePreview } from './FileNamePreview'

const FOLDER_NAME_FIELD_LABELS = new Intl.ListFormat(Language.ENGLISH).format(
  FOLDER_NAME_FIELD_TYPES.map(
    (fieldType) => BASICFIELD_TO_DRAWER_META[fieldType].label,
  ),
)

type FolderNameField = DownloadOptions['folderNameField']

interface FolderNamePickerProps {
  isPdfOnly: boolean
  value: FolderNameField
  onChange: (field: FolderNameField) => void
}

const FolderNamePicker = ({
  isPdfOnly,
  value,
  onChange,
}: FolderNamePickerProps): JSX.Element => {
  const { data: adminForm } = useAdminForm()
  const { t } = useTranslation('translation', {
    keyPrefix:
      'features.adminForm.responses.responsesPage.storage.unlockedResponses.downloadWithAttachmentModal.confirmationScreen',
  })
  // Numbered before filtering, so the numbers match the form
  const fields = augmentFieldWithQuestionNo(
    adminForm?.form_fields ?? [],
  ).filter(({ fieldType }) => FOLDER_NAME_FIELD_TYPES.includes(fieldType))
  return (
    <Box>
      <FormLabel
        // The select looks for its label by this id
        id="folderNameFieldId-label"
        color="secondary.700"
        isRequired={false}
        description={t('folderNameDescription', {
          fieldTypes: FOLDER_NAME_FIELD_LABELS,
        })}
      >
        {t(isPdfOnly ? 'pdfNameLabel' : 'folderNameLabel')}
      </FormLabel>
      <SingleSelect
        name="folderNameFieldId"
        // Keeps the menu in the modal, as modals hide everything outside them
        // from screen readers
        portalMenu={false}
        placeholder={t('folderNamePlaceholder')}
        items={fields.map(({ _id, title, questionNumber, fieldType }) => ({
          value: _id,
          label: `${questionNumber}. ${title}`,
          icon: BASICFIELD_TO_DRAWER_META[fieldType].icon,
        }))}
        value={value?._id ?? ''}
        onChange={(fieldId) => {
          const field = fields.find(({ _id }) => _id === fieldId)
          onChange(field && { _id: field._id, fieldType: field.fieldType })
        }}
      />
    </Box>
  )
}

type HowFilesAreSavedKey =
  | 'zipDescription'
  | 'zipWithoutFoldersDescription'
  | 'csvDescription'
  | 'attachmentsDescription'
  | 'pdfsDescription'

interface ConfirmationScreenProps {
  onCancel: () => void
  onDownload: () => void
  isDownloading: boolean
  responsesCount: number
  downloadOptions: DownloadOptions
  onDownloadOptionsChange?: (downloadOptions: DownloadOptions) => void
  isCsvFollowingTable?: boolean
  isResponsesCountHidden?: boolean
}

export const ConfirmationScreen = ({
  downloadOptions,
  onDownloadOptionsChange,
  onCancel,
  isDownloading,
  onDownload,
  responsesCount,
  isCsvFollowingTable,
  isResponsesCountHidden,
}: ConfirmationScreenProps): JSX.Element => {
  const isCsvOnly = isCsvOnlyDownload(downloadOptions)
  const isOneZipEnabled = useFeatureIsOn(featureFlags.attachmentsOneZip)
  const isVersionSwitchShown = isOneZipEnabled && !isCsvOnly
  const isOneZip = useIsOneZipDownload()
  const isFolderNamePickerOn = useFeatureIsOn(
    featureFlags.attachmentsFolderNamePicker,
  )
  const isFolderNamePickerShown = isFolderNamePickerOn && isOneZip && !isCsvOnly
  const [, setDownloadVersion] = useResponsesDownloadVersion()
  const isMobile = useIsMobile()
  const { t: confirmationScreenTranslation } = useTranslation('translation', {
    keyPrefix:
      'features.adminForm.responses.responsesPage.storage.unlockedResponses.downloadWithAttachmentModal.confirmationScreen',
  })
  const { t } = useTranslation()

  const getHowFilesAreSavedKeys = (): HowFilesAreSavedKey[] => {
    if (isCsvOnly) return []
    if (isOneZip)
      return [
        downloadOptions.isDownloadAttachments
          ? 'zipDescription'
          : 'zipWithoutFoldersDescription',
      ]
    const keys: HowFilesAreSavedKey[] = []
    if (downloadOptions.isDownloadCsv) keys.push('csvDescription')
    if (downloadOptions.isDownloadAttachments)
      keys.push('attachmentsDescription')
    if (downloadOptions.isDownloadPdf) keys.push('pdfsDescription')
    return keys
  }
  const howFilesAreSavedKeys = getHowFilesAreSavedKeys()

  return (
    <>
      <ModalCloseButton />
      <ModalHeader color="secondary.700" pr="4.5rem">
        <Wrap shouldWrapChildren direction="row" align="center">
          <Text>{confirmationScreenTranslation('downloadTitle')}</Text>
          {isVersionSwitchShown ? (
            <Flex lineHeight={0}>
              <Switch
                isChecked={isOneZip}
                onChange={(event) =>
                  setDownloadVersion(event.target.checked ? 'v2' : 'v1')
                }
                checkedIcon={V2Icon}
                uncheckedIcon={V1Icon}
                aria-label={confirmationScreenTranslation(
                  'downloadVersionLabel',
                )}
              />
            </Flex>
          ) : null}
          {isCsvOnly ? null : (
            <Badge
              w="fit-content"
              colorScheme="primary"
              variant="subtle"
              color="secondary.500"
            >
              {t('features.common.betaBadgeLabel')}
            </Badge>
          )}
        </Wrap>
      </ModalHeader>
      <ModalBody whiteSpace="pre-wrap" color="secondary.500">
        <Stack spacing="1rem">
          {/* Set for the new table, where filters pick every file downloaded, not just the CSV */}
          {isCsvFollowingTable ? (
            <Text>
              {confirmationScreenTranslation('filtersApplyToDownload')}
            </Text>
          ) : undefined}
          <Box>
            {isResponsesCountHidden ? null : (
              <Text>
                <b>{confirmationScreenTranslation('numberOfResponses')}:</b>{' '}
                {responsesCount.toLocaleString()}
              </Text>
            )}
            {howFilesAreSavedKeys.length > 0 && !isFolderNamePickerShown ? (
              <Text>
                <b>{confirmationScreenTranslation('howFilesAreSaved')}:</b>{' '}
                {howFilesAreSavedKeys
                  .map((key) => confirmationScreenTranslation(key))
                  .join(' ')}
              </Text>
            ) : null}
          </Box>
          {isFolderNamePickerShown ? (
            <FolderNamePicker
              isPdfOnly={!downloadOptions.isDownloadAttachments}
              value={downloadOptions.folderNameField}
              onChange={(folderNameField) =>
                onDownloadOptionsChange?.({
                  ...downloadOptions,
                  folderNameField,
                })
              }
            />
          ) : null}
          {isFolderNamePickerShown ? (
            <FileNamePreview downloadOptions={downloadOptions} />
          ) : null}
          <InlineMessage>
            {confirmationScreenTranslation('intensiveOperationWarning')}
          </InlineMessage>
          {responsesCount === 0 && (
            <InlineMessage variant="warning">
              {confirmationScreenTranslation('noResponsesInSelectedDateRange')}
            </InlineMessage>
          )}
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Stack
          direction={{ base: 'column', md: 'row-reverse' }}
          w="100%"
          justify="end"
        >
          <Button
            isFullWidth={isMobile}
            onClick={onDownload}
            isLoading={isDownloading}
            isDisabled={responsesCount === 0}
          >
            {confirmationScreenTranslation('startDownload')}
          </Button>
          <Button
            isFullWidth={isMobile}
            variant="clear"
            colorScheme="secondary"
            onClick={onCancel}
            isDisabled={isDownloading}
          >
            {t('features.common.cancel')}
          </Button>
        </Stack>
      </ModalFooter>
    </>
  )
}
