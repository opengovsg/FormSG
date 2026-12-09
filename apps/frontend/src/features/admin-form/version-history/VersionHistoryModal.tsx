import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BiArrowBack,
  BiCog,
  BiDownload,
  BiEditAlt,
  BiUser,
} from 'react-icons/bi'
import { Badge, Box, Flex, Modal, ModalContent, Text } from '@chakra-ui/react'

import { useIsMobile } from '~hooks/useIsMobile'
import IconButton from '~components/IconButton'
import { Tag } from '~components/Tag'

import { ContentEntry, HistoryEntry } from './mockVersionHistory'
import { formatFullTime } from './utils'
import { VersionPreview } from './VersionPreview'

const ICONS = {
  content: BiEditAlt,
  settings: BiCog,
  collaborators: BiUser,
  responses: BiDownload,
}

export interface VersionHistoryModalProps {
  isOpen: boolean
  onClose: () => void
  /** Newest first */
  entries: HistoryEntry[]
  isFormOpen: boolean
  /** Owners and Editors can restore, Viewers can't */
  canRestore: boolean
  userEmail: string
  initialEntryId?: string
}

export const VersionHistoryModal = ({
  isOpen,
  onClose,
  entries: initialEntries,
  isFormOpen,
  canRestore,
  userEmail,
  initialEntryId,
}: VersionHistoryModalProps): JSX.Element => {
  const { t } = useTranslation()
  const [entries, setEntries] = useState(initialEntries)
  const [selectedId, setSelectedId] = useState(
    initialEntryId ?? initialEntries[0]?.id,
  )
  const isMobile = useIsMobile()
  // Phones show the list first, then one entry at a time
  const [isPreviewShown, setIsPreviewShown] = useState(false)
  const selectedRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: 'nearest' })
  }, [selectedId])

  const selected = entries.find((e) => e.id === selectedId) ?? entries[0]
  /** The form change before an entry */
  const formChangeBefore = (entry: HistoryEntry) =>
    entries
      .slice(entries.indexOf(entry) + 1)
      .find((e): e is ContentEntry => e.kind === 'content')
  // Form, settings and collaborator changes are versions; response access isn't
  const newestVersion = entries.find((e) => e.kind !== 'responses')

  const handleRestore = (entry: HistoryEntry) => {
    // A settings change keeps the questions of the form change before it
    const formAtThatTime =
      entry.kind === 'content' ? entry : formChangeBefore(entry)
    const restored: ContentEntry = {
      id: `restored-${entries.length}`,
      kind: 'content',
      at: new Date().toISOString(),
      who: userEmail,
      summary: `Restored the version from ${formatFullTime(entry.at)}`,
      questions: formAtThatTime?.questions ?? [],
    }
    setEntries([restored, ...entries])
    setSelectedId(restored.id)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="full" autoFocus={false}>
      <ModalContent m={0} borderRadius={0} h="100vh" overflow="hidden">
        <Flex h="100%">
          <Flex
            // Hidden rather than removed, so the list keeps its scroll
            display={isMobile && isPreviewShown ? 'none' : 'flex'}
            direction="column"
            w={isMobile ? '100%' : '22rem'}
            flexShrink={0}
            borderRight="1px solid"
            borderColor="neutral.300"
            bg="white"
          >
            {/* Back arrow like Google Slides, same as the create form modal */}
            <Flex align="center" px="1rem" pt="1rem" pb="0.5rem">
              <IconButton
                variant="clear"
                aria-label="Back to form"
                icon={<BiArrowBack />}
                onClick={onClose}
                mr="0.5rem"
              />
              <Text textStyle="h4" color="secondary.700">
                History
              </Text>
              {/* Same Beta badge as the workflow action modals */}
              <Badge
                ml="0.5rem"
                colorScheme="primary"
                variant="subtle"
                color="secondary.500"
              >
                {t('features.common.betaBadgeLabel')}
              </Badge>
            </Flex>
            {/* Timeline styled like the workflow actions activity log */}
            <Box
              as="ol"
              listStyleType="none"
              flex={1}
              overflowY="auto"
              m={0}
              px="0.75rem"
              py="1rem"
              aria-label="History"
            >
              {entries.map((entry, index) => {
                const isSelected = entry === selected
                const EntryIcon = ICONS[entry.kind]
                return (
                  <Box
                    as="li"
                    key={entry.id}
                    position="relative"
                    pb={index === entries.length - 1 ? 0 : '0.5rem'}
                  >
                    {index !== entries.length - 1 && (
                      <Box
                        position="absolute"
                        left="calc(0.75rem + 15px)"
                        top="1.75rem"
                        bottom="-1.75rem"
                        w="2px"
                        bg="neutral.300"
                        zIndex={1}
                        aria-hidden
                      />
                    )}
                    <Box
                      as="button"
                      type="button"
                      display="block"
                      w="100%"
                      textAlign="left"
                      position="relative"
                      p="0.75rem"
                      borderRadius="8px"
                      bg={isSelected ? 'primary.100' : undefined}
                      _hover={{
                        bg: isSelected ? 'primary.100' : 'neutral.100',
                      }}
                      aria-current={isSelected}
                      ref={isSelected ? selectedRef : undefined}
                      onClick={() => {
                        setSelectedId(entry.id)
                        setIsPreviewShown(true)
                      }}
                    >
                      <Box
                        position="absolute"
                        top="0.75rem"
                        left="0.75rem"
                        zIndex={2}
                        boxSize="2rem"
                        bg="secondary.100"
                        color="secondary.500"
                        borderRadius="full"
                        borderWidth="3px"
                        borderColor={isSelected ? 'primary.100' : 'white'}
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        aria-hidden
                      >
                        <EntryIcon fontSize="1.25rem" />
                      </Box>
                      <Box ml="3rem" minW={0}>
                        <Text
                          textStyle="subhead-1"
                          color="secondary.700"
                          pt="0.125rem"
                          overflowWrap="anywhere"
                        >
                          {entry.summary}
                        </Text>
                        <Text
                          textStyle="body-2"
                          color="secondary.500"
                          mt="0.25rem"
                          overflowWrap="anywhere"
                        >
                          {entry.who}
                        </Text>
                        {entry.via && (
                          <Tag mt="0.25rem" colorScheme="secondary">
                            via {entry.via}
                          </Tag>
                        )}
                        <Text
                          as="time"
                          dateTime={entry.at}
                          display="block"
                          textStyle="body-2"
                          color="secondary.400"
                          mt="0.25rem"
                        >
                          {formatFullTime(entry.at)}
                        </Text>
                      </Box>
                    </Box>
                  </Box>
                )
              })}
            </Box>
          </Flex>
          {isMobile && !isPreviewShown ? null : (
            <VersionPreview
              key={selected.id}
              entry={selected}
              previous={formChangeBefore(selected)}
              isCurrent={selected === newestVersion}
              isFormOpen={isFormOpen}
              canRestore={canRestore}
              onRestore={handleRestore}
              onBack={isMobile ? () => setIsPreviewShown(false) : undefined}
            />
          )}
        </Flex>
      </ModalContent>
    </Modal>
  )
}
