import { useEffect, useMemo, useRef } from 'react'
import { BiArrowBack } from 'react-icons/bi'
import {
  Box,
  chakra,
  Flex,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Stack,
  Text,
  useDisclosure,
} from '@chakra-ui/react'

import { useIsMobile } from '~hooks/useIsMobile'
import Button from '~components/Button'
import IconButton from '~components/IconButton'
import InlineMessage from '~components/InlineMessage'
import Input from '~components/Input'
import { ModalCloseButton } from '~components/Modal'
import Radio from '~components/Radio'

import {
  compareQuestions,
  DiffSegment,
  diffWords,
  QuestionRow,
  VersionQuestion,
} from './compareVersions'
import { ContentEntry, HistoryEntry } from './mockVersionHistory'
import { SETTING_NAMES, SettingChange, settingTitle } from './settingNames'
import { formatFullTime, whoLabel } from './utils'

const SEGMENT_STYLES = {
  added: { bg: 'success.200', color: 'success.800' },
  removed: {
    color: 'danger.500',
    textDecoration: 'line-through',
    me: '0.25em',
  },
}

const BAR_COLOURS: Record<QuestionRow['status'], string> = {
  unchanged: 'transparent',
  edited: 'primary.500',
  // Marked like an edit, in its new place
  moved: 'primary.500',
  added: 'success.500',
  removed: 'danger.500',
}

const DiffText = ({ segments }: { segments: DiffSegment[] }) => (
  <>
    {segments.map((s, i) => (
      <chakra.span key={i} {...(s.change ? SEGMENT_STYLES[s.change] : {})}>
        {s.text}
      </chakra.span>
    ))}
  </>
)

/** Word changes for one piece of text, given how the whole question changed. */
const segmentsFor = (
  status: QuestionRow['status'],
  before = '',
  after = '',
): DiffSegment[] => {
  if (status === 'edited') return diffWords(before, after)
  const text = status === 'removed' ? before || after : after
  if (status === 'unchanged' || status === 'moved') return [{ text }]
  return [{ text, change: status }]
}

const asQuestions = (options: string[] = []): VersionQuestion[] =>
  options.map((o) => ({ _id: o, title: o }))

const QuestionView = ({
  row,
  number,
}: {
  row: QuestionRow
  number?: number
}) => {
  const { status, question, before } = row
  const title = segmentsFor(
    status,
    before?.title ?? question.title,
    question.title,
  )
  const description = segmentsFor(
    status,
    before?.description ?? (status === 'removed' ? question.description : ''),
    question.description,
  )
  const hasOptions = !!(question.options?.length || before?.options?.length)
  const options =
    status === 'edited'
      ? compareQuestions(
          asQuestions(before?.options),
          asQuestions(question.options),
        )
      : asQuestions(question.options).map((o) => ({ status, question: o }))

  return (
    <Stack spacing="1rem" opacity={status === 'removed' ? 0.8 : 1}>
      <Box>
        <Text textStyle="subhead-1" color="secondary.700">
          {number ? `${number}. ` : ''}
          <DiffText segments={title} />
        </Text>
        {description.some((s) => s.text) ? (
          <Text textStyle="body-2" color="secondary.500" mt="0.25rem">
            <DiffText segments={description} />
          </Text>
        ) : null}
      </Box>
      {hasOptions ? (
        <Radio.RadioGroup aria-label={question.title}>
          {options.map((o) => (
            <Radio key={o.question._id} value={o.question._id} isReadOnly>
              <DiffText
                segments={segmentsFor(
                  o.status,
                  o.question.title,
                  o.question.title,
                )}
              />
            </Radio>
          ))}
        </Radio.RadioGroup>
      ) : (
        <Input isReadOnly aria-label={question.title} />
      )}
    </Stack>
  )
}

const CardShell = ({ children }: { children: React.ReactNode }) => (
  <Box
    bg="white"
    maxW="57rem"
    mx="auto"
    my="1.5rem"
    px={{ base: '1.5rem', md: '2.5rem' }}
    py="2.5rem"
    borderRadius="4px"
  >
    {children}
  </Box>
)

