import { Fragment, Ref, useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Box,
  List,
  ListItem,
  Stack,
  Text,
  useFormControlContext,
} from '@chakra-ui/react'
import { FloatingPortal } from '@floating-ui/react'
import { noop, xor } from 'lodash'

import { VALID_EXTENSIONS } from 'formsg-shared/utils/file-validation'

import { DropdownItemTextHighlighter } from '~components/Dropdown/components/DropdownItem/DropdownItemTextHighlighter'
import { ItemCheckboxIcon } from '~components/Dropdown/components/MultiDropdownItem/ItemCheckboxIcon'
import { MultiSelectCombobox } from '~components/Dropdown/components/MultiSelectCombobox'
import {
  SelectPopoverProvider,
  useSelectPopover,
} from '~components/Dropdown/components/SelectPopover'
import { useDropdownMenuZIndex } from '~components/Dropdown/DropdownMenuLayer'
import { MultiSelectProvider } from '~components/Dropdown/MultiSelect/MultiSelectProvider'
import { useSelectContext } from '~components/Dropdown/SelectContext'
import { ComboboxItem } from '~components/Dropdown/types'
import {
  itemToLabelString,
  itemToValue,
} from '~components/Dropdown/utils/itemUtils'

import {
  CATEGORY_EXTENSIONS,
  FILE_TYPE_CATEGORIES,
  toggleExtensions,
} from './constants'

const I18N_PREFIX =
  'features.adminForm.sidebar.fields.attachment.restrictFileTypes'

const MENU_MAX_HEIGHT = {
  // Less the menu's padding, so a short screen doesn't cut off the All row.
  base: 'min(30rem, 60vh, calc(var(--select-available-height, 100vh) - 1rem))',
  lg: 'min(29rem, 45vh)',
}

// A leading '-' marks a row that unticks All or a category.
const ALL = 'all'
const UNTICK = '-'

const nameOf = (option: string) => option.replace(/^-/, '')

const isCategory = (
  name: string,
): name is (typeof FILE_TYPE_CATEGORIES)[number] =>
  (FILE_TYPE_CATEGORIES as string[]).includes(name)

const getExtensions = (option: string): string[] => {
  const name = nameOf(option)
  if (name === ALL) return VALID_EXTENSIONS
  return isCategory(name) ? CATEGORY_EXTENSIONS[name] : [name]
}

const isTicked = (selected: string[], option: string) =>
  getExtensions(option).every((ext) => selected.includes(ext))

const headingOf = (option: string) => {
  const name = nameOf(option)
  if (!name || name === ALL) return null
  return isCategory(name) ? 'categoriesHeading' : 'extensionsHeading'
}

