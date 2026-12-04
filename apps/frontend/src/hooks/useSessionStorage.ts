import type { Dispatch, SetStateAction } from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

// Modified from rooks/useSessionstorageStage
// https://github.com/imbhargav5/rooks/blob/main/src/hooks/useSessionstorageState.ts
// Fixing the issue of the hook setting undefined string as the value when none is provided.

function getValueFromSessionStorage(key: string) {
  let storedValue: string
  try {
    storedValue = sessionStorage.getItem(key) ?? 'null'
  } catch {
    return null
  }
  try {
    return JSON.parse(storedValue)
  } catch (error) {
    console.error(error)
  }

  return storedValue
}

function saveValueToSessionStorage<S>(key: string, value: S) {
  if (value === undefined) {
    return
  }
  try {
    sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    return
  }
}

/**
 * @param key Key of the sessionStorage object
 * @param initialState Default initial value
 */
function initialize<S>(key: string, initialState: S) {
  const valueLoadedFromSessionStorage = getValueFromSessionStorage(key)

  if (valueLoadedFromSessionStorage === null) {
    return initialState
  } else {
    return valueLoadedFromSessionStorage
  }
}

type UseSessionstorateStateReturnValue<S> = [
  S,
  Dispatch<SetStateAction<S>>,
  () => void,
]
type BroadcastCustomEvent<S> = CustomEvent<{ newValue: S }>
/**
 * useSessionStorage hook
 * Tracks a value within sessionStorage and updates it
 *
 * @param {string} key - Key of the sessionStorage object
 * @param {any} initialState - Default initial value
 */
export function useSessionStorage<S>(
  key: string,
  initialState?: S | (() => S),
): UseSessionstorateStateReturnValue<S> {
  const [value, setValue] = useState(() => initialize(key, initialState))

  // A value read from storage needs no write-back. Writing it on mount would
  // bring back an entry another hook instance removed in the meantime.
  const valueReadFromStorage = useRef<
    { key: string; value: S } | null | undefined
  >(undefined)
  if (valueReadFromStorage.current === undefined) {
    valueReadFromStorage.current =
      getValueFromSessionStorage(key) === null ? null : { key, value }
  }

  const isUpdateFromCrossDocumentListener = useRef(false)
  const isUpdateFromWithinDocumentListener = useRef(false)
  const customEventTypeName = useMemo(() => {
    return `rooks-${key}-sessionstorage-update`
  }, [key])
  useEffect(() => {
    /**
     * We need to ensure there is no loop of
     * storage events fired. Hence we are using a ref
     * to keep track of whether setValue is from another
     * storage event
     */
    const isUnchangedSinceRead =
      !!valueReadFromStorage.current &&
      valueReadFromStorage.current.key === key &&
      valueReadFromStorage.current.value === value
    // Only the first, unchanged value skips the write. After any change, a
    // later return to the read value (A → B → A) must be saved again.
    if (!isUnchangedSinceRead) valueReadFromStorage.current = null
    if (
      !isUpdateFromCrossDocumentListener.current &&
      value !== undefined &&
      !isUnchangedSinceRead
    ) {
      saveValueToSessionStorage(key, value)
    }
  }, [key, value])

  const listenToCrossDocumentStorageEvents = useCallback(
    (event: StorageEvent) => {
      if (event.storageArea === sessionStorage && event.key === key) {
        try {
          isUpdateFromCrossDocumentListener.current = true
          const newValue = JSON.parse(event.newValue ?? 'null')
          if (value !== newValue) {
            setValue(newValue)
          }
        } catch (error) {
          console.log(error)
        }
      }
    },
    [key, value],
  )

  // check for changes across windows
  useEffect(() => {
    // eslint-disable-next-line no-negated-condition
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', listenToCrossDocumentStorageEvents)

      return () => {
        window.removeEventListener(
          'storage',
          listenToCrossDocumentStorageEvents,
        )
      }
    } else {
      console.warn('[useSessionstorageState] window is undefined.')

      // eslint-disable-next-line @typescript-eslint/no-empty-function
      return () => {}
    }
  }, [listenToCrossDocumentStorageEvents])

  const listenToCustomEventWithinDocument = useCallback(
    (event: BroadcastCustomEvent<S>) => {
      try {
        isUpdateFromWithinDocumentListener.current = true
        const { newValue } = event.detail
        if (value !== newValue) {
          setValue(newValue)
        }
      } catch (error) {
        console.log(error)
      }
    },
    [value],
  )

  // check for changes within document
  useEffect(() => {
    // eslint-disable-next-line no-negated-condition
    if (typeof document !== 'undefined') {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      document.addEventListener(
        customEventTypeName,
        listenToCustomEventWithinDocument,
      )

      return () => {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        document.removeEventListener(
          customEventTypeName,
          listenToCustomEventWithinDocument,
        )
      }
    } else {
      console.warn('[useSessionstorageState] document is undefined.')

      // eslint-disable-next-line @typescript-eslint/no-empty-function
      return () => {}
    }
  }, [customEventTypeName, listenToCustomEventWithinDocument])

  const broadcastValueWithinDocument = useCallback(
    (newValue: S) => {
      // eslint-disable-next-line no-negated-condition
      if (typeof document !== 'undefined') {
        const event: BroadcastCustomEvent<S> = new CustomEvent(
          customEventTypeName,
          { detail: { newValue } },
        )
        document.dispatchEvent(event)
      } else {
        console.warn('[useSessionstorageState] document is undefined.')
      }
    },
    [customEventTypeName],
  )

  const set = useCallback(
    (newValue: S) => {
      isUpdateFromCrossDocumentListener.current = false
      isUpdateFromWithinDocumentListener.current = false
      setValue(newValue)
      broadcastValueWithinDocument(newValue)
    },
    [broadcastValueWithinDocument],
  )

  const remove = useCallback(() => {
    try {
      sessionStorage.removeItem(key)
    } catch {
      return
    }
  }, [key])

  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  return [value, set, remove]
}
