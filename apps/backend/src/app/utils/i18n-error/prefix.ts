const ADMIN_FORM_PREFIX = 'features.adminForm'
const PUBLIC_FORM_PREFIX = 'features.publicForm'

const ADMIN_FORM_ERROR_PREFIX = `${ADMIN_FORM_PREFIX}.backendErrors`
const ADMIN_FORM_SUCCESS_PREFIX = `${ADMIN_FORM_PREFIX}.backendSuccess`
const PUBLIC_FORM_ERROR_PREFIX = `${PUBLIC_FORM_PREFIX}.backendErrors`
const PUBLIC_FORM_SUCCESS_PREFIX = `${PUBLIC_FORM_PREFIX}.backendSuccess`
const PUBLIC_FORM_PAGE_ERROR_PREFIX = `${PUBLIC_FORM_PREFIX}.errors`
const SUBMISSION_ERROR_PREFIX = `${PUBLIC_FORM_ERROR_PREFIX}.submission`
const VERIFICATION_ERROR_PREFIX = `${PUBLIC_FORM_ERROR_PREFIX}.verification`

export const adminFormErrorKey = (suffix: string) =>
  `${ADMIN_FORM_ERROR_PREFIX}.${suffix}`

export const adminFormSuccessKey = (suffix: string) =>
  `${ADMIN_FORM_SUCCESS_PREFIX}.${suffix}`

export const publicFormErrorKey = (suffix: string) =>
  `${PUBLIC_FORM_ERROR_PREFIX}.${suffix}`

export const publicFormSuccessKey = (suffix: string) =>
  `${PUBLIC_FORM_SUCCESS_PREFIX}.${suffix}`

export const publicFormPageErrorKey = (suffix: string) =>
  `${PUBLIC_FORM_PAGE_ERROR_PREFIX}.${suffix}`

export const submissionErrorKey = (suffix: string) =>
  `${SUBMISSION_ERROR_PREFIX}.${suffix}`

export const verificationErrorKey = (suffix: string) =>
  `${VERIFICATION_ERROR_PREFIX}.${suffix}`