const SettingValues = ({ change }: { change: SettingChange }) =>
  SETTING_NAMES[change.setting]?.isSecret ? (
    <Text>Values aren't shown for this setting.</Text>
  ) : (
    <>
      <Text>
        Before:{' '}
        <chakra.span {...SEGMENT_STYLES.removed}>{change.from}</chakra.span>
      </Text>
      <Text>
        After: <chakra.span {...SEGMENT_STYLES.added}>{change.to}</chakra.span>
      </Text>
    </>
  )

/** Settings, collaborators and response access: what happened, no form preview. */
const EntryDetails = ({ entry }: { entry: HistoryEntry }) => (
  <CardShell>
    {/* Same detail box as the workflow actions activity log */}
    <Box bg="secondary.100" p="1rem" borderRadius="8px">
      <Text textStyle="subhead-2" mb="0.25rem">
        {entry.summary}
      </Text>
      <Box textStyle="body-2" overflowWrap="anywhere">
        {entry.kind === 'settings' ? (
          <Stack spacing="0.75rem">
            {entry.reason ? <Text>{entry.reason}</Text> : null}
            {entry.changes.map((change) => (
              <Box key={change.setting}>
                {/* Several settings: each gets its own title */}
                {entry.changes.length > 1 ? (
                  <Text textStyle="subhead-2">{settingTitle(change)}</Text>
                ) : null}
                <SettingValues change={change} />
              </Box>
            ))}
          </Stack>
        ) : null}
        {entry.kind === 'responses' || entry.kind === 'collaborators'
          ? entry.details.map((d) => <Text key={d}>{d}</Text>)
          : null}
      </Box>
    </Box>
  </CardShell>
)

/** Same top bar on every entry: when and who, plus any actions. */
const PreviewTopBar = ({
  entry,
  onBack,
  children,
}: {
  entry: HistoryEntry
  /** On phones, back to the list */
  onBack?: () => void
  children?: React.ReactNode
}) => (
  <Flex
    align="center"
    gap="1rem"
    px="1.5rem"
    py="0.75rem"
    // Tall enough for the Restore button, so the bar doesn't shift without it
    minH="calc(2.75rem + 1.5rem + 1px)"
    bg="white"
    borderBottom="1px solid"
    borderColor="neutral.300"
  >
    {onBack ? (
      <IconButton
        variant="clear"
        aria-label="Back to history"
        icon={<BiArrowBack />}
        onClick={onBack}
      />
    ) : null}
    <Box flex={1} minW={0}>
      <Text textStyle="subhead-1" color="secondary.700">
        {/* Same date and time as the list */}
        {formatFullTime(entry.at)}
      </Text>
      <Text textStyle="caption-1" color="secondary.500" noOfLines={1}>
        {whoLabel(entry)}
      </Text>
    </Box>
    {children}
  </Flex>
)

interface VersionPreviewProps {
  entry: HistoryEntry
  /** The form change before this one, to compare against */
  previous?: ContentEntry
  isCurrent: boolean
  isFormOpen: boolean
  canRestore: boolean
  onRestore: (entry: HistoryEntry) => void
  /** On phones, back to the list */
  onBack?: () => void
}

