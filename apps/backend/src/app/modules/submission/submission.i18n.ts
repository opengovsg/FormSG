const SUBMISSION_ERROR_KEY_PREFIX =
  'features.publicForm.backendErrors.submission' as const

export const submissionErrorKey = (suffix: string) =>
  `${SUBMISSION_ERROR_KEY_PREFIX}.${suffix}`
