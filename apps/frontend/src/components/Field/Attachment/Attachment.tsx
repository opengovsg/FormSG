import { useCallback, useMemo } from 'react'
import { DropzoneProps } from 'react-dropzone'
import { useTranslation } from 'react-i18next'
import { Box, forwardRef, Text, UseFormControlProps } from '@chakra-ui/react'

import { ThemeColorScheme } from '~theme/foundations/colours'

import { downloadFile } from './utils/downloadFile'
import { AttachmentStylesProvider } from './AttachmentContext'
import { AttachmentDropzone } from './AttachmentDropzone'
import { AttachmentFileInfo } from './AttachmentFileInfo'
import {
  AttachmentDropHandler,
  useAttachmentDropzone,
} from './useAttachmentDropzone'
import { useAttachmentFileChecks } from './useAttachmentFileChecks'
import { getFileSizeInUnitOf } from './utils'

export interface AttachmentProps extends UseFormControlProps<HTMLElement> {
  /**
   * Callback to be invoked when the file is attached or removed.
   * Do not use undefined to clear the value, use null instead.
   * Resolve false if the file could not be stored. Any other result means it was.
   */
  onChange: (file: File | null) => void | Promise<void | boolean>
  /**
   * If exists, callback to be invoked when file has errors.
   */
  onError?: (errMsg: string) => void
  /**
   * Current value of the input.
   */
  value: File | undefined | null
  /**
   * Name of the input.
   */
  name: string
  /**
   * One or more
   * [unique file type specifiers](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file#unique_file_type_specifiers)
   * describing file types to allow
   */
  accept?: DropzoneProps['accept']
  /**
   * If exists, the only file types to accept in place of `accept`, named in
   * the error when a file of another type is picked.
   */
  allowedFileTypes?: string[]
  /**
   * Text to state miscellaneous uploaded file constraints.
   */
  fileConstraintsText?: string
  /**
   * If exists, files cannot be attached if they are above the maximum size
   * (in bytes).
   */
  maxSize?: DropzoneProps['maxSize']
  /**
   * Boolean flag on whether to show the file size helper message below the
   * input.
   */
  showFileSize?: boolean

  /**
   * Color scheme of the component.
   */
  colorScheme?: ThemeColorScheme

  /**
   * Show attachment download button.
   */
  showDownload?: boolean

  /**
   * Disable download button.
   */
  isDownloadDisabled?: boolean

  /**
   * Disable remove button.
   */
  isRemoveDisabled?: boolean

  /**
   * Show attachment removal button
   */
  showRemove?: boolean

  /**
   * Show replace button
   */
  showReplace?: boolean

  /**
   * Override callback function that is invoked when download button is clicked.
   */
  handleDownloadFileOverride?: () => void

  /**
   * Override callback function that is invoked when remove button is clicked.
   */
  handleRemoveFileOverride?: () => void

  /**
   * Callback function that is invoked when replace button is clicked. 'Show Replace' must be present for function to work.
   */
  handleReplaceFileOverride?: () => void
}

export const Attachment = forwardRef<AttachmentProps, 'div'>(
  (
    {
      onChange,
      onError,
      maxSize,
      fileConstraintsText,
      showFileSize,
      accept,
      allowedFileTypes,
      value,
      name,
      colorScheme,
      title,
      showDownload,
      showRemove,
      showReplace,
      isDownloadDisabled,
      isRemoveDisabled,
      handleDownloadFileOverride,
      handleRemoveFileOverride,
      handleReplaceFileOverride,
      ...props
    },
    ref,
  ) => {
    const { t } = useTranslation()
    // id to set on the rendered max size FormFieldMessage component.
    const maxSizeTextId = useMemo(() => `${name}-max-size`, [name])

    const {
      readableMaxSize,
      getRejectionErrorMessage,
      prepareFile,
      getZipError,
      fileValidator,
    } = useAttachmentFileChecks({ allowedFileTypes, maxSize })

    const hasKnownFileSize = !value || Number.isFinite(value.size)
    const showCounters = showFileSize && readableMaxSize && hasKnownFileSize

    const handleFileDrop = useCallback<AttachmentDropHandler>(
      async ([acceptedFile], rejectedFiles) => {
        const fail = (errMsg: string) => {
          onError?.(errMsg)
          return false
        }
        const [firstRejection] = rejectedFiles
        if (firstRejection) {
          return fail(getRejectionErrorMessage(firstRejection))
        }
        const zipError = await getZipError([acceptedFile])
        if (zipError) return fail(zipError)
        const prepared = await prepareFile(acceptedFile)
        if (prepared.kind === 'error') return fail(prepared.errorMessage)
        return (await onChange(prepared.file)) !== false
      },
      [getRejectionErrorMessage, onChange, onError, prepareFile, getZipError],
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
      multiple: false,
      accept,
      allowedFileTypes,
      validator: fileValidator,
      onDrop: handleFileDrop,
      colorScheme,
    })

    const _handleRemoveFile = useCallback(() => {
      onChange(null)
      rootRef.current?.focus()
    }, [onChange, rootRef])

    const handleRemoveFile = handleRemoveFileOverride ?? _handleRemoveFile

    const _handleDownloadFile = useCallback(() => {
      if (value) {
        downloadFile(value)
      }
    }, [value])

    const handleDownloadFile = handleDownloadFileOverride ?? _handleDownloadFile

    const _handleReplaceFile = useCallback(() => {
      onChange(null)
      rootRef.current?.focus()
    }, [onChange, rootRef])

    const handleReplaceFile = handleReplaceFileOverride ?? _handleReplaceFile

    return (
      <AttachmentStylesProvider value={styles}>
        <Box __css={styles.container}>
          <Box
            {...rootProps}
            {...(!value
              ? { role: 'button', ref: mergedRefs, __css: styles.dropzone }
              : {})}
            tabIndex={inputProps.disabled ? -1 : 0} // prevent focus capture when disabled
            aria-busy={isProcessing}
          >
            {value ? (
              <AttachmentFileInfo
                file={value}
                handleRemoveFile={handleRemoveFile}
                handleDownloadFile={handleDownloadFile}
                handleReplaceFile={handleReplaceFile}
                showDownload={showDownload}
                showRemove={showRemove}
                showReplace={showReplace}
                isDownloadDisabled={isDownloadDisabled}
                isRemoveDisabled={isRemoveDisabled}
              />
            ) : (
              <AttachmentDropzone
                isDragActive={isDragActive}
                isLoading={isProcessing}
                inputProps={dropzoneInputProps}
                readableMaxSize={readableMaxSize}
                question={title}
              />
            )}
          </Box>
          <Box
            mt={fileConstraintsText || showCounters ? '0.5rem' : 0}
            gap="0.25rem"
          >
            {fileConstraintsText ? (
              <Text
                id={maxSizeTextId}
                color="secondary.400"
                textStyle="body-2"
                aria-hidden
              >
                {t(
                  'features.publicForm.components.fields.attachment.fileConstraintsText',
                  {
                    fileConstraintsText,
                  },
                )}
              </Text>
            ) : null}
            {showCounters ? (
              <Text
                id={maxSizeTextId}
                color="secondary.400"
                textStyle="body-2"
                whiteSpace="pre-line"
                aria-live="polite"
              >
                {t(
                  'features.publicForm.components.fields.attachment.attachmentSizeCounter',
                  {
                    usedSize: getFileSizeInUnitOf(
                      value?.size ?? 0,
                      maxSize ?? 0,
                    ),
                    readableMaxSize,
                  },
                )}
              </Text>
            ) : null}
          </Box>
        </Box>
      </AttachmentStylesProvider>
    )
  },
)
