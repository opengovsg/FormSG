const PUBLIC_FORM_BACKEND_ERROR_KEY_PREFIX =
  'features.publicForm.backendErrors' as const

export const publicFormErrorKey = (suffix: string) =>
  `${PUBLIC_FORM_BACKEND_ERROR_KEY_PREFIX}.${suffix}`
