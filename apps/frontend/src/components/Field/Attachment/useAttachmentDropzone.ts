import { ForwardedRef, useMemo } from 'react'
import { DropzoneOptions, useDropzone } from 'react-dropzone'
import {
  useFormControl,
  UseFormControlProps,
  useMergeRefs,
  useMultiStyleConfig,
} from '@chakra-ui/react'
import omit from 'lodash/omit'

import { ATTACHMENT_THEME_KEY } from '~theme/components/Field/Attachment'
import { ThemeColorScheme } from '~theme/foundations/colours'

interface UseAttachmentDropzoneProps extends Pick<
  DropzoneOptions,
  'multiple' | 'accept' | 'validator' | 'onDrop'
> {
  formControlProps: UseFormControlProps<HTMLElement>
  ref: ForwardedRef<HTMLElement>
  name: string
  allowedFileTypes?: string[]
  colorScheme?: ThemeColorScheme
  isDisabled?: boolean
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
  isDisabled,
}: UseAttachmentDropzoneProps) => {
  // Merge given props with any form control props, if they exist.
  const inputProps = useFormControl(formControlProps)

  const { getRootProps, getInputProps, isDragActive, rootRef } = useDropzone({
    multiple,
    accept: allowedFileTypes ?? accept,
    disabled: inputProps.disabled || isDisabled,
    validator,
    noClick: inputProps.readOnly,
    noDrag: inputProps.readOnly,
    onDrop,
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
    styles,
    rootProps,
    dropzoneInputProps,
  }
}
