import { useCallback, useContext, useMemo } from 'react'
import { DropzoneProps, FileRejection } from 'react-dropzone'
import { useTranslation } from 'react-i18next'
import { datadogLogs } from '@datadog/browser-logs'
import imageCompression from 'browser-image-compression'

import { MB } from 'formsg-shared/constants/file'
import {
  getFileExtension,
  MAX_ZIP_ENTRY_COUNT,
  MAX_ZIP_UNZIPPED_BYTES,
} from 'formsg-shared/utils/file-validation'

import { PublicFormContext } from '~features/public-form/PublicFormContext'

import { readExifOrientation } from './utils/readExifOrientation'
import { validateAttachmentZips } from './utils/validateAttachmentZips'
import { getReadableFileSize } from './utils'

const IMAGE_UPLOAD_TYPES_TO_COMPRESS = ['image/jpeg', 'image/png']

type PreparedFile =
  | { kind: 'ok'; file: File }
  | { kind: 'error'; errorMessage: string }

export const useAttachmentFileChecks = ({
  allowedFileTypes,
  maxSize,
  tooLargeErrorKey = 'fileTooLarge',
}: Pick<DropzoneProps, 'maxSize'> & {
  allowedFileTypes?: string[]
  tooLargeErrorKey?: 'fileTooLarge' | 'totalSizeTooLarge'
}) => {
  const { t } = useTranslation()
  const publicFormId = useContext(PublicFormContext)?.formId

  const readableMaxSize = useMemo(
    () => (maxSize ? getReadableFileSize(maxSize) : undefined),
    [maxSize],
  )

  const getRejectionErrorMessage = useCallback(
    ({ file, errors }: FileRejection): string => {
      const [firstError] = errors
      switch (firstError.code) {
        case 'file-invalid-type':
          return allowedFileTypes
            ? t(
                'features.publicForm.components.fields.attachment.error.fileTypeNotAllowed',
                {
                  fileExt: getFileExtension(file.name),
                  allowedFileTypes: allowedFileTypes.join(', '),
                },
              )
            : t(
                `features.publicForm.components.fields.attachment.error.fileInvalidType`,
                { fileExt: getFileExtension(file.name) },
              )
        case 'too-many-files':
          return t(
            `features.publicForm.components.fields.attachment.error.tooManyFiles`,
          )
        default:
          return firstError.message
      }
    },
    [allowedFileTypes, t],
  )

  const getZipError = useCallback(
    async (files: File[]) => {
      const result = await validateAttachmentZips(files)
      if (!result) return
      if (result.error === 'zipFileInvalidType') {
        return t(
          'features.publicForm.components.fields.attachment.error.zipFileInvalidType',
          {
            stringOfInvalidExtensions: result.extensions.join(', '),
          },
        )
      }
      return t(
        `features.publicForm.components.fields.attachment.error.${result.error}`,
        {
          maxEntries: MAX_ZIP_ENTRY_COUNT,
          maxSize: getReadableFileSize(MAX_ZIP_UNZIPPED_BYTES),
        },
      )
    },
    [t],
  )

  const prepareFile = useCallback(
    async (file: File, compressTo = maxSize): Promise<PreparedFile> => {
      if (
        IMAGE_UPLOAD_TYPES_TO_COMPRESS.includes(file.type) &&
        compressTo &&
        file.size > compressTo
      ) {
        const blob = await readExifOrientation(file)
          .then((exifOrientation) =>
            imageCompression(file, {
              maxSizeMB: compressTo / MB,
              maxWidthOrHeight: 1440,
              initialQuality: 0.8,
              useWebWorker: false,
              preserveExif: true,
              exifOrientation,
            }),
          )
          .catch(() => null)
        // The rejection isn't logged: it can be a DOM event holding the whole image.
        if (!blob?.size) {
          datadogLogs.logger.warn('attachment compression failed', {
            formId: publicFormId,
            fileName: file.name,
            originalSize: file.size,
            originalType: file.type,
            reason: blob ? 'imageCompressionEmpty' : 'imageCompressionError',
          })
          return {
            kind: 'error',
            errorMessage: t(
              'features.publicForm.components.fields.attachment.error.imageProcessingError',
            ),
          }
        }
        return {
          kind: 'ok',
          file: new File([blob], file.name, { type: blob.type }),
        }
      }

      return { kind: 'ok', file }
    },
    [maxSize, publicFormId, t],
  )

  const fileValidator = useCallback<NonNullable<DropzoneProps['validator']>>(
    (file) => {
      if (file.size === 0) {
        return {
          code: 'file-empty',
          message: t(
            'features.publicForm.components.fields.attachment.error.fileEmpty',
          ),
        }
      }
      if (
        !IMAGE_UPLOAD_TYPES_TO_COMPRESS.includes(file.type) &&
        maxSize &&
        file.size > maxSize
      ) {
        return {
          code: 'file-too-large',
          message: t(
            `features.publicForm.components.fields.attachment.error.${tooLargeErrorKey}`,
            { readableMaxSize },
          ),
        }
      }
      return null
    },
    [maxSize, readableMaxSize, t, tooLargeErrorKey],
  )

  return {
    readableMaxSize,
    getRejectionErrorMessage,
    prepareFile,
    getZipError,
    fileValidator,
  }
}
