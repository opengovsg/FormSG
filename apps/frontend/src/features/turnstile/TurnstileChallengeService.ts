import { TurnstileOverlayHandlingProps } from './TurnstileOverlay'

const CloudflareChallengeService = {
  issueChallenge: (
    turnstileOverlayHandlingProps: TurnstileOverlayHandlingProps,
  ) => {
    console.warn('issueChallenge called before initialization')
    turnstileOverlayHandlingProps.onLoadingError()
  },
}

export default CloudflareChallengeService
