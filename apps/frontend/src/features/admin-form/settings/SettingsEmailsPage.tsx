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

import { useToast } from '~hooks/useToast'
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
import { EmailJsonToggle } from './components/EmailJsonToggle'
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
import { useIntegrationsFlags } from './hooks/useIntegrationsFlags'
import { useAdminFormSettings } from './queries'

export const SettingsEmailsPage = (): JSX.Element => {
  const { t } = useTranslation()
  const key = 'features.adminForm.settings.emailNotifications' as const
  const blockedToast = useToast({ status: 'danger', isClosable: true })
  const groupNames = t(`${key}.groups`, { returnObjects: true })
  const { cardRadius } = useWorkflowSurfaces()
  const { isEmailJsonToggleOn } = useIntegrationsFlags()
  const settingsQuery = useAdminFormSettings()
  const formQuery = useAdminForm()
  const [params] = useSearchParams()
  const initialId = params.get('email') ?? undefined
  const [selectedId, setSelectedId] = useState(initialId)
  const [target, setTarget] = useState(
    initialId ? { id: initialId } : undefined,
  )
  const [expanded, setExpanded] = useState<Record<string, boolean>>(
    target ? { [target.id]: true } : {},
  )
  const [drafts, setDrafts] = useState<EmailDrafts>({})
  const [pending, setPending] = useState<{ move: () => void }>()
  const settings = settingsQuery.data
  const form = formQuery.data
  const { options, rows } =
    form && settings
      ? buildEmailPreviewCatalog(form, settings, drafts)
      : { options: [], rows: [] }
  const rowForSelection = (id: string) =>
    options.find((option) => option.value === id)?.rowId ?? (id || 'completion')
  const targetRow = target && rowForSelection(target.id)
  const dirtyId = Object.keys(drafts).find((id) => drafts[id])
  // Every move to another email comes through here, so none skips the
  // unsaved-changes warning. Returns whether the move went ahead.
  const moveTo = (id: string, move: () => void) => {
    const asks = !!dirtyId && dirtyId !== rowForSelection(id)
    if (asks) setPending({ move })
    else move()
    return !asks
  }
  // Shows an email and takes the admin to its settings.
  const edit = (id: string) =>
    moveTo(id, () => {
      setSelectedId(id)
      setExpanded({ [rowForSelection(id)]: true })
      setTarget({ id })
    })
  const openPreview = useOpenEmailPreview(form?._id, edit)
  const isReady = !!form && !!settings
  useEffect(() => {
    if (!targetRow || !isReady) return
    const anchor = document.getElementById('email-settings-' + targetRow)
    // A card's button (Chakra replaces its id, so the id sits on its
    // heading), else the first box that can be edited, so its ring shows.
    const field = anchor?.querySelector<HTMLElement>(
      ':scope > button, input:not(:disabled)',
    )
    ;(field ?? anchor)?.focus()
  }, [target, targetRow, isReady])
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

  const selected =
    options.find((item) => item.value === selectedId) ?? options[0]
  const workflow =
    form.responseMode === FormResponseMode.Multirespondent
      ? (form.workflow ?? [])
      : []
  const launch = () =>
    openPreview({
      options,
      selectedId: selected?.value ?? '',
    })
  const launchOrWarn = () => {
    if (launch()) return
    blockedToast({ description: t(`${key}.previewBlocked`) })
  }
  const shownId = selected?.rowId
  const show = (id: string) => {
    if (shownId === id) return
    const option = options.find((entry) => entry.rowId === id)
    if (option) setSelectedId(option.value)
  }
  const stripeConnected =
    settings.responseMode === FormResponseMode.Encrypt &&
    settings.payments_channel.channel !== PaymentChannel.Unconnected
  // Email-mode responses exist only as emails, so a wrong recipient on an
  // open form loses them. Other modes keep responses, so recipients unlock.
  const isRecipientLocked =
    settings.status === FormStatus.Public &&
    settings.responseMode === FormResponseMode.Email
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
            onClick={launchOrWarn}
          >
            {t(`${key}.previewButton`)}
          </Button>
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
                                <AccordionIcon flexShrink={0} />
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
                          isFormPublic={isRecipientLocked}
                          isPaymentsEnabled={stripeConnected}
                          isFormResponseModeEmail={
                            settings.responseMode === FormResponseMode.Email
                          }
                        />
                        {settings.responseMode ===
                        FormResponseMode.Multirespondent ? (
                          <CompletionRecipientEditor
                            settings={settings}
                            isDisabled={isRecipientLocked}
                          />
                        ) : (
                          <FormEmailSection
                            settings={settings}
                            isDisabled={isRecipientLocked || stripeConnected}
                          />
                        )}
                      </Stack>
                    )
                  })}
                </Stack>
                {kind === 'completion' &&
                  isEmailJsonToggleOn &&
                  settings.responseMode !== FormResponseMode.Email &&
                  members.some(
                    (row) => row.kind === 'completion' && row.hasRecipients,
                  ) && <EmailJsonToggle />}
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
          {selected ? (
            <ScanEmailPreview
              key={selected.value}
              selector={
                <SingleSelect
                  name="email-preview-selection"
                  fullWidth
                  comboboxProps={{ labelId: 'email-preview-heading' }}
                  isClearable={false}
                  isSearchable={false}
                  items={options}
                  value={selected.value}
                  onChange={edit}
                />
              }
              {...selected.props}
              acknowledgementOff={selected.acknowledgementOff}
              onOpen={launch}
            />
          ) : (
            <>
              <HStack justify="space-between">
                <Text as="h3" id="email-preview-heading" textStyle="h4">
                  {t(`${key}.previewTitle`)}
                </Text>
                <OpenEmailPreviewButton onClick={launchOrWarn} />
              </HStack>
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