const FileTypesMenu = ({ value }: { value: string[] }): JSX.Element => {
  const { t } = useTranslation()
  const {
    getMenuProps,
    getItemProps,
    isOpen,
    items,
    highlightedIndex,
    inputValue,
    nothingFoundLabel,
    styles,
    isDisabled,
  } = useSelectContext()
  const { floatingRef, floatingStyles } = useSelectPopover()
  const menuZIndex = useDropdownMenuZIndex()

  return (
    <FloatingPortal>
      {/* Padding, not the list's margin, so an upward menu doesn't cover the field. */}
      <Box
        ref={floatingRef}
        style={floatingStyles}
        py="0.5rem"
        pointerEvents="none"
        zIndex={menuZIndex ?? 'dropdown'}
      >
        <List
          {...getMenuProps({ hidden: !isOpen }, { suppressRefError: true })}
          sx={{
            ...styles.list,
            mt: 0,
            maxH: MENU_MAX_HEIGHT,
            pointerEvents: 'auto',
            // From lg up, categories sit in two columns. Every other row spans both.
            display: isOpen ? 'grid' : undefined,
            gridTemplateColumns: {
              base: 'minmax(0, 1fr)',
              lg: 'repeat(2, minmax(0, 1fr))',
            },
          }}
        >
          {isOpen
            ? items.map((item, index) => {
                const option = itemToValue(item)
                const extensions = getExtensions(option)
                const count = extensions.filter((ext) =>
                  value.includes(ext),
                ).length
                const isChecked = count === extensions.length
                const isIndeterminate = count > 0 && !isChecked
                const heading = headingOf(option)
                const startsGroup =
                  heading &&
                  heading !== headingOf(itemToValue(items[index - 1]))
                return (
                  <Fragment key={nameOf(option)}>
                    {startsGroup ? (
                      <ListItem
                        aria-hidden
                        gridColumn="1 / -1"
                        px="1rem"
                        pt="0.75rem"
                        pb="0.25rem"
                        textStyle="subhead-2"
                        color="secondary.500"
                        borderTop="1px solid"
                        borderColor="secondary.100"
                        _first={{ borderTop: 'none' }}
                      >
                        {t(`${I18N_PREFIX}.${heading}`)}
                      </ListItem>
                    ) : null}
                    <ListItem
                      sx={styles.item}
                      gridColumn={
                        isCategory(nameOf(option)) ? undefined : '1 / -1'
                      }
                      aria-checked={isIndeterminate ? 'mixed' : isChecked}
                      {...getItemProps({ item, index, disabled: isDisabled })}
                    >
                      <Stack direction="row" spacing="1rem" align="center">
                        <ItemCheckboxIcon
                          isChecked={isChecked}
                          isIndeterminate={isIndeterminate}
                        />
                        <Text textStyle="body-1">
                          <DropdownItemTextHighlighter
                            inputValue={inputValue}
                            showHoverBg={highlightedIndex === index}
                            textToHighlight={itemToLabelString(item)}
                          />
                        </Text>
                      </Stack>
                    </ListItem>
                  </Fragment>
                )
              })
            : null}
          {isOpen && items.length === 0 ? (
            <ListItem role="option" sx={styles.emptyItem} gridColumn="1 / -1">
              {nothingFoundLabel}
            </ListItem>
          ) : null}
        </List>
      </Box>
    </FloatingPortal>
  )
}

interface AllowedFileTypesSelectProps {
  value: string[]
  onChange: (value: string[]) => void
  isDisabled?: boolean
  inputRef?: Ref<HTMLInputElement>
}

export const AllowedFileTypesSelect = ({
  value,
  onChange,
  isDisabled,
  inputRef,
}: AllowedFileTypesSelectProps): JSX.Element => {
  const { t } = useTranslation()
  const field = useFormControlContext()

  const items = useMemo(() => {
    // Downshift can repeat a change, so rows say tick or untick instead of toggling.
    const groupRow = (name: string, label: string) => ({
      value: isTicked(value, name) ? `${UNTICK}${name}` : name,
      label,
    })
    return [
      groupRow(ALL, t(`${I18N_PREFIX}.all`)),
      ...FILE_TYPE_CATEGORIES.map((category) =>
        groupRow(category, t(`${I18N_PREFIX}.categories.${category}`)),
      ),
      ...VALID_EXTENSIONS.map((ext) => ({ value: ext, label: ext })),
    ]
  }, [t, value])

  const handleChange = useCallback(
    (next: string[]) =>
      onChange(
        xor(value, next).reduce(
          (selected, option) =>
            toggleExtensions(
              selected,
              getExtensions(option),
              next.includes(option) && !option.startsWith(UNTICK),
            ),
          value,
        ),
      ),
    [onChange, value],
  )

  // Categories match on their names only, so an extension + Enter ticks just that extension.
  const filter = useCallback((options: ComboboxItem[], text: string) => {
    const query = text.trim().toLowerCase()
    if (!query) return options
    return options.filter(
      (option) =>
        nameOf(itemToValue(option)) !== ALL &&
        itemToLabelString(option).toLowerCase().includes(query),
    )
  }, [])

  return (
    <MultiSelectProvider
      name={field?.id ?? 'allowedFileTypes'}
      items={items}
      values={value}
      onChange={handleChange}
      onBlur={noop}
      filter={filter}
      placeholder={t(`${I18N_PREFIX}.selectPlaceholder`)}
      nothingFoundLabel={t(`${I18N_PREFIX}.noResults`)}
      isDisabled={isDisabled}
      downshiftComboboxProps={{
        // The provider's default expects a virtual list.
        scrollIntoView: (node) => node?.scrollIntoView?.({ block: 'nearest' }),
      }}
    >
      <SelectPopoverProvider>
        <MultiSelectCombobox ref={inputRef} />
        <FileTypesMenu value={value} />
      </SelectPopoverProvider>
    </MultiSelectProvider>
  )
}
