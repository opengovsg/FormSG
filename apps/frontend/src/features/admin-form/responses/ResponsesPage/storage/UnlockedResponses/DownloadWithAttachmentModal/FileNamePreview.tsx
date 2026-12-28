import { ReactNode, useEffect, useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { IconType } from 'react-icons'
import {
  BiChevronRight,
  BiPaperclip,
  BiSolidFilePdf,
  BiSolidFolder,
  BiSolidFolderOpen,
  BiSolidSpreadsheet,
} from 'react-icons/bi'
import { MdFolderZip } from 'react-icons/md'
import {
  Badge,
  Box,
  chakra,
  Flex,
  FlexProps,
  Icon,
  Stack,
  Text,
} from '@chakra-ui/react'

import { useAdminForm } from '~features/admin-form/common/queries'

import { DownloadOptions } from '../../types'
import {
  getAttachmentFileName,
  getOneZipCsvFileName,
  getOneZipFileName,
} from '../../utils/downloadFileNames'
import { getResponseFolderName } from '../../utils/responseFolderName'

const ROW_HEIGHT = '2rem'
const ROW_GAP = '0.25rem'
const TREE_LINE = '1px solid var(--chakra-colors-neutral-400)'
// Lines up a top-level file with the names of the expandable rows beside it
const CHEVRON_WIDTH = '1.25rem'

const Variable = ({ children }: { children: string }): JSX.Element => (
  <Badge colorScheme="primary" variant="subtle" color="secondary.500">
    {children}
  </Badge>
)

interface FileNameProps {
  name: string
  labels: Record<string, string>
}

// Shows each {placeholder} in a file name as a bubble
const FileName = ({ name, labels }: FileNameProps): JSX.Element => (
  <>
    {name
      .split(/\{(\w+)\}/)
      .map((part, index) =>
        index % 2 ? <Variable key={index}>{labels[part]}</Variable> : part,
      )}
  </>
)

interface RowNameProps {
  icon?: IconType
  children: ReactNode
}

const RowName = ({ icon, children }: RowNameProps): JSX.Element => (
  <Flex as="span" align="center" gap="0.375rem">
    {icon ? <Icon as={icon} boxSize="1rem" color="secondary.400" /> : null}
    {children}
  </Flex>
)

const TreeRow = (props: FlexProps): JSX.Element => (
  <Flex as="p" align="center" minH={ROW_HEIGHT} {...props} />
)

// Each item draws its own elbow, and every item but the last carries the
// line down to its next sibling, so the lines stay joined when folders open.
const TreeItem = ({ children }: { children: ReactNode }): JSX.Element => (
  <Box
    as="li"
    position="relative"
    pl={CHEVRON_WIDTH}
    sx={{
      '&::before': {
        content: '""',
        position: 'absolute',
        left: 0,
        top: `-${ROW_GAP}`,
        height: `calc(${ROW_GAP} + ${ROW_HEIGHT} / 2)`,
        width: '0.875rem',
        borderLeft: TREE_LINE,
        borderBottom: TREE_LINE,
        borderBottomLeftRadius: '4px',
      },
      '&:not(:last-of-type)::after': {
        content: '""',
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: `-${ROW_GAP}`,
        borderLeft: TREE_LINE,
      },
    }}
  >
    {children}
  </Box>
)

const FileRow = ({ icon, children }: RowNameProps): JSX.Element => (
  <TreeItem>
    <TreeRow>
      <RowName icon={icon}>{children}</RowName>
    </TreeRow>
  </TreeItem>
)

interface ExpandableRowProps {
  icon: IconType
  name: ReactNode
  isOpen: boolean
  onToggle: () => void
  children: ReactNode
}

const ExpandableRow = ({
  icon,
  name,
  isOpen,
  onToggle,
  children,
}: ExpandableRowProps): JSX.Element => {
  return (
    <>
      <TreeRow>
        <chakra.button
          type="button"
          aria-expanded={isOpen}
          onClick={onToggle}
          display="flex"
          alignItems="center"
          gap="0.25rem"
          ml="-0.25rem"
          px="0.25rem"
          minH={ROW_HEIGHT}
          borderRadius="4px"
          _hover={{ bg: 'primary.200' }}
          _focusVisible={{
            outline: 'none',
            boxShadow: '0 0 0 2px var(--chakra-colors-primary-500)',
          }}
        >
          <Icon
            as={BiChevronRight}
            transition="transform 0.15s"
            transform={isOpen ? 'rotate(90deg)' : undefined}
          />
          <RowName icon={isOpen ? BiSolidFolderOpen : icon}>{name}</RowName>
        </chakra.button>
      </TreeRow>
      {isOpen ? (
        <Stack
          as="ul"
          listStyleType="none"
          spacing={ROW_GAP}
          mt={ROW_GAP}
          ml="0.5rem"
        >
          {children}
        </Stack>
      ) : null}
    </>
  )
}

type ExpandableRowId = 'zip' | 'folder1' | 'folder2'

interface FileNamePreviewProps {
  downloadOptions: DownloadOptions
}

/**
 * Shows admins how downloaded files are named and arranged, with variable
 * bubbles in place of real values. Names come from the same functions the
 * download uses. The arrangement mirrors useDecryptionWorkers.
 */
export const FileNamePreview = ({
  downloadOptions,
}: FileNamePreviewProps): JSX.Element => {
  const { isDownloadCsv, isDownloadAttachments, isDownloadPdf } =
    downloadOptions
  const { data: adminForm } = useAdminForm()
  const { t } = useTranslation('translation', {
    keyPrefix:
      'features.adminForm.responses.responsesPage.storage.unlockedResponses.downloadWithAttachmentModal.confirmationScreen',
  })
  const labelId = useId()

  const folderNameFieldId = downloadOptions.folderNameField?._id
  const [openRows, setOpenRows] = useState<ExpandableRowId[]>([])
  // Opens the zip when a field is picked, so admins see the folder names change.
  // Folders stay closed, as showing everything at once was overwhelming.
  useEffect(() => {
    if (folderNameFieldId)
      setOpenRows((rows) => (rows.includes('zip') ? rows : [...rows, 'zip']))
  }, [folderNameFieldId])
  const getToggleProps = (row: ExpandableRowId) => ({
    isOpen: openRows.includes(row),
    onToggle: () =>
      setOpenRows((rows) =>
        rows.includes(row) ? rows.filter((r) => r !== row) : [...rows, row],
      ),
  })

  const questionTitle = adminForm?.form_fields.find(
    ({ _id }) => _id === folderNameFieldId,
  )?.title
  const labels: Record<string, string> = {
    formTitle: t('fileNamePreview.formTitle'),
    formId: t('fileNamePreview.formId'),
    responseId1: `${t('fileNamePreview.responseId')} 1`,
    responseId2: `${t('fileNamePreview.responseId')} 2`,
    questionNumber: t('fileNamePreview.questionNumber'),
    fileName: t('fileNamePreview.fileName'),
    answer: questionTitle ?? '',
  }
  const name = (fileName: string) => (
    <FileName name={fileName} labels={labels} />
  )
  const responseName = (number: number) =>
    getResponseFolderName({
      refNo: `{responseId${number}}`,
      answer: questionTitle ? '{answer}' : '',
    })
  const pdfRow = (fileName: string) => (
    <FileRow icon={BiSolidFilePdf}>{name(fileName)}</FileRow>
  )
  const attachmentRow = (
    <FileRow icon={BiPaperclip}>
      {name(getAttachmentFileName('{questionNumber}', '{fileName}'))}
    </FileRow>
  )
  const moreRow = <FileRow>…</FileRow>

  const responseFolder = (number: 1 | 2) =>
    isDownloadAttachments ? (
      <TreeItem>
        <ExpandableRow
          icon={BiSolidFolder}
          name={name(responseName(number))}
          {...getToggleProps(`folder${number}`)}
        >
          {isDownloadPdf ? pdfRow(`${responseName(number)}.pdf`) : null}
          {attachmentRow}
        </ExpandableRow>
      </TreeItem>
    ) : (
      pdfRow(`${responseName(number)}.pdf`)
    )
  const oneZipTree = (
    <ExpandableRow
      icon={MdFolderZip}
      name={name(getOneZipFileName('{formTitle}', '{formId}'))}
      {...getToggleProps('zip')}
    >
      {isDownloadCsv ? (
        <FileRow icon={BiSolidSpreadsheet}>
          {name(getOneZipCsvFileName('{formTitle}', '{formId}'))}
        </FileRow>
      ) : null}
      {responseFolder(1)}
      {responseFolder(2)}
      {moreRow}
    </ExpandableRow>
  )

  return (
    <Box>
      <Text
        id={labelId}
        textStyle="subhead-1"
        color="secondary.700"
        mb="0.75rem"
      >
        {t('howFilesAreSaved')}
      </Text>
      <Box
        role="group"
        aria-labelledby={labelId}
        borderWidth="1px"
        borderColor="neutral.300"
        borderRadius="4px"
        p="1rem"
        whiteSpace="nowrap"
        overflowX="auto"
        textStyle="body-2"
        color="secondary.500"
      >
        {oneZipTree}
      </Box>
    </Box>
  )
}
