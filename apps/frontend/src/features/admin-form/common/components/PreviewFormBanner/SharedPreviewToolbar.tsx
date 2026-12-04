import { Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { BiShow } from 'react-icons/bi'
import { Link as ReactLink } from 'react-router'
import { Box, Flex, Grid, Icon, Text, VisuallyHidden } from '@chakra-ui/react'

import { ADMINFORM_ROUTE } from '~constants/routes'
import Button from '~components/Button'
import { SingleSelect } from '~components/Dropdown'

import { usePublicFormContext } from '~features/public-form/PublicFormContext'

import { PreviewStepSelect } from './PreviewFormBanner'

const previewModes = [
  { value: 'form', label: 'Form' },
  { value: 'email', label: 'Email' },
]

interface SharedPreviewToolbarProps {
  toolbarRef: Ref<HTMLDivElement>
  mode: 'form' | 'email'
  onModeChange: (mode: 'form' | 'email') => void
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
  const { formId } = usePublicFormContext()
  const { t } = useTranslation()
  return (
    <Grid
      ref={toolbarRef}
      as="nav"
      aria-label="Preview controls"
      position="sticky"
      top="0"
      zIndex="sticky"
      bg="primary.100"
      alignItems="center"
      gap={{ base: '0.75rem', md: '1rem' }}
      py="1rem"
      px={{ base: '1.5rem', md: '2rem' }}
      templateAreas={{
        base: '"title action" "selectors selectors"',
        md: '"title selectors action"',
      }}
      templateColumns={{ base: '1fr auto', md: 'auto minmax(0,1fr) auto' }}
    >
      <Flex gridArea="title" align="center" gap="0.75rem">
        <Icon as={BiShow} boxSize="1.5rem" aria-hidden />
        <Text textStyle="subhead-3">Preview</Text>
      </Flex>
      <Flex
        gridArea="selectors"
        align="center"
        gap="0.75rem"
        flexWrap="wrap"
        minW={0}
      >
        <Box flexShrink={0} w="7rem">
          <VisuallyHidden id="preview-mode-label">Preview mode</VisuallyHidden>
          <SingleSelect
            name="preview-mode"
            comboboxProps={{ labelId: 'preview-mode-label' }}
            items={previewModes}
            value={mode}
            fullWidth
            isClearable={false}
            isSearchable={false}
            onChange={(value) =>
              onModeChange(value === 'email' ? 'email' : 'form')
            }
          />
        </Box>
        {mode === 'form' ? (
          <PreviewStepSelect />
        ) : emails.length > 1 ? (
          <Box flex="1" minW="min(100%, 9rem)" maxW="20rem">
            <VisuallyHidden id="preview-email-label">
              Email to preview
            </VisuallyHidden>
            <SingleSelect
              name="preview-email"
              comboboxProps={{ labelId: 'preview-email-label' }}
              items={emails}
              value={selectedEmail ?? ''}
              isClearable={false}
              onChange={onEmailChange}
              fullWidth
            />
          </Box>
        ) : emails.length === 1 ? (
          <Text textStyle="body-2" overflowWrap="anywhere">
            {emails[0].label}
          </Text>
        ) : null}
      </Flex>
      <Box gridArea="action" justifySelf="end">
        {mode === 'email' ? (
          <Button onClick={onEditEmail}>Edit email settings</Button>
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
    </Grid>
  )
}
