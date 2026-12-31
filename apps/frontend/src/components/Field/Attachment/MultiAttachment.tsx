import { useCallback } from 'react'
import { DropzoneProps } from 'react-dropzone'
import { useTranslation } from 'react-i18next'
import {
  Box,
  forwardRef,
  Stack,
  Text,
  UseFormControlProps,
} from '@chakra-ui/react'

import {
  findFileNameClash,
  findInvalidFileNameReason,
} from 'formsg-shared/utils/attachment'

import { ThemeColorScheme } from '~theme/foundations/colours'

import { downloadFile } from './utils/downloadFile'
import { totalFileSize } from './utils/totalFileSize'
import { AttachmentStylesProvider } from './AttachmentContext'
import { AttachmentDropzone } from './AttachmentDropzone'
import { AttachmentFileInfo } from './AttachmentFileInfo'
import {
  AttachmentDropHandler,
  useAttachmentDropzone,
} from './useAttachmentDropzone'
import { useAttachmentFileChecks } from './useAttachmentFileChecks'
import { getFileSizeInUnitOf } from './utils'

export interface MultiAttachmentProps extends UseFormControlProps<HTMLElement> {
  /** Resolve false if the files could not be stored. Any other result means they were. */
  onChange: (files: File[]) => void | Promise<void | boolean>
  onError?: (errMsg: string) => void
  value: File[]
  name: string
  accept?: DropzoneProps['accept']
  allowedFileTypes?: string[]
  maxTotalSize?: number
  maxFiles: number
  colorScheme?: ThemeColorScheme
  showDownload?: boolean
  showRemove?: boolean
}

export const MultiAttachment = forwardRef<MultiAttachmentProps, 'div'>(
  (
    {
      onChange,
      onError,
      maxTotalSize,
      maxFiles,
      accept,
      allowedFileTypes,
      value: files,
      name,
      colorScheme,
      title,
      showDownload,
      showRemove,
      ...props
    },
    ref,
  ) => {
    const { t } = useTranslation()

    const {
      readableMaxSize,
      getRejectionErrorMessage,
      prepareFile,
      getZipError,
      fileValidator,
    } = useAttachmentFileChecks({
      allowedFileTypes,
      maxSize: maxTotalSize,
      tooLargeErrorKey: 'totalSizeTooLarge',
    })

    const handleFileDrop = useCallback<AttachmentDropHandler>(
      async (acceptedFiles, rejectedFiles) => {
        const fail = (errMsg: string) => {
          onError?.(errMsg)
          return false
        }
        const [firstRejection] = rejectedFiles
        if (firstRejection) {
          return fail(getRejectionErrorMessage(firstRejection))
        }
        if (files.length + acceptedFiles.length > maxFiles) {
          return fail(
            t(
              'features.publicForm.components.fields.attachment.error.tooManyAttachments',
              { maxFiles },
            ),
          )
        }
        if (
          findInvalidFileNameReason(acceptedFiles.map(({ name }) => name)) !==
          undefined
        ) {
          return fail(
            t(
              'features.publicForm.components.fields.attachment.error.invalidFilename',
            ),
          )
        }
        const clash = findFileNameClash(
          [...files, ...acceptedFiles].map(({ name }) => name),
        )
        if (clash) {
          return fail(
            t(
              'features.publicForm.components.fields.attachment.error.duplicateFilename',
              { fileName: clash.name },
            ),
          )
        }
        const zipError = await getZipError([...files, ...acceptedFiles])
        if (zipError) return fail(zipError)
        const newFiles: File[] = []
        for (const file of acceptedFiles) {
          const result = await prepareFile(
            file,
            maxTotalSize &&
              Math.max(
                0,
                maxTotalSize - totalFileSize([...files, ...newFiles]),
              ),
          )
          if (result.kind === 'error') return fail(result.errorMessage)
          newFiles.push(result.file)
        }
        const nextFiles = [...files, ...newFiles]
        if (maxTotalSize && totalFileSize(nextFiles) > maxTotalSize) {
          return fail(
            t(
              'features.publicForm.components.fields.attachment.error.totalSizeTooLarge',
              { readableMaxSize },
            ),
          )
        }
        return (await onChange(nextFiles)) !== false
      },
      [
        files,
        getRejectionErrorMessage,
        getZipError,
        maxFiles,
        maxTotalSize,
        onChange,
        onError,
        prepareFile,
        readableMaxSize,
        t,
      ],
    )

    const {
      inputProps,
      rootRef,
      mergedRefs,
      isDragActive,
      isProcessing,
      styles,
      rootProps,
      dropzoneInputProps,
    } = useAttachmentDropzone({
      formControlProps: props,
      ref,
      name,
      multiple: true,
      accept,
      allowedFileTypes,
      validator: fileValidator,
      onDrop: handleFileDrop,
      colorScheme,
    })

    const handleRemoveFile = useCallback(
      (index: number) => {
        onChange(files.filter((_, i) => i !== index))
        rootRef.current?.focus()
      },
      [files, onChange, rootRef],
    )

    return (
      <AttachmentStylesProvider value={styles}>
        <Box __css={styles.container}>
          <Box
            {...rootProps}
            role="button"
            ref={mergedRefs}
            __css={styles.dropzone}
            tabIndex={inputProps.disabled ? -1 : 0}
            aria-busy={isProcessing}
          >
            <AttachmentDropzone
              isDragActive={isDragActive}
              isLoading={isProcessing}
              inputProps={dropzoneInputProps}
              readableMaxSize={readableMaxSize}
              question={title}
            />
          </Box>
          {readableMaxSize ? (
            <Text
              mt="0.5rem"
              color="secondary.400"
              textStyle="body-2"
              whiteSpace="pre-line"
              aria-live="polite"
            >
              {t(
                'features.publicForm.components.fields.attachment.maxAttachmentSize',
                {
                  usedSize: getFileSizeInUnitOf(
                    totalFileSize(files),
                    maxTotalSize ?? 0,
                  ),
                  readableMaxSize,
                  fileCount: files.length,
                  maxFiles,
                },
              )}
            </Text>
          ) : null}
          {files.length > 0 ? (
            <Stack mt="0.75rem" spacing="0.5rem">
              {files.map((file, index) => (
                <AttachmentFileInfo
                  key={file.name}
                  file={file}
                  handleRemoveFile={() => handleRemoveFile(index)}
                  handleDownloadFile={() => downloadFile(file)}
                  showDownload={showDownload}
                  showRemove={showRemove}
                  isRemoveDisabled={isProcessing}
                />
              ))}
            </Stack>
          ) : null}
        </Box>
      </AttachmentStylesProvider>
    )
  },
)
