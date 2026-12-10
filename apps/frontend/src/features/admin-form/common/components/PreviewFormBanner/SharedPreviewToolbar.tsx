import { Fragment, Ref, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BiCheck,
  BiChevronDown,
  BiChevronRight,
  BiEnvelope,
  BiFile,
  BiShow,
} from 'react-icons/bi'
import { Link as ReactLink } from 'react-router'
import { Box, Flex, Icon, Text, useMultiStyleConfig } from '@chakra-ui/react'

import { ADMINFORM_ROUTE } from '~constants/routes'
import { useIsMobile } from '~hooks/useIsMobile'
import Button from '~components/Button'
import { useDropdownSidePanel } from '~components/Dropdown/hooks/useDropdownSidePanel'
import Menu from '~components/Menu'

import { getPreviewStepLabel } from '~features/admin-form/preview/usePreviewStep'
import { usePublicFormContext } from '~features/public-form/PublicFormContext'

import { usePreviewWorkflow } from './usePreviewWorkflow'

interface SharedPreviewToolbarProps {
  toolbarRef: Ref<HTMLDivElement>
  mode: 'form' | 'email'
  onModeChange: (mode: 'form' | 'email', step?: number) => void
  emails: { value: string; label: string }[]
  selectedEmail?: string
  onEmailChange: (value: string) => void
  onEditEmail: () => void
}

