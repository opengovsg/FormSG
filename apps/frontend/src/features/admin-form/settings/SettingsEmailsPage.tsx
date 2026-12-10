import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BiShow } from 'react-icons/bi'
import { useSearchParams } from 'react-router'
import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Box,
  Divider,
  Grid,
  HStack,
  Skeleton,
  Stack,
  Text,
} from '@chakra-ui/react'

import {
  FormResponseMode,
  FormStatus,
  PaymentChannel,
} from 'formsg-shared/types'

import Button from '~components/Button'
import { SingleSelect } from '~components/Dropdown'
import FormLabel from '~components/FormControl/FormLabel'
import InlineMessage from '~components/InlineMessage'
import { Tag } from '~components/Tag'
import { UnsavedChangesModal } from '~templates/NavigationPrompt'

import { NavigationSaveGuard } from '~features/admin-form/common/NavigationSaveGuard'
import { useAdminForm } from '~features/admin-form/common/queries'
import { useWorkflowSurfaces } from '~features/admin-form/create/workflow/hooks/useWorkflowSurfaces'

import {
  buildEmailPreviewCatalog,
  EmailDrafts,
} from '../preview/emailPreviewCatalog'

import { CategoryHeader } from './components/CategoryHeader'
import { EmailNotificationsHeader } from './components/EmailNotificationsHeader'
import { FormEmailSection } from './components/FormEmailSection'
import {
  CompletionRecipientEditor,
  ConfirmationEditor,
} from './components/ScanEmailEditors'
import {
  OpenEmailPreviewButton,
  ScanEmailPreview,
} from './components/ScanEmailPreview'
import { useOpenEmailPreview } from './components/ScanEmailPreviewSnapshot'
import { useAdminFormSettings } from './queries'

const getRowId = (selection: string) =>
  !selection ||
  selection === 'completion-approved' ||
  selection === 'completion-not-approved'
    ? 'completion'
    : selection

