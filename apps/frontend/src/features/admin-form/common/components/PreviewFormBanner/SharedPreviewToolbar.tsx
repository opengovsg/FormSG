import { Ref, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BiChevronLeft,
  BiChevronRight,
  BiEnvelope,
  BiFile,
  BiShow,
} from 'react-icons/bi'
import { Link as ReactLink } from 'react-router'
import { Box, Flex, Icon, Text, useMultiStyleConfig } from '@chakra-ui/react'

import { ADMINFORM_ROUTE } from '~constants/routes'
import Button from '~components/Button'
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
  const { formId, previewWorkflowStepNumber } = usePublicFormContext()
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
  const formItem = useRef<HTMLButtonElement>(null)
  const emailItem = useRef<HTMLButtonElement>(null)
  const firstItem = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    if (group) firstItem.current?.focus()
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
        <Menu closeOnSelect={false} onOpen={() => setGroup(null)}>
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
                maxH="60vh"
                overflowY="auto"
              >
                {group === null ? (
                  (['form', 'email'] as const).map((kind) => {
                    const options = kind === 'form' ? steps : emails
                    return (
                      <Menu.Item
                        ref={kind === 'form' ? formItem : emailItem}
                        key={kind}
                        onClick={() => {
                          if (options.length > 1) {
                            setGroup(kind)
                            return
                          }
                          onModeChange(kind)
                          onClose()
                        }}
                      >
                        <Icon
                          as={kind === 'form' ? BiFile : BiEnvelope}
                          boxSize="1.25rem"
                          mr="0.5rem"
                          color="secondary.500"
                          aria-hidden
                        />
                        {t(`features.common.previewMenu.${kind}`)}
                        {options.length > 1 && (
                          <Icon as={BiChevronRight} ml="auto" aria-hidden />
                        )}
                      </Menu.Item>
                    )
                  })
                ) : (
                  <>
                    <Menu.Item
                      ref={firstItem}
                      onClick={() => {
                        setGroup(null)
                        requestAnimationFrame(() =>
                          (group === 'form'
                            ? formItem
                            : emailItem
                          ).current?.focus(),
                        )
                      }}
                    >
                      <Icon as={BiChevronLeft} aria-hidden />
                      {t('features.common.previewMenu.back')}
                    </Menu.Item>
                    <Menu.Divider />
                    {(group === 'form' ? steps : emails).map((item) => (
                      <Menu.Item
                        key={item.value}
                        onClick={() => {
                          if (group === 'form')
                            onModeChange('form', Number(item.value))
                          else onEmailChange(item.value)
                          onClose()
                        }}
                      >
                        {item.label}
                      </Menu.Item>
                    ))}
                  </>
                )}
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