export const SharedPreviewToolbar = ({
  toolbarRef,
  mode,
  onModeChange,
  emails,
  selectedEmail,
  onEmailChange,
  onEditEmail,
}: SharedPreviewToolbarProps) => {
  const { formId, previewWorkflowStepNumber, onPreviewWorkflowStepChange } =
    usePublicFormContext()
  const { t } = useTranslation()
  const inputStyles = useMultiStyleConfig('Input', {
    variant: 'outline',
    size: 'md',
  })
  const workflow = usePreviewWorkflow()
  const steps =
    previewWorkflowStepNumber === undefined
      ? []
      : (workflow ?? []).map((step, index) => ({
          value: String(index),
          label: getPreviewStepLabel(step, index),
        }))
  const [group, setGroup] = useState<'form' | 'email' | null>(null)
  const mobile = useIsMobile()
  const styles = useMultiStyleConfig('MultiSelect', {})
  const { refs, floatingStyles } = useDropdownSidePanel(
    group !== null && !mobile,
    'content',
  )
  const firstItem = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    if (group) firstItem.current?.focus({ preventScroll: true })
  }, [group])
  const selected =
    mode === 'form'
      ? steps[previewWorkflowStepNumber ?? 0]
      : emails.find((item) => item.value === selectedEmail)
  const modeLabel = t(`features.common.previewMenu.${mode}`)
  const label = selected ? modeLabel + ' · ' + selected.label : modeLabel
  return (
    <Flex
      ref={toolbarRef}
      as="nav"
      aria-label={t('features.common.previewMenu.controls')}
      position="sticky"
      top="0"
      zIndex="sticky"
      bg="primary.100"
      align="center"
      gap={{ base: '0.5rem', md: '1rem' }}
      py={{ base: '0.5rem', md: '1rem' }}
      px={{ base: '0.75rem', md: '2rem' }}
    >
      <Flex display={{ base: 'none', md: 'flex' }} align="center" gap="0.75rem">
        <Icon as={BiShow} boxSize="1.5rem" aria-hidden />
        <Text textStyle="subhead-3">
          {t('features.common.previewMenu.title')}
        </Text>
      </Flex>
      <Box minW={0} maxW="24rem" flex={{ base: 1, md: '0 1 20rem' }}>
        <Menu closeOnSelect={false} onClose={() => setGroup(null)}>
          {({ isOpen, onClose }) => (
            <>
              <Menu.Button
                isOpen={isOpen}
                isStretch
                variant="outline"
                colorScheme="secondary"
                sx={{
                  ...inputStyles.field,
                  textAlign: 'left',
                  '& > span:first-of-type': { minWidth: 0 },
                  justifyContent: 'space-between',
                  fontWeight: 'normal',
                  ...(isOpen
                    ? {
                        borderColor: 'primary.500',
                        boxShadow:
                          'inset 0 0 0 1px var(--chakra-colors-primary-500)',
                      }
                    : {}),
                }}
                maxW="100%"
                aria-label={t('features.common.previewMenu.choose', { label })}
              >
                <Text as="span" display="block" isTruncated>
                  {label}
                </Text>
              </Menu.Button>
              <Menu.List
                maxW="calc(100vw - 1.5rem)"
                minW="min(14rem, calc(100vw - 1.5rem))"
                sx={{
                  ...styles.list,
                  minW: 'min(14rem, calc(100vw - 1.5rem))',
                  maxH: mobile ? '60vh' : 'none',
                  overflowY: mobile ? 'auto' : 'visible',
                }}
              >
                {(['form', 'email'] as const).map((kind) => {
                  const options = kind === 'form' ? steps : emails
                  const open = group === kind
                  const name = t(`features.common.previewMenu.${kind}`)
                  return (
                    <Fragment key={kind}>
                      <Menu.Item
                        aria-expanded={options.length ? open : undefined}
                        sx={{
                          ...styles.item,
                          ...(open ? { bg: 'primary.100' } : {}),
                        }}
                        onClick={(event) => {
                          if (options.length) {
                            refs.setReference(event.currentTarget)
                            setGroup(open ? null : kind)
                          } else {
                            onModeChange(kind)
                            onClose()
                          }
                        }}
                      >
                        <Icon
                          as={kind === 'form' ? BiFile : BiEnvelope}
                          sx={styles.icon}
                          mr="0.5rem"
                          aria-hidden
                        />
                        <Text as="span" flex={1}>
                          {name}
                        </Text>
                        {!!options.length && (
                          <Icon
                            as={mobile ? BiChevronDown : BiChevronRight}
                            ml="0.5rem"
                            flexShrink={0}
                            aria-hidden
                          />
                        )}
                      </Menu.Item>
                      {open && (
                        <Box
                          ref={mobile ? undefined : refs.setFloating}
                          style={mobile ? undefined : floatingStyles}
                          role="group"
                          aria-label={name}
                          sx={
                            mobile
                              ? {}
                              : {
                                  ...styles.list,
                                  w: 'min(22rem, calc(100vw - 1.5rem))',
                                  maxH: '16rem',
                                  overflowY: 'auto',
                                }
                          }
                        >
                          {options.map((item, index) => {
                            const checked =
                              mode === kind && selected?.value === item.value
                            return (
                              <Menu.Item
                                key={item.value}
                                ref={index === 0 ? firstItem : undefined}
                                aria-label={item.label}
                                title={item.label}
                                aria-current={checked || undefined}
                                sx={{
                                  ...styles.item,
                                  ...(mobile ? { pl: '2.5rem' } : {}),
                                }}
                                onClick={() => {
                                  if (kind === 'email')
                                    onEmailChange(item.value)
                                  else if (
                                    mode === 'form' &&
                                    onPreviewWorkflowStepChange
                                  )
                                    onPreviewWorkflowStepChange(
                                      Number(item.value),
                                    )
                                  else onModeChange('form', Number(item.value))
                                  onClose()
                                }}
                              >
                                <Text
                                  as="span"
                                  flex={1}
                                  minW={0}
                                  whiteSpace="normal"
                                  overflowWrap="anywhere"
                                >
                                  {item.label}
                                </Text>
                                {checked && (
                                  <Icon
                                    as={BiCheck}
                                    color="primary.500"
                                    ml="0.5rem"
                                    flexShrink={0}
                                    aria-hidden
                                  />
                                )}
                              </Menu.Item>
                            )
                          })}
                        </Box>
                      )}
                    </Fragment>
                  )
                })}
              </Menu.List>
            </>
          )}
        </Menu>
      </Box>
      <Box ml="auto" flexShrink={0}>
        {mode === 'email' ? (
          <Button onClick={onEditEmail}>
            {t('features.common.previewMenu.editEmail')}
          </Button>
        ) : (
          <Button
            aria-label={t('features.common.editForm.ariaLabel')}
            as={ReactLink}
            to={`${ADMINFORM_ROUTE}/${formId}`}
          >
            {t('features.common.editForm.text')}
          </Button>
        )}
      </Box>
    </Flex>
  )
}
