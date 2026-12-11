import { Fragment, useLayoutEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Box,
  Icon,
  InputGroup,
  InputRightElement,
  List,
  ListItem,
  Stack,
  TagLabel,
  Text,
  useFormControlContext,
  useMultiStyleConfig,
  Wrap,
  WrapItem,
} from '@chakra-ui/react'
import {
  autoUpdate,
  flip,
  FloatingPortal,
  offset,
  size,
  useFloating,
} from '@floating-ui/react'
import { useCombobox } from 'downshift'

import { VALID_EXTENSIONS } from 'formsg-shared/utils/file-validation'

import { BxsChevronDown } from '~assets/icons/BxsChevronDown'
import { BxsChevronUp } from '~assets/icons/BxsChevronUp'
import { DropdownItemTextHighlighter } from '~components/Dropdown/components/DropdownItem/DropdownItemTextHighlighter'
import { ItemCheckboxIcon } from '~components/Dropdown/components/MultiDropdownItem/ItemCheckboxIcon'
import Input from '~components/Input'
import { Tag, TagCloseButton } from '~components/Tag'

import {
  CATEGORY_EXTENSIONS,
  FILE_TYPE_CATEGORIES,
  toggleExtensions,
} from './fileTypeCategories'

const I18N_PREFIX =
  'features.adminForm.sidebar.fields.attachment.restrictFileTypes'

type Option =
  | { kind: 'all' }
  | { kind: 'category'; category: (typeof FILE_TYPE_CATEGORIES)[number] }
  | { kind: 'extension'; extension: string }

const getExtensions = (option: Option): string[] => {
  switch (option.kind) {
    case 'all':
      return VALID_EXTENSIONS
    case 'category':
      return CATEGORY_EXTENSIONS[option.category]
    case 'extension':
      return [option.extension]
  }
}

interface AllowedFileTypesSelectProps {
  value: string[]
  onChange: (value: string[]) => void
  isDisabled?: boolean
}