export const SettingsEmailsPage = (): JSX.Element => {
  const { t } = useTranslation()
  const key = 'features.adminForm.settings.emailNotifications' as const
  const groupNames = t(`${key}.groups`, { returnObjects: true })
  const { cardRadius } = useWorkflowSurfaces()
  const settingsQuery = useAdminFormSettings()
  const formQuery = useAdminForm()
  const [params] = useSearchParams()
  const initialId = params.get('email') ?? undefined
  const [selectedId, setSelectedId] = useState(initialId)
  const [target, setTarget] = useState(
    initialId ? { id: getRowId(initialId) } : undefined,
  )
  const [expanded, setExpanded] = useState<Record<string, boolean>>(
    target ? { [target.id]: true } : {},
  )
  const [drafts, setDrafts] = useState<EmailDrafts>({})
  const [openFailed, setOpenFailed] = useState(false)
  const [pending, setPending] = useState<{ move: () => void }>()
  const settings = settingsQuery.data
  const form = formQuery.data
  const dirtyId = Object.keys(drafts).find((id) => drafts[id])
  // Every move to another email comes through here, so none skips the
  // unsaved-changes warning. Returns whether the move went ahead.
  const moveTo = (id: string, move: () => void) => {
    const asks = !!dirtyId && dirtyId !== getRowId(id)
    if (asks) setPending({ move })
    else move()
    return !asks
  }
  // Shows an email and takes the admin to its settings.
  const edit = (id: string) =>
    moveTo(id, () => {
      setSelectedId(id)
      setExpanded({ [getRowId(id)]: true })
      setTarget({ id: getRowId(id) })
    })
  const openPreview = useOpenEmailPreview(form?._id, edit)
  const isReady = !!form && !!settings
  useEffect(() => {
    if (!target || !isReady) return
    const anchor = document.getElementById('email-settings-' + target.id)
    // A card's button (Chakra replaces its id, so the id sits on its
    // heading), else the first box that can be edited, so its ring shows.
    const field = anchor?.querySelector<HTMLElement>(
      ':scope > button, input:not(:disabled)',
    )
    ;(field ?? anchor)?.focus()
  }, [target, isReady])
  const title = (
    <CategoryHeader>
      {t('features.adminForm.settings.emailNotifications.title')}
    </CategoryHeader>
  )
  if ((!settings && settingsQuery.isError) || (!form && formQuery.isError)) {
    return (
      <>
        {title}
        <InlineMessage variant="error" role="alert">
          {t(`${key}.loadError`)}
        </InlineMessage>
      </>
    )
  }
  if (!settings || !form)
    return (
      <>
        {title}
        <Skeleton height="12rem" />
      </>
    )

  const { rows, options } = buildEmailPreviewCatalog(form, settings, drafts)
  const preview =
    options.find((option) => option.value === selectedId) ?? options[0]
  const workflow =
    form.responseMode === FormResponseMode.Multirespondent
      ? (form.workflow ?? [])
      : []
  const launch = () =>
    openPreview({ options, selectedId: preview?.value ?? '' })
  // A confirmation email that will not be sent has a card but no preview.
  const unsent = rows.find(
    (row) =>
      row.kind === 'confirmation' &&
      row.id === selectedId &&
      !options.some((option) => option.value === row.id),
  )
  const shownId = unsent?.id ?? (preview && getRowId(preview.value))
  const show = (id: string) => {
    if (shownId === id) return
    const option =
      options.find((entry) => entry.value === id) ??
      options.find((entry) => getRowId(entry.value) === id)
    if (option || id !== 'completion') setSelectedId(option?.value ?? id)
  }
  const stripeConnected =
    settings.responseMode === FormResponseMode.Encrypt &&
    settings.payments_channel.channel !== PaymentChannel.Unconnected
  const isPublic = settings.status === FormStatus.Public
  return (
    <Box sx={{ containerType: 'inline-size' }}>
      <Grid
        templateColumns="minmax(0, 1fr)"
        columnGap="2.5rem"
        alignItems="start"
        sx={{
          '@container (min-width: 48rem)': {
            // Same split as the Create page's drawer and canvas.
            gridTemplateColumns: 'minmax(0, min(36%, 33.25rem)) minmax(0, 1fr)',
            gridTemplateRows: 'auto 1fr',
            '& > aside': {
              display: 'flex',
              gridColumn: 2,
              gridRow: '1 / -1',
              position: 'sticky',
            },
          },
        }}
      >
        {title}
        <Stack
          spacing="0.75rem"
          align="start"
          mb="1.5rem"
          sx={{ '@container (min-width: 48rem)': { display: 'none' } }}
        >
          <Button
            variant="outline"
            rightIcon={<BiShow />}
            onClick={() => setOpenFailed(!launch())}
          >
            {t(`${key}.previewButton`)}
          </Button>
          {openFailed && (
            <InlineMessage variant="error" role="alert">
              {t(`${key}.previewBlocked`)}
            </InlineMessage>
          )}
        </Stack>
        <Stack
          as="section"
          aria-label={t(`${key}.settingsLabel`)}
          spacing="2.5rem"
          divider={<Divider />}
          minW={0}
        >
          {Object.entries(groupNames).map(([kind, name]) => {
            const members = rows.filter((row) => row.kind === kind)
            if (!members.length) return null
            return (
              <Stack
                as="section"
                key={kind}
                aria-label={name}
                spacing="1.5rem"
                onClickCapture={(event) => {
                  if (kind !== 'completion') return
                  if (moveTo('completion', () => show('completion'))) return
                  // The click must not change a setting behind the warning.
                  event.preventDefault()
                  event.stopPropagation()
                }}
              >
                <Stack spacing="0.25rem">
                  <Text as="h3" textStyle="h4" color="secondary.700">
                    {name}
                  </Text>
                  {kind === 'completion' && (
                    <FormLabel.Description>
                      {t(
                        workflow.length
                          ? 'features.adminForm.settings.emailNotifications.section.mrf.selectRecipientWorkflow'
                          : 'features.adminForm.settings.emailNotifications.section.mrf.selectRecipientNoWorkflow',
                      )}
                    </FormLabel.Description>
                  )}
                  {kind === 'confirmation' && (
                    <FormLabel.Description>
                      {t(
                        workflow.length
                          ? `${key}.describeConfirmationStep`
                          : `${key}.describeConfirmationResponse`,
                      )}
                    </FormLabel.Description>
                  )}
                </Stack>
                <Stack spacing="1rem">
                  {members.map((row) => {
                    if (row.kind === 'confirmation') {
                      const enabled = (
                        drafts[row.id] ?? row.field.autoReplyOptions
                      )?.hasAutoReply
                      const shown = shownId === row.id
                      return (
                        <Accordion
                          key={row.id}
                          border="1px solid"
                          borderColor={shown ? 'primary.500' : 'secondary.200'}
                          boxShadow={
                            shown
                              ? '0 0 0 1px var(--chakra-colors-primary-500)'
                              : undefined
                          }
                          borderRadius={cardRadius}
                          bg="white"
                          overflow="hidden"
                          allowToggle
                          index={
                            (expanded[row.id] ?? members.length === 1) ? 0 : -1
                          }
                          onChange={(index) => {
                            if (index !== 0)
                              return setExpanded({ [row.id]: false })
                            moveTo(row.id, () => {
                              setExpanded({ [row.id]: true })
                              show(row.id)
                            })
                          }}
                        >
                          <AccordionItem border="0">
                            <Box
                              as="h4"
                              id={'email-settings-' + row.id}
                              flex="1"
                              minW={0}
                            >
                              <AccordionButton
                                aria-current={shown || undefined}
                                textAlign="left"
                                py="1rem"
                                px={{ base: '1rem', md: '2rem' }}
                                gap="0.75rem"
                              >
                                <AccordionIcon flexShrink={0} />
                                <Text
                                  textStyle="subhead-1"
                                  color="secondary.700"
                                  overflowWrap="anywhere"
                                >
                                  {row.title}
                                </Text>
                                <Tag
                                  ml="auto"
                                  flexShrink={0}
                                  colorScheme={
                                    enabled ? 'success' : 'secondary'
                                  }
                                >
                                  {enabled
                                    ? t('features.common.previewMenu.on')
                                    : t('features.common.previewMenu.off')}
                                </Tag>
                              </AccordionButton>
                            </Box>

                            <AccordionPanel
                              px={0}
                              pt="1rem"
                              pb={{ base: '1rem', md: '2rem' }}
                              onClick={() => show(row.id)}
                            >
                              <ConfirmationEditor
                                field={row.field}
                                draft={drafts[row.id]}
                                onDraftChange={(value) => {
                                  if (value) setSelectedId(row.id)
                                  setDrafts((current) => ({
                                    ...current,
                                    [row.id]: value,
                                  }))
                                }}
                              />
                            </AccordionPanel>
                          </AccordionItem>
                        </Accordion>
                      )
                    }
                    if (row.kind === 'payment')
                      return (
                        <FormLabel.Description
                          key={row.id}
                          id={'email-settings-' + row.id}
                          tabIndex={-1}
                          outline="none"
                        >
                          {t(`${key}.describePaymentReceipt`)}
                        </FormLabel.Description>
                      )
                    return (
                      <Stack
                        key={row.id}
                        id={'email-settings-' + row.id}
                        tabIndex={-1}
                        outline="none"
                        spacing="1rem"
                        minW={0}
                      >
                        <EmailNotificationsHeader
                          isFormPublic={isPublic}
                          isPaymentsEnabled={stripeConnected}
                          isFormResponseModeEmail={
                            settings.responseMode === FormResponseMode.Email
                          }
                        />
                        {settings.responseMode ===
                        FormResponseMode.Multirespondent ? (
                          <CompletionRecipientEditor
                            settings={settings}
                            isDisabled={isPublic}
                          />
                        ) : (
                          <FormEmailSection
                            settings={settings}
                            isDisabled={isPublic || stripeConnected}
                          />
                        )}
                      </Stack>
                    )
                  })}
                </Stack>
              </Stack>
            )
          })}
        </Stack>
        <Stack
          as="aside"
          display="none"
          aria-labelledby="email-preview-heading"
          bg="neutral.200"
          // A canvas that bleeds past the settings padding to the top, right
          // and bottom edges, like the form canvas on the Create page.
          my={{ base: '-2.5rem', lg: '-3.125rem' }}
          // Sticky offsets count from the margin edge, so match the margin.
          top={{ base: '-2.5rem', lg: '-3.125rem' }}
          mr={{ base: '-1.5rem', md: '-1.75rem', lg: '-2rem' }}
          h={{ base: 'calc(100cqh + 5rem)', lg: 'calc(100cqh + 6.25rem)' }}
          overflowY="auto"
          py={{ base: '2.5rem', lg: '3.125rem' }}
          px="max(1.5rem, calc((100% - 57rem) / 2))"
          minW={0}
          spacing="1rem"
        >
          {preview ? (
            <ScanEmailPreview
              key={unsent?.id ?? preview.value}
              selector={
                <SingleSelect
                  name="email-preview-selection"
                  fullWidth
                  comboboxProps={{ labelId: 'email-preview-heading' }}
                  isClearable={false}
                  isSearchable={false}
                  items={
                    unsent
                      ? [...options, { value: unsent.id, label: unsent.title }]
                      : options
                  }
                  value={unsent?.id ?? preview.value}
                  onChange={edit}
                />
              }
              {...preview.props}
              empty={!!unsent}
              onOpen={launch}
            />
          ) : (
            <>
              <HStack justify="space-between">
                <Text as="h3" id="email-preview-heading" textStyle="h4">
                  {t(`${key}.previewTitle`)}
                </Text>
                <OpenEmailPreviewButton
                  onClick={() => setOpenFailed(!launch())}
                />
              </HStack>
              {openFailed && (
                <InlineMessage variant="error" role="alert">
                  {t(`${key}.previewBlocked`)}
                </InlineMessage>
              )}
              <Text>{t(`${key}.previewEmpty`)}</Text>
            </>
          )}
        </Stack>
      </Grid>
      <NavigationSaveGuard fallbackDirty={!!dirtyId} />
      <UnsavedChangesModal
        isOpen={!!pending}
        onClose={() => setPending(undefined)}
        onCancel={() => setPending(undefined)}
        onConfirm={() => {
          if (!pending || !dirtyId) return
          setDrafts({})
          pending.move()
          setExpanded((current) => ({ ...current, [dirtyId]: false }))
          setPending(undefined)
        }}
        cancelButtonText={t('features.adminForm.modals.dirty.cancelButtonText')}
      />
    </Box>
  )
}
