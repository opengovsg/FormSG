import { ForwardedRef, useCallback, useContext, useMemo, useState } from 'react'
import { DropzoneOptions, FileRejection, useDropzone } from 'react-dropzone'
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

/** Resolves true once the dropped files are stored, false if they were not. */
export type AttachmentDropHandler = (
  acceptedFiles: File[],
  rejectedFiles: FileRejection[],
) => Promise<boolean>

interface UseAttachmentDropzoneProps extends Pick<
  DropzoneOptions,
  'multiple' | 'accept' | 'validator'
> {
  formControlProps: UseFormControlProps<HTMLElement>
  ref: ForwardedRef<HTMLElement>
  name: string
  allowedFileTypes?: string[]
  colorScheme?: ThemeColorScheme
  onDrop: AttachmentDropHandler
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
}: UseAttachmentDropzoneProps) => {
  // Merge given props with any form control props, if they exist.
  const inputProps = useFormControl(formControlProps)

  const [isProcessing, setIsProcessing] = useState(false)
  const attachmentWork = useContext(PublicFormContext)?.attachmentWork

  const handleDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
      setIsProcessing(true)
      const work = onDrop(acceptedFiles, rejectedFiles).finally(() =>
        setIsProcessing(false),
      )
      attachmentWork?.track(work)
    },
    [attachmentWork, onDrop],
  )

  const { getRootProps, getInputProps, isDragActive, rootRef } = useDropzone({
    multiple,
    accept: allowedFileTypes ?? accept,
    disabled: inputProps.disabled || isProcessing,
    validator,
    noClick: inputProps.readOnly,
    noDrag: inputProps.readOnly,
    onDrop: handleDrop,
  })

  const mergedRefs = useMergeRefs(rootRef, ref)

  const styles = useMultiStyleConfig(ATTACHMENT_THEME_KEY, {
    isDragActive,
    colorScheme,
  })

  const rootProps = useMemo(
    () =>
      getRootProps({
        // Root div does not need id prop, prevents duplicate ids.
        ...omit(inputProps, ['id', 'aria-describedby']),
        // Prevent the field from being used when in readOnly state.
        onKeyDown: (e) => {
          if (inputProps.readOnly) e.stopPropagation()
        },
      }),
    [getRootProps, inputProps],
  )

  const dropzoneInputProps = useMemo(
    () => getInputProps({ name, ...inputProps }),
    [getInputProps, inputProps, name],
  )

  return {
    inputProps,
    rootRef,
    mergedRefs,
    isDragActive,
    isProcessing,
    styles,
    rootProps,
    dropzoneInputProps,
  }
}
