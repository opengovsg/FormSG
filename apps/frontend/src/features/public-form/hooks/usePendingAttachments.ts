import { useCallback, useEffect, useRef, useState } from 'react'

type Action = 'submit' | 'draft'

export const usePendingAttachments = () => {
  const pending = useRef(0)
  const queued = useRef<() => void>()
  const [waitingFor, setWaitingFor] = useState<Action>()

  useEffect(
    () => () => {
      queued.current = undefined
    },
    [],
  )

  const track = useCallback((work: Promise<boolean>) => {
    pending.current++
    const finish = (success: boolean) => {
      pending.current--
      const proceed = queued.current
      if (!proceed || (success && pending.current > 0)) return
      queued.current = undefined
      setWaitingFor(undefined)
      if (success) proceed()
    }
    void work.then(finish, () => finish(false))
  }, [])

  // React Hook Form snapshots values before validation. Defer the action
  // itself so that snapshot includes the files copied by the field.
  const run = useCallback((action: Action, proceed: () => void) => {
    if (queued.current) return
    if (!pending.current) return proceed()
    queued.current = proceed
    setWaitingFor(action)
  }, [])

  return { track, run, waitingFor }
}
