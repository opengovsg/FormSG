import { useCallback, useEffect, useRef, useState } from 'react'

import { useEnv } from '~features/env/queries'

import TurnstileChallengeService from './TurnstileChallengeService'
import TurnstileOverlay, {
  TurnstileOverlayHandlingProps,
} from './TurnstileOverlay'

export const TurnstileChallengeProvider = ({
  children,
}: {
  children: React.ReactNode
}) => {
  const {
    data: { turnstileSiteKey } = { turnstileSiteKey: undefined },
    isLoading: isTurnstileKeyLoading,
  } = useEnv()
  const isTurnstileKeyUnavailable = !turnstileSiteKey && !isTurnstileKeyLoading

  const [isChallengeOpen, setIsChallengeOpen] = useState(false)
  // Gives each popup a fresh widget, as a passed one cannot be passed again.
  const [challengeKey, setChallengeKey] = useState(0)
  // A ref, so that requests challenged before the next render all join the
  // same popup.
  const waitingRequestsRef = useRef<TurnstileOverlayHandlingProps[]>([])

  const settleWaitingRequests = useCallback(
    (settle: (waitingRequest: TurnstileOverlayHandlingProps) => void) => {
      const waitingRequests = waitingRequestsRef.current
      waitingRequestsRef.current = []
      setIsChallengeOpen(false)
      setChallengeKey((key) => key + 1)
      waitingRequests.forEach(settle)
    },
    [],
  )

  useEffect(() => {
    TurnstileChallengeService.issueChallenge = (waitingRequest) => {
      waitingRequestsRef.current.push(waitingRequest)
      setIsChallengeOpen(true)
    }
  }, [])

  useEffect(() => {
    if (isChallengeOpen && isTurnstileKeyUnavailable) {
      settleWaitingRequests(({ onLoadingError }) => onLoadingError())
    }
  }, [isChallengeOpen, isTurnstileKeyUnavailable, settleWaitingRequests])

  return (
    <>
      {isChallengeOpen && !isTurnstileKeyUnavailable && (
        <TurnstileOverlay
          key={challengeKey}
          turnstileSiteKey={turnstileSiteKey}
          isOpen
          onSuccess={(response) =>
            settleWaitingRequests(({ onSuccess }) => onSuccess(response))
          }
          onError={() => settleWaitingRequests(({ onError }) => onError())}
          onClose={() => settleWaitingRequests(({ onClose }) => onClose())}
          onLoadingError={() =>
            settleWaitingRequests(({ onLoadingError }) => onLoadingError())
          }
        />
      )}
      {children}
    </>
  )
}
