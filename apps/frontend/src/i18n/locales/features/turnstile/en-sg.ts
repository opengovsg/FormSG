import { Turnstile } from '.'

export const enSG: Turnstile = {
  title: 'Complete this security verification to continue',
  errors: {
    generic: 'Something went wrong. Please try again.',
    unsuccessful:
      'Your verification was unsuccessful due to security reasons. Please try again.',
    closed:
      'You must complete the security verification to continue. Please try again.',
    loadingFailed:
      'The security verification failed to load. Please try again.',
  },
}
