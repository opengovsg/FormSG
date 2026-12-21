import { useCallback, useContext, useMemo } from 'react'
import {
  Controller,
  ControllerRenderProps,
  useFormContext,
} from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { datadogLogs } from '@datadog/browser-logs'

import { MAX_ATTACHMENTS_PER_FIELD } from 'formsg-shared/constants'
import { MB } from 'formsg-shared/constants/file'
import { FormColorTheme } from 'formsg-shared/types'
import { VALID_EXTENSIONS } from 'formsg-shared/utils/file-validation'

import { useAttachmentValidationRules } from '~utils/fieldValidation'
import fileArrayBuffer from '~utils/fileArrayBuffer'
import Attachment, { MultiAttachment } from '~components/Field/Attachment'

import { PublicFormContext } from '~features/public-form/PublicFormContext'

import { BaseFieldProps, FieldContainer } from '../FieldContainer'
import { AttachmentFieldInput, AttachmentFieldSchema } from '../types'

import { cloneNewFiles } from './cloneNewFiles'

export interface AttachmentFieldProps extends BaseFieldProps {
  schema: AttachmentFieldSchema
  disableRequiredValidation?: boolean
  showDownload?: boolean
}

/**
 * @precondition Must have a parent `react-hook-form#FormProvider` component.
 */
export const AttachmentField = ({
  schema,
  disableRequiredValidation,
  showDownload,
  colorTheme = FormColorTheme.Blue,
  isHighContrast,
}: AttachmentFieldProps): JSX.Element => {
  const { t } = useTranslation()
  const fieldName = schema._id
  const publicFormId = useContext(PublicFormContext)?.formId
  const validationRules = useAttachmentValidationRules(
    schema,
    disableRequiredValidation,
  )

  const { clearErrors, setError, control } =
    useFormContext<AttachmentFieldInput>()

  const maxSizeInBytes = useMemo(() => {
    if (!schema.attachmentSize) {
      return
    }
    return parseInt(schema.attachmentSize) * MB
  }, [schema.attachmentSize])

  const allowedFileTypes = schema.allowedFileTypes?.length
    ? schema.allowedFileTypes
    : undefined

  const setErrorMessage = useCallback(
    (errorMessage: string) => {
      setError(fieldName, { message: errorMessage })
    },
    [fieldName, setError],
  )

  const cloneFile = useCallback(
    async (file: File): Promise<File | null> => {
      // Android can hand over an empty Google Drive file, so fail here not at submit: https://bugs.chromium.org/p/chromium/issues/detail?id=1063576#c79
      try {
        const buffer = await fileArrayBuffer(file)
        const clone = new File([buffer], file.name, { type: file.type })

        if (clone.size === 0) {
          datadogLogs.logger.warn('attachment file clone is empty', {
            formId: publicFormId,
            fileName: file.name,
            originalSize: file.size,
            cloneSize: clone.size,
            reason: 'fileCloneEmpty',
          })
          return null
        }

        // React Hook Form's deepEqual sees File objects as equal, so mark it dirty: https://github.com/react-hook-form/react-hook-form/blob/v7.51.1/src/utils/deepEqual.ts
        return Object.assign(clone, { __dirtyField: 1 })
      } catch (error) {
        datadogLogs.logger.error(
          `handleFileChange error: ${error instanceof Error ? error.message : String(error)}`,
        )
        return null
      }
    },
    [publicFormId],
  )

  const handleFileChange = useCallback(
    (onChange: ControllerRenderProps['onChange']) =>
      async (file: File | null) => {
        if (schema.disabled) {
          return
        }
        clearErrors(fieldName)
        // Case where attachment is cleared.
        if (!file) {
          onChange(null)
          return
        }
        const clone = await cloneFile(file)
        if (!clone) {
          setErrorMessage(
            t(
              'features.publicForm.components.fields.attachment.error.fileReadError',
            ),
          )
        }
        onChange(clone ?? undefined)
        return clone !== null
      },
    [clearErrors, cloneFile, fieldName, schema.disabled, setErrorMessage, t],
  )

  const handleFilesChange = useCallback(
    (onChange: ControllerRenderProps['onChange'], current: File[]) =>
      async (files: File[]) => {
        if (schema.disabled) return
        clearErrors(fieldName)
        const cloned = await cloneNewFiles(current, files, cloneFile)
        if (cloned.kind === 'unreadable') {
          setErrorMessage(
            t(
              'features.publicForm.components.fields.attachment.error.fileReadErrorWithName',
              { fileName: cloned.file.name },
            ),
          )
          return false
        }
        return onChange(cloned.files)
      },
    [clearErrors, cloneFile, fieldName, schema.disabled, setErrorMessage, t],
  )

  return (
    <FieldContainer schema={schema} isHighContrast={isHighContrast}>
      <Controller
        control={control}
        render={({ field: { onChange, value, ...rest } }) =>
          schema.allowMultiple ? (
            <MultiAttachment
              {...rest}
              value={Array.isArray(value) ? value : []}
              colorScheme={`theme-${colorTheme}`}
              maxTotalSize={maxSizeInBytes}
              maxFiles={MAX_ATTACHMENTS_PER_FIELD}
              accept={VALID_EXTENSIONS}
              allowedFileTypes={allowedFileTypes}
              onChange={handleFilesChange(
                onChange,
                Array.isArray(value) ? value : [],
              )}
              onError={setErrorMessage}
              title={`${schema.questionNumber}. ${schema.title}`}
              showDownload={showDownload}
              showRemove={!schema.disabled}
            />
          ) : (
            <Attachment
              {...rest}
              value={Array.isArray(value) ? null : value}
              colorScheme={`theme-${colorTheme}`}
              maxSize={maxSizeInBytes}
              accept={VALID_EXTENSIONS}
              allowedFileTypes={allowedFileTypes}
              showFileSize
              onChange={handleFileChange(onChange)}
              onError={setErrorMessage}
              title={`${schema.questionNumber}. ${schema.title}`}
              showDownload={showDownload}
              showRemove={!schema.disabled}
            />
          )
        }
        name={fieldName}
        rules={validationRules}
      />
    </FieldContainer>
  )
}
