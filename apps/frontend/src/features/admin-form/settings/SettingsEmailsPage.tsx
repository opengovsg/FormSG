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
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [drafts, setDrafts] = useState<EmailDrafts>({})
  const [openFailed, setOpenFailed] = useState(false)
  const settings = settingsQuery.data
  const form = formQuery.data
  const openPreview = useOpenEmailPreview(form?._id, (id) => {
    setSelectedId(id)
    setTarget({ id: getRowId(id) })
  })
  const isReady = !!form && !!settings
  useEffect(() => {
    if (!target || !isReady) return
    setExpanded((current) => ({ ...current, [target.id]: true }))
    const anchor = document.getElementById('email-settings-' + target.id)
    anchor?.focus()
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
              <Stack as="section" key={kind} aria-label={name} spacing="1.5rem">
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
                      return (
                        <Accordion
                          key={row.id}
                          border="1px solid"
                          borderColor="secondary.200"
                          borderRadius={cardRadius}
                          bg="white"
                          overflow="hidden"
                          allowToggle
                          index={
                            (expanded[row.id] ?? members.length === 1) ? 0 : -1
                          }
                          onChange={(index) =>
                            setExpanded((current) => ({
                              ...current,
                              [row.id]: index === 0,
                            }))
                          }
                        >
                          <AccordionItem border="0">
                            <Box as="h4" flex="1" minW={0}>
                              <AccordionButton
                                id={'email-settings-' + row.id}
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
                            >
                              <ConfirmationEditor
                                field={row.field}
                                draft={drafts[row.id]}
                                onDraftChange={(value) => {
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
              key={preview.value}
              selector={
                <SingleSelect
                  name="email-preview-selection"
                  fullWidth
                  comboboxProps={{ labelId: 'email-preview-heading' }}
                  isClearable={false}
                  isSearchable={false}
                  items={options}
                  value={preview.value}
                  onChange={setSelectedId}
                />
              }
              {...preview.props}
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
    </Box>
  )
}
