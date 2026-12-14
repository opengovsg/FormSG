import { BiMinus } from 'react-icons/bi'
import { Box, Icon, useMultiStyleConfig } from '@chakra-ui/react'

import { BxCheckAnimated } from '~assets/icons'
import { CHECKBOX_THEME_KEY } from '~theme/components/Checkbox'

export const ITEM_CHECKBOX_TEST_ID = 'dropdown-item-checkbox'

interface ItemCheckboxIconProps {
  isChecked?: boolean
  /** Shows a dash, as the Checkbox component does, for a partly ticked group. */
  isIndeterminate?: boolean
}

export const ItemCheckboxIcon = ({
  isChecked,
  isIndeterminate,
}: ItemCheckboxIconProps): JSX.Element => {
  const styles = useMultiStyleConfig(CHECKBOX_THEME_KEY, {})

  return (
    <Box
      data-testid={ITEM_CHECKBOX_TEST_ID}
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      verticalAlign="top"
      userSelect="none"
      flexShrink={0}
      bg="white"
      __css={styles.control}
      data-checked={isChecked || undefined}
      data-indeterminate={isIndeterminate || undefined}
    >
      {isIndeterminate ? (
        <Icon as={BiMinus} __css={styles.icon} aria-hidden />
      ) : (
        <Icon as={BxCheckAnimated} __css={styles.icon} isChecked={isChecked} />
      )}
    </Box>
  )
}