export const VersionPreview = ({
  entry,
  previous,
  isCurrent,
  isFormOpen,
  canRestore,
  onRestore,
  onBack,
}: VersionPreviewProps): JSX.Element => {
  const rows = useMemo(
    () =>
      entry.kind !== 'content'
        ? []
        : compareQuestions(
            // The first version is compared with an empty form, so it's all
            // added. History's start has nothing to compare, so nothing shows.
            previous?.questions ??
              (entry.isHistoryStart ? entry.questions : []),
            entry.questions,
          ),
    [entry, previous],
  )
  const firstChange = rows.findIndex((r) => r.status !== 'unchanged')
  const firstChangeRef = useRef<HTMLDivElement>(null)
  const restoreModal = useDisclosure()
  const isMobile = useIsMobile()

  // Open on the first change, like Notion
  useEffect(() => {
    firstChangeRef.current?.scrollIntoView({ block: 'center' })
  }, [])

  // Form, settings and collaborator changes are versions; response access isn't
  const isVersion = entry.kind !== 'responses'
  const blockedReason =
    entry.kind === 'content' ? entry.restoreBlockedReason : undefined
  const otherChanges =
    entry.kind === 'content' ? (entry.otherChanges ?? []) : []
  // Wording follows FormSG's confirm modals; the form-open one is the workflow's
  const popUp = isFormOpen
    ? {
        title: 'Close your form first',
        body: 'You can only restore a version when your form is closed to new responses.',
        confirm: 'Go to settings',
        // Prototype: the real build opens Settings
        onConfirm: restoreModal.onClose,
      }
    : {
        title: 'Restore version',
        body: `Your fields, logic, pages, settings and collaborators will go back to how they were on ${formatFullTime(entry.at)}. Your current form stays in history.`,
        confirm: 'Yes, restore version',
        onConfirm: () => {
          restoreModal.onClose()
          onRestore(entry)
        },
      }
  const restoreButton =
    canRestore && isVersion ? (
      <Button
        isFullWidth={isMobile}
        isDisabled={isCurrent || !!blockedReason}
        onClick={restoreModal.onOpen}
      >
        Restore version
      </Button>
    ) : null

  let number = 0
  return (
    <Flex flex={1} direction="column" minW={0}>
      <PreviewTopBar entry={entry} onBack={onBack}>
        {/* Hidden on phones to fit the date */}
        {entry.kind === 'content' &&
        !isMobile &&
        (!previous || firstChange === -1) ? (
          <Text textStyle="body-2" color="secondary.500">
            {!previous ? 'Earliest version' : 'No field changes'}
          </Text>
        ) : null}
        {/* On phones the button moves to a bar at the bottom */}
        {isMobile ? null : restoreButton}
      </PreviewTopBar>

      <Box
        flex={1}
        overflowY="auto"
        // Keeps the radios' hidden inputs inside, so the whole view can't scroll
        position="relative"
        bg="primary.100"
        px="1rem"
      >
        {blockedReason || otherChanges.length ? (
          <Stack maxW="57rem" mx="auto" mt="1.5rem" spacing="0.75rem">
            {blockedReason ? (
              <InlineMessage variant="warning">{blockedReason}</InlineMessage>
            ) : null}
            {otherChanges.length ? (
              <InlineMessage>
                {`${firstChange === -1 ? 'Changed' : 'Also changed'} in this version: ${otherChanges.join(', ')}`}
              </InlineMessage>
            ) : null}
          </Stack>
        ) : null}
        {entry.kind !== 'content' ? (
          <EntryDetails entry={entry} />
        ) : (
          <CardShell>
            <Stack spacing="2.5rem">
              {rows.map((row, i) => (
                <Box
                  key={row.question._id}
                  ref={i === firstChange ? firstChangeRef : undefined}
                  pl="1rem"
                  ml="-1.25rem"
                  borderLeft="3px solid"
                  borderColor={BAR_COLOURS[row.status]}
                >
                  <QuestionView
                    row={row}
                    number={row.status === 'removed' ? undefined : ++number}
                  />
                </Box>
              ))}
            </Stack>
          </CardShell>
        )}
      </Box>

      {isMobile && restoreButton ? (
        <Box
          px="1rem"
          py="0.75rem"
          bg="white"
          borderTop="1px solid"
          borderColor="neutral.300"
        >
          {restoreButton}
        </Box>
      ) : null}

      <Modal
        isOpen={restoreModal.isOpen}
        onClose={restoreModal.onClose}
        // Same sizes as FormSG's other confirm modals: full screen on phones
        size={isMobile ? 'mobile' : 'md'}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalCloseButton />
          <ModalHeader color="secondary.700">{popUp.title}</ModalHeader>
          <ModalBody>
            <Text textStyle="body-2" color="secondary.500">
              {popUp.body}
            </Text>
          </ModalBody>
          <ModalFooter>
            {/* Same footer as DeleteLogicModal: stacked on phones */}
            <Stack
              direction={{ base: 'column-reverse', md: 'row' }}
              w="100%"
              justify="flex-end"
            >
              <Button
                variant="clear"
                colorScheme="secondary"
                onClick={restoreModal.onClose}
              >
                Cancel
              </Button>
              <Button onClick={popUp.onConfirm}>{popUp.confirm}</Button>
            </Stack>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Flex>
  )
}
