import { useEffect, useState } from 'react'
import { useDisclosure } from '@chakra-ui/react'

import { FORM_ARCHIVE_PENDING_EVENT } from '~constants/events'

import { useAdminForm } from '../queries'

import { ArchivedFormModal } from './ArchivedFormModal'
import { useIsFormArchivePending } from './useIsFormArchivePending'

/**
 * Tells the admin that the form is archived: once when the form loads, and
 * again whenever any request is refused with 423 because of it.
 */
export const ArchivedFormGate = (): JSX.Element | null => {
  const { data: form } = useAdminForm()
  const isArchivePending = useIsFormArchivePending(form)
  const { isOpen, onOpen, onClose } = useDisclosure()
  const [hasShownOnEntry, setHasShownOnEntry] = useState(false)

  useEffect(() => {
    if (isArchivePending && !hasShownOnEntry) {
      setHasShownOnEntry(true)
      onOpen()
    }
  }, [isArchivePending, hasShownOnEntry, onOpen])

  useEffect(() => {
    window.addEventListener(FORM_ARCHIVE_PENDING_EVENT, onOpen)
    return () => window.removeEventListener(FORM_ARCHIVE_PENDING_EVENT, onOpen)
  }, [onOpen])

  if (!isArchivePending && !isOpen) return null

  return <ArchivedFormModal isOpen={isOpen} onClose={onClose} />
}
