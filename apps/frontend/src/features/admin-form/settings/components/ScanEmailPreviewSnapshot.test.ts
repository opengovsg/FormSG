import { act, renderHook, waitFor } from '@testing-library/react'

import {
  useEmailPreviewSnapshot,
  useOpenEmailPreview,
} from './ScanEmailPreviewSnapshot'

afterEach(() => {
  vi.restoreAllMocks()
  window.opener = null
  window.history.replaceState(null, '', '/')
})
it('waits for a draft handoff before falling back to saved data', () => {
  vi.useFakeTimers()
  try {
    window.opener = { postMessage: vi.fn() }
    window.history.replaceState(null, '', '/?mode=email&session=pending')
    const { result } = renderHook(() => useEmailPreviewSnapshot('form'))
    expect(result.current).toBeNull()
    act(() => vi.advanceTimersByTime(1600))
    expect(result.current).toBeUndefined()
  } finally {
    vi.useRealTimers()
  }
})

it('accepts a return from the attached preview even when it has no eligible emails', async () => {
  const child = document.createElement('iframe')
  document.body.append(child)
  try {
    const tab = child.contentWindow!
    const open = vi.spyOn(window, 'open').mockReturnValue(tab)
    const send = vi.spyOn(tab, 'postMessage').mockImplementation(() => {})
    vi.spyOn(window, 'focus').mockImplementation(() => {})
    const reveal = vi.fn()
    const { result } = renderHook(() => useOpenEmailPreview('form', reveal))
    expect(result.current({ options: [], selectedId: '' })).toBe(true)
    const target = new URL(String(open.mock.calls[0][0]))
    const ready = {
      type: 'formsg/email-preview/ready',
      formId: 'form',
      token: target.searchParams.get('session'),
    }
    const request = (origin: string) =>
      window.dispatchEvent(
        new MessageEvent('message', { source: tab, origin, data: ready }),
      )
    request('https://other.example')
    expect(send).not.toHaveBeenCalled()
    request(location.origin)
    const [, , ports] = send.mock.calls[0] as unknown as [
      unknown,
      string,
      MessagePort[],
    ]
    ports[0].postMessage({ type: 'formsg/email-preview/edit', selectedId: '' })
    await waitFor(() => expect(reveal).toHaveBeenCalledWith(''))
    ports[0].close()
  } finally {
    child.remove()
  }
})
