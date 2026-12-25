import { ChangeEventHandler, ReactNode, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { BiMinus } from 'react-icons/bi'
import {
  Box,
  Checkbox as ChakraCheckbox,
  CheckboxProps as ChakraCheckboxProps,
  ComponentWithAs,
  forwardRef,
  Icon,
  IconProps,
  useMergeRefs,
  useMultiStyleConfig,
} from '@chakra-ui/react'

import { BxCheckAnimated } from '~/assets/icons'
import { CHECKBOX_THEME_KEY } from '~/theme/components/Checkbox'
import { FieldColorScheme } from '~/theme/foundations/colours'

import Input, { InputProps } from '../Input'

import { CheckboxOthersContext, useCheckboxOthers } from './useCheckboxOthers'

export interface CheckboxProps extends ChakraCheckboxProps {
  /**
   * Background and shadow colors of checkbox.
   */
  colorScheme?: FieldColorScheme
  /**
   * Better visibility of values in the disabled component when set to true.
   */
  isHighContrast?: boolean
}

type CheckboxWithOthers = ComponentWithAs<'input', CheckboxProps> & {
  OthersCheckbox: typeof OthersCheckbox
  OthersInput: typeof OthersInput
  OthersWrapper: typeof OthersWrapper
}

const CheckboxIcon = ({
  isIndeterminate,
  isChecked,
  ...props
}: IconProps & { isIndeterminate?: boolean; isChecked?: boolean }) =>
  isIndeterminate ? (
    <Icon as={BiMinus} {...props} aria-hidden="true" />
  ) : (
    <Icon as={BxCheckAnimated} {...props} isChecked={isChecked} />
  )

export const Checkbox = forwardRef<CheckboxProps, 'input'>(
  ({ children, colorScheme = 'primary', isHighContrast, ...props }, ref) => {
    const { t } = useTranslation()
    // Passing all props for cleanliness but the size prop is the most relevant
    const { icon: iconStyles } = useMultiStyleConfig(CHECKBOX_THEME_KEY, props)
    return (
      <ChakraCheckbox
        icon={
          <CheckboxIcon
            __css={iconStyles}
            aria-label={
              props.isChecked
                ? t(
                    'features.publicForm.components.fields.checkbox.iconChecked',
                  )
                : t(
                    'features.publicForm.components.fields.checkbox.iconUnchecked',
                  )
            }
            // This prop needs to be passed explicitly for animations
            isChecked={props.isChecked}
          />
        }
        colorScheme={colorScheme}
        ref={ref}
        {...props}
        {...(isHighContrast && { variant: 'highContrast' })}
      >
        {children}
      </ChakraCheckbox>
    )
  },
) as CheckboxWithOthers

/**
 * Components to support the "Others" option.
 */

export interface CheckboxOthersWrapperProps {
  colorScheme?: FieldColorScheme
  size?: string
  children: ReactNode
  disabled?: boolean
}

/**
 * Provides context values for the Others option.
 */
const OthersWrapper = ({
  children,
  ...props
}: CheckboxOthersWrapperProps): JSX.Element => {
  const checkboxRef = useRef<HTMLInputElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  // Passing all props for cleanliness but size and colorScheme are the most relevant
  const styles = useMultiStyleConfig(CHECKBOX_THEME_KEY, props)

  return (
    <CheckboxOthersContext.Provider value={{ checkboxRef, inputRef }}>
      <Box __css={styles.othersContainer} aria-disabled={props.disabled}>
        {children}
      </Box>
    </CheckboxOthersContext.Provider>
  )
}

/**
 * Wrapper for the checkbox part of the Others option.
 */
const OthersCheckbox = forwardRef<CheckboxProps, 'input'>((props, ref) => {
  const { t } = useTranslation()
  const { checkboxRef, inputRef } = useCheckboxOthers()
  // Passing all props for cleanliness but size and colorScheme are the most relevant
  const styles = useMultiStyleConfig(CHECKBOX_THEME_KEY, props)

  const mergedCheckboxRef = useMergeRefs(checkboxRef, ref)

  const handleCheckboxChange: ChangeEventHandler<HTMLInputElement> = (e) => {
    // Upon checking checkbox, focus text input
    if (e.target.checked) {
      inputRef.current?.focus()
    }
    props.onChange?.(e)
  }

  return (
    <Checkbox
      ref={mergedCheckboxRef}
      __css={styles.othersCheckbox}
      aria-label={t('features.publicForm.components.fields.option.others')}
      {...props}
      onChange={handleCheckboxChange}
    >
      {t('features.publicForm.components.fields.option.others')}
    </Checkbox>
  )
})

/**
 * Wrapper for the input part of the Others option.
 */
const OthersInput = forwardRef<InputProps, 'input'>((props, ref) => {
  const { checkboxRef, inputRef } = useCheckboxOthers()
  // Passing all props for cleanliness but size and colorScheme are the most relevant
  const styles = useMultiStyleConfig(CHECKBOX_THEME_KEY, props)

  const mergedInputRef = useMergeRefs(inputRef, ref)

  const handleInputChange: ChangeEventHandler<HTMLInputElement> = (e) => {
    // If there is text in the input, ensure the checkbox is checked.
    if (e.target.value && !checkboxRef.current?.checked) {
      checkboxRef.current?.click()
    }
    props.onChange?.(e)
  }

  return (
    <Input
      sx={styles.othersInput}
      ref={mergedInputRef}
      {...props}
      onChange={handleInputChange}
    />
  )
})

Checkbox.OthersWrapper = OthersWrapper
Checkbox.OthersCheckbox = OthersCheckbox
Checkbox.OthersInput = OthersInput
