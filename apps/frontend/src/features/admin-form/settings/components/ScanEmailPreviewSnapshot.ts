import { useEffect, useRef, useState } from 'react'

import {
  ADMINFORM_PREVIEW_ROUTE,
  ADMINFORM_ROUTE,
  ADMINFORM_SETTINGS_SUBROUTE,
} from '~constants/routes'

import type { EmailPreviewOption } from '../../preview/emailPreviewCatalog'

export interface EmailPreviewSnapshot {
  options: EmailPreviewOption[]
  selectedId: string
}

type Source = {
  token: string
  snapshot: EmailPreviewSnapshot
  tab: Window
}

const READY = 'formsg/email-preview/ready'
const SNAPSHOT = 'formsg/email-preview/snapshot'
const EDIT = 'formsg/email-preview/edit'
const EDITED = 'formsg/email-preview/edited'

/** Offered once, to the exact preview tab we opened. Drafts live only in memory. */
export function useOpenEmailPreview(
  formId: string | undefined,
  onReturn: (id: string) => void,
) {
  const pending = useRef(new Map<string, Source>())
  const onReturnRef = useRef(onReturn)
  onReturnRef.current = onReturn
  useEffect(() => {
    const sessions = pending.current
    const ports = new Set<MessagePort>()
    const receive = (event: MessageEvent) => {
      if (
        event.origin !== window.location.origin ||
        event.data?.type !== READY ||
        event.data.formId !== formId
      )
        return
      const session = sessions.get(event.data.token)
      if (!session || event.source !== session.tab) return
      sessions.delete(session.token)
      const channel = new MessageChannel()
      ports.add(channel.port1)
      const allowed = new Set(
        session.snapshot.options.map((option) => option.value),
      )
      if (!allowed.size) allowed.add('')
      channel.port1.onmessage = ({ data }) => {
        if (data?.type !== EDIT || !allowed.has(data.selectedId)) return
        onReturnRef.current(data.selectedId)
        window.focus()
        channel.port1.postMessage({ type: EDITED })
      }
      session.tab.postMessage(
        {
          type: SNAPSHOT,
          token: session.token,
          formId,
          snapshot: session.snapshot,
        },
        window.location.origin,
        [channel.port2],
      )
    }
    window.addEventListener('message', receive)
    return () => {
      window.removeEventListener('message', receive)
      sessions.clear()
      ports.forEach((port) => port.close())
    }
  }, [formId])
  return (snapshot: EmailPreviewSnapshot) => {
    if (!formId) return false
    const token = crypto.randomUUID()
    const url = new URL(
      `${ADMINFORM_ROUTE}/${encodeURIComponent(formId)}/${ADMINFORM_PREVIEW_ROUTE}`,
      window.location.origin,
    )
    url.search = new URLSearchParams({
      mode: 'email',
      email: snapshot.selectedId,
      session: token,
    }).toString()
    for (const [key, session] of pending.current)
      if (session.tab.closed) pending.current.delete(key)
    const tab = window.open(url.href, '_blank')
    if (!tab) return false
    pending.current.set(token, { token, snapshot, tab })
    return true
  }
}

interface PreviewConnection {
  formId: string
  token: string
  port: MessagePort
  snapshot: EmailPreviewSnapshot
}
// Remains in this document across Form/Email switches, and disappears on reload.
let connection: PreviewConnection | undefined

export function useEmailPreviewSnapshot(formId: string) {
  const token = new URLSearchParams(window.location.search).get('session')
  const [received, setReceived] = useState<PreviewConnection | undefined>(
    connection,
  )
  const [expired, setExpired] = useState<string>()
  useEffect(() => {
    const opener: Window | null = window.opener
    if (!token || !opener || connection?.token === token) return
    const timeout = window.setTimeout(() => {
      window.removeEventListener('message', receive)
      window.opener = null
      setExpired(token)
    }, 1500)
    const receive = (event: MessageEvent) => {
      if (
        event.origin !== window.location.origin ||
        event.source !== opener ||
        event.data?.type !== SNAPSHOT ||
        event.data.token !== token ||
        event.data.formId !== formId ||
        !event.ports[0]
      )
        return
      connection = {
        formId,
        token,
        port: event.ports[0],
        snapshot: event.data.snapshot,
      }
      // The narrow return channel is the only link needed after the handshake.
      window.opener = null
      window.clearTimeout(timeout)
      setReceived(connection)
      window.removeEventListener('message', receive)
    }
    window.addEventListener('message', receive)
    opener.postMessage({ type: READY, formId, token }, window.location.origin)
    return () => {
      window.clearTimeout(timeout)
      window.removeEventListener('message', receive)
    }
  }, [formId, token])
  if (received?.formId === formId && received.token === token)
    return received.snapshot
  return token && window.opener && expired !== token ? null : undefined
}

export function returnToEmailSettings(formId: string, selectedId: string) {
  const fallback = () => {
    const query = new URLSearchParams({ email: selectedId })
    window.location.assign(
      `${ADMINFORM_ROUTE}/${encodeURIComponent(formId)}/${ADMINFORM_SETTINGS_SUBROUTE}/email-notifications?${query}`,
    )
  }
  if (
    connection?.formId !== formId ||
    connection.token !==
      new URLSearchParams(window.location.search).get('session')
  )
    return fallback()
  const { port } = connection
  const timer = window.setTimeout(() => {
    port.removeEventListener('message', returned)
    fallback()
  }, 700)
  function returned({ data }: MessageEvent) {
    if (data?.type !== EDITED) return
    window.clearTimeout(timer)
    port.removeEventListener('message', returned)
    window.close()
  }
  port.addEventListener('message', returned)
  port.start()
  port.postMessage({ type: EDIT, selectedId })
}