/** A multi-select combobox, built like SingleSelect: type in it to filter. */
export const AllowedFileTypesSelect = ({
  value,
  onChange,
  isDisabled,
}: AllowedFileTypesSelectProps): JSX.Element => {
  const { t } = useTranslation()
  const field = useFormControlContext()
  const styles = useMultiStyleConfig('SingleSelect', {})
  // A copy of downshift's typed text: the options are built before downshift
  // runs, and controlling the text instead drops fast keystrokes.
  const [filterText, setFilterText] = useState('')

  const getLabel = (option: Option) =>
    option.kind === 'all'
      ? t(`${I18N_PREFIX}.all`)
      : option.kind === 'category'
        ? t(`${I18N_PREFIX}.categories.${option.category}`)
        : option.extension

  const getState = (option: Option) => {
    const extensions = getExtensions(option)
    const count = extensions.filter((ext) => value.includes(ext)).length
    return {
      extensions,
      isChecked: count === extensions.length,
      isIndeterminate: count > 0 && count < extensions.length,
    }
  }

  const query = filterText.trim().toLowerCase()
  const options: Option[] = [
    ...(query ? [] : [{ kind: 'all' } as const]),
    // Categories match on their names only, so typing an extension and
    // pressing Enter ticks just that extension.
    ...FILE_TYPE_CATEGORIES.filter((category) =>
      t(`${I18N_PREFIX}.categories.${category}`).toLowerCase().includes(query),
    ).map((category) => ({ kind: 'category', category }) as const),
    ...VALID_EXTENSIONS.filter((ext) => ext.includes(query)).map(
      (extension) => ({ kind: 'extension', extension }) as const,
    ),
  ]

  const {
    isOpen,
    highlightedIndex,
    inputValue,
    setInputValue,
    getInputProps,
    getMenuProps,
    getItemProps,
    getToggleButtonProps,
    toggleMenu,
  } = useCombobox<Option>({
    items: options,
    itemToString: (option) => (option ? getLabel(option) : ''),
    inputId: field?.id,
    labelId: field?.labelId,
    selectedItem: null,
    defaultHighlightedIndex: 0,
    onInputValueChange: ({ inputValue }) => setFilterText(inputValue ?? ''),
    stateReducer: (state, { changes, type }) => {
      switch (type) {
        case useCombobox.stateChangeTypes.InputKeyDownEnter:
        case useCombobox.stateChangeTypes.ItemClick:
          // Keep the menu open, and what was typed, while ticking options.
          return {
            ...changes,
            isOpen: true,
            inputValue: state.inputValue,
            highlightedIndex: state.highlightedIndex,
          }
        case useCombobox.stateChangeTypes.ControlledPropUpdatedSelectedItem:
          // selectedItem stays null, so without this downshift wipes the
          // next thing typed after a tick.
          return { ...changes, inputValue: state.inputValue }
        case useCombobox.stateChangeTypes.InputFocus:
          return { ...changes, isOpen: false }
        case useCombobox.stateChangeTypes.InputBlur:
          return { ...changes, inputValue: '' }
        default:
          return changes
      }
    },
    onStateChange: ({ type, selectedItem }) => {
      if (
        selectedItem &&
        (type === useCombobox.stateChangeTypes.InputKeyDownEnter ||
          type === useCombobox.stateChangeTypes.ItemClick)
      ) {
        const { extensions, isChecked } = getState(selectedItem)
        onChange(toggleExtensions(value, extensions, !isChecked))
      }
    },
  })

  const { refs, floatingStyles, update } = useFloating({
    placement: 'bottom-start',
    open: isOpen,
    middleware: [
      offset(1),
      flip(),
      size({
        apply: ({ rects, elements }) => {
          elements.floating.style.width = `${rects.reference.width}px`
        },
      }),
    ],
  })
  // Track the field's position only while open.
  useLayoutEffect(() => {
    const { reference, floating } = refs
    if (isOpen && reference.current && floating.current) {
      return autoUpdate(reference.current, floating.current, update)
    }
  }, [isOpen, refs, update])

  const isEmpty = value.length === 0
  const summary =
    value.length === VALID_EXTENSIONS.length
      ? t(`${I18N_PREFIX}.allSelected`)
      : t(`${I18N_PREFIX}.someSelected`, { count: value.length })

  return (
    <>
      <InputGroup
        ref={refs.setReference}
        display="grid"
        gridTemplateColumns="1fr"
      >
        {/* Shown over the empty input. */}
        {isEmpty ? null : (
          <Text
            visibility={inputValue ? 'hidden' : 'visible'}
            gridArea="1 / 1 / 2 / 3"
            alignSelf="center"
            pl="calc(1rem + 1px)"
            pr="calc(2.75rem + 1px)"
            zIndex={2}
            pointerEvents="none"
            textStyle="body-1"
            noOfLines={1}
            color={isDisabled ? 'neutral.800' : undefined}
            aria-hidden
          >
            {summary}
          </Text>
        )}
        <Input
          sx={styles.field}
          hasInputRightElement
          isDisabled={isDisabled}
          placeholder={
            isEmpty ? t(`${I18N_PREFIX}.selectPlaceholder`) : undefined
          }
          {...getInputProps({
            onClick: () => !isDisabled && toggleMenu(),
            // Downshift clears on blur only while open, so also clear here,
            // e.g. after Escape then Tab.
            onBlur: () => !isOpen && setInputValue(''),
            disabled: isDisabled,
          })}
        />
        <InputRightElement
          as="button"
          type="button"
          display="flex"
          _disabled={{ cursor: 'not-allowed' }}
          aria-label={`${isOpen ? 'Close' : 'Open'} dropdown options`}
          {...getToggleButtonProps({ disabled: isDisabled, tabIndex: 0 })}
        >
          <Icon sx={styles.icon} as={isOpen ? BxsChevronUp : BxsChevronDown} />
        </InputRightElement>
      </InputGroup>
      <FloatingPortal>
        {/* floating-ui's ref sits on this wrapper, not the list: downshift gives
        the list a new ref every render, and re-attaching floating-ui's ref
        sets state, which loops when a hover and click land together. */}
        <Box ref={refs.setFloating} style={floatingStyles} zIndex="dropdown">
          <List
            sx={styles.list}
            {...getMenuProps(
              { hidden: !isOpen },
              // The portal mounts the list just after the first render.
              { suppressRefError: true },
            )}
          >
            {isOpen
              ? options.map((option, index) => {
                  const label = getLabel(option)
                  const { isChecked, isIndeterminate } = getState(option)
                  const startsGroup =
                    option.kind !== 'all' &&
                    option.kind !== options[index - 1]?.kind
                  return (
                    <Fragment key={label}>
                      {startsGroup ? (
                        <ListItem
                          aria-hidden
                          px="1rem"
                          pt="0.75rem"
                          pb="0.25rem"
                          textStyle="subhead-2"
                          color="secondary.500"
                          borderTop="1px solid"
                          borderColor="secondary.100"
                          _first={{ borderTop: 'none' }}
                        >
                          {option.kind === 'category'
                            ? t(`${I18N_PREFIX}.categoriesHeading`)
                            : t(`${I18N_PREFIX}.extensionsHeading`)}
                        </ListItem>
                      ) : null}
                      <ListItem
                        sx={styles.item}
                        aria-checked={isIndeterminate ? 'mixed' : isChecked}
                        {...getItemProps({ item: option, index })}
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
                              textToHighlight={label}
                            />
                          </Text>
                        </Stack>
                      </ListItem>
                    </Fragment>
                  )
                })
              : null}
            {isOpen && options.length === 0 ? (
              <ListItem role="option" sx={styles.emptyItem}>
                {t(`${I18N_PREFIX}.noResults`)}
              </ListItem>
            ) : null}
          </List>
        </Box>
      </FloatingPortal>
      {isEmpty ? null : (
        <Wrap
          mt="0.5rem"
          spacing="0.25rem"
          p="0.375rem"
          maxH="10rem"
          overflowY="auto"
          border="1px solid"
          borderColor="neutral.400"
          borderRadius="4px"
          bg="white"
        >
          {value.map((ext) => (
            <WrapItem key={ext}>
              <Tag colorScheme="secondary">
                <TagLabel>{ext}</TagLabel>
                <TagCloseButton
                  isDisabled={isDisabled}
                  aria-label={`Remove ${ext}`}
                  onClick={() => onChange(value.filter((v) => v !== ext))}
                />
              </Tag>
            </WrapItem>
          ))}
        </Wrap>
      )}
    </>
  )
}
