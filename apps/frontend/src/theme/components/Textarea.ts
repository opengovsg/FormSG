import { StyleFunctionProps } from '@chakra-ui/theme-tools'

import { Input } from './Input'

export const Textarea = {
  variants: {
    // eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
    outline: (props: StyleFunctionProps) => {
      return {
        ...Input.variants.outline(props).field,
        transitionProperty: 'common',
        transitionDuration: 'normal',
        py: '0.5rem',
      }
    },
    highContrast: (props: StyleFunctionProps) => {
      return {
        ...Input.variants.highContrast(props).field,
        transitionProperty: 'common',
        transitionDuration: 'normal',
        py: '0.5rem',
      }
    },
    /**
     * Looks disabled, for a read-only value that is managed elsewhere. Unlike a
     * disabled field, it can be focused, read and copied, and stays in the
     * values that its form saves.
     */
    readOnly: (props: StyleFunctionProps) => {
      const { bg, color, cursor } =
        Input.variants.outline(props).field._disabled
      return {
        ...Textarea.variants.outline(props),
        bg,
        color,
        cursor,
        resize: 'none',
      }
    },
  },
  defaultProps: {
    variant: 'outline',
    size: 'md',
    focusBorderColor: Input.defaultProps.focusBorderColor,
    errorBorderColor: Input.defaultProps.errorBorderColor,
  },
}
