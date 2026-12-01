import { useMemo } from 'react'
import {
  Flex,
  Icon,
  ListItem,
  Stack,
  Text,
  VisuallyHidden,
} from '@chakra-ui/react'

import { BadgeList } from '~components/Badge/BadgeList'
import { useSelectContext } from '~components/Dropdown/SelectContext'
import { ComboboxItem } from '~components/Dropdown/types'
import {
  isItemAction,
  isItemDisabled,
  itemIsObject,
  itemToDescriptionString,
  itemToIcon,
  itemToLabelString,
} from '~components/Dropdown/utils/itemUtils'
import { Tag } from '~components/Tag'

import { DropdownItemTextHighlighter } from '../DropdownItem/DropdownItemTextHighlighter'

import { ItemCheckboxIcon } from './ItemCheckboxIcon'

export interface MultiDropdownItemProps {
  item: ComboboxItem
  index: number
}

export const MultiDropdownItem = ({
  item,
  index,
}: MultiDropdownItemProps): JSX.Element => {
  const {
    getItemProps,
    isItemSelected,
    highlightedIndex,
    styles,
    isDisabled,
    inputValue,
  } = useSelectContext()

  const { isSelected, isHighlighted, icon, label, description, isAction } =
    useMemo(
      () => ({
        isSelected: isItemSelected(item),
        isHighlighted: highlightedIndex === index,
        icon: itemToIcon(item),
        label: itemToLabelString(item),
        description: itemToDescriptionString(item),
        isAction: isItemAction(item),
      }),
      [highlightedIndex, index, isItemSelected, item],
    )

  return (
    <ListItem
      sx={styles.item}
      {...getItemProps({
        item,
        index,
        disabled: isDisabled || isItemDisabled(item),
      })}
      aria-disabled={isDisabled || isItemDisabled(item) || undefined}
      title={label}
    >
      <Stack direction="row" spacing="1rem" overflowX="auto">
        {isAction ? null : <ItemCheckboxIcon isChecked={isSelected} />}
        <Flex flexDir="column" flex={1} minW={0}>
          <Stack direction="row" spacing="0.5rem" align="center">
            {icon ? <Icon as={icon} sx={styles.icon} /> : null}
            <Text
              textStyle="body-1"
              flex={1}
              minWidth={0}
              textOverflow="ellipsis"
              whiteSpace="nowrap"
              overflowX="hidden"
            >
              <DropdownItemTextHighlighter
                inputValue={inputValue}
                showHoverBg={isHighlighted}
                textToHighlight={
                  (itemIsObject(item) && item.displayLabel) || label
                }
              />
            </Text>
            {itemIsObject(item) && <BadgeList labels={item.badges} />}
            {typeof item === 'object' && item?.descriptionTag ? (
              <Tag colorScheme="secondary" flexShrink={0}>
                {item.descriptionTag}
              </Tag>
            ) : null}
          </Stack>
          {description && (
            <Text
              textStyle="body-2"
              color={isSelected ? 'secondary.500' : 'secondary.400'}
            >
              <DropdownItemTextHighlighter
                inputValue={inputValue}
                showHoverBg={isHighlighted}
                textToHighlight={description}
              />
            </Text>
          )}
          {isSelected && (
            <VisuallyHidden aria-live="assertive">, selected</VisuallyHidden>
          )}
        </Flex>
      </Stack>
    </ListItem>
  )
}
