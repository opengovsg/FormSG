import { ForwardedRef, useContext, useMemo, useState } from 'react'
import { DropzoneOptions, useDropzone } from 'react-dropzone'
import { useTranslation } from 'react-i18next'
import {
  useFormControl,
  UseFormControlProps,
  useMergeRefs,
  useMultiStyleConfig,
} from '@chakra-ui/react'
import omit from 'lodash/omit'

import { ATTACHMENT_THEME_KEY } from '~theme/components/Field/Attachment'
import { ThemeColorScheme } from '~theme/foundations/colours'

import { PublicFormContext } from '~features/public-form/PublicFormContext'

interface UseAttachmentDropzoneProps extends Pick<
  DropzoneOptions,
  'multiple' | 'accept' | 'validator'
> {
  formControlProps: UseFormControlProps<HTMLElement>
  ref: ForwardedRef<HTMLElement>
  name: string
  allowedFileTypes?: string[]
  colorScheme?: ThemeColorScheme
  onDrop: (
    ...args: Parameters<NonNullable<DropzoneOptions['onDrop']>>
  ) => Promise<boolean | void>
  onError?: (message: string) => void
}

export const useAttachmentDropzone = ({
  formControlProps,
  ref,
  name,
  multiple,
  accept,
  allowedFileTypes,
  validator,
  onDrop,
  colorScheme,
  onError,
}: UseAttachmentDropzoneProps) => {
  const pendingAttachments = useContext(PublicFormContext)?.pendingAttachments
  const { t } = useTranslation()
  const [isAddingFiles, setIsAddingFiles] = useState(false)
  // Merge given props with any form control props, if they exist.
  const inputProps = useFormControl(
    isAddingFiles
      ? { ...formControlProps, isDisabled: true }
      : formControlProps,
  )

  const { getRootProps, getInputProps, isDragActive, rootRef } = useDropzone({
    multiple,
    accept: allowedFileTypes ?? accept,
    disabled: inputProps.disabled,
    validator,
    noClick: inputProps.readOnly,
    noDrag: inputProps.readOnly,
    onDrop: (...args) => {
      setIsAddingFiles(true)
      const work = onDrop(...args)
        .then((success) => success === true)
        .catch(() => {
          onError?.(
            t(
              'features.publicForm.components.fields.attachment.error.fileReadError',
            ),
          )
          return false
        })
        .finally(() => setIsAddingFiles(false))
      pendingAttachments?.track(work)
    },
  })

  const mergedRefs = useMergeRefs(rootRef, ref)

  const styles = useMultiStyleConfig(ATTACHMENT_THEME_KEY, {
    isDragActive,
    colorScheme,
  })

  const rootProps = useMemo(
    () =>
      getRootProps({
        'aria-busy': isAddingFiles,
        // Root div does not need id prop, prevents duplicate ids.
        ...omit(inputProps, ['id', 'aria-describedby']),
        // Prevent the field from being used when in readOnly state.
        onKeyDown: (e) => {
          if (inputProps.readOnly) e.stopPropagation()
        },
      }),
    [getRootProps, inputProps, isAddingFiles],
  )

  const dropzoneInputProps = useMemo(
    () => getInputProps({ name, ...inputProps }),
    [getInputProps, inputProps, name],
  )

  return {
    isAddingFiles,
    inputProps,
    rootRef,
    mergedRefs,
    isDragActive,
    styles,
    rootProps,
    dropzoneInputProps,
  }
}
