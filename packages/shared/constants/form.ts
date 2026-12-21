const PUBLIC_FORM_FIELDS = [
  'admin',
  'authType',
  // Exposed so respondents see the deadline before they start filling the form
  'closeAt',
  'isSubmitterIdCollectionEnabled',
  'isSingleSubmission',
  'endPage',
  'esrvcId',
  'form_fields',
  'form_logics',
  'isSaveDraftEnabled',
  'hasCaptcha',
  'hasIssueNotification',
  'hasMultiLang',
  'startPage',
  'status',
  'supportedLanguages',
  'title',
  '_id',
  'responseMode',
  'hasRespondentCopy',
] as const

export const EMAIL_PUBLIC_FORM_FIELDS = PUBLIC_FORM_FIELDS
export const STORAGE_PUBLIC_FORM_FIELDS = [
  ...PUBLIC_FORM_FIELDS,
  'payments_field',
  'publicKey',
  'whitelistedSubmitterIds',
] as const

export const MULTIRESPONDENT_PUBLIC_FORM_FIELDS = [
  ...PUBLIC_FORM_FIELDS,
  'payments_field',
  'publicKey',
  'workflow',
  'hasStatusTracker',
] as const

const FORM_SETTINGS_FIELDS = [
  'responseMode',
  'authType',
  'isSubmitterIdCollectionEnabled',
  'isSingleSubmission',
  'esrvcId',
  'isSaveDraftEnabled',
  'hasCaptcha',
  'hasIssueNotification',
  'inactiveMessage',
  'status',
  'submissionLimit',
  'closeAt',
  'title',
  'webhook',
  'hasMultiLang',
  'supportedLanguages',
  'hasRespondentCopy',
  'isEmailJsonDisabled',
] as const

export const EMAIL_FORM_SETTINGS_FIELDS = [
  ...FORM_SETTINGS_FIELDS,
  'emails',
] as const
export const STORAGE_FORM_SETTINGS_FIELDS = [
  ...FORM_SETTINGS_FIELDS,
  'payments_channel',
  'payments_field',
  'publicKey',
  'business',
  'emails',
  'whitelistedSubmitterIds',
] as const

export const MULTIRESPONDENT_FORM_SETTINGS_FIELDS = [
  ...FORM_SETTINGS_FIELDS,
  'payments_channel',
  'payments_field',
  'publicKey',
  'business',
  'emails',
  'stepsToNotify',
  'stepOneEmailNotificationFieldId',
  'stepOneEmailNotificationFieldIds',
  'hasStatusTracker',
  'hasUsedGuidedMode',
  'whitelistedSubmitterIds',
] as const

// Fields that are necessary for decrypting the cipherTexts given peer's private key
export const WHITELISTED_SUBMITTER_ID_DECRYPTION_FIELDS = [
  'myPublicKey',
  'nonce',
  'cipherTexts',
] as const

export const WEBHOOK_SETTINGS_FIELDS = ['responseMode', 'webhook'] as const

export const ADMIN_FORM_META_FIELDS = [
  'admin',
  'title',
  'lastModified',
  'status',
  '_id',
  'responseMode',
  'archiveMetadata',
] as const

export const PAYMENT_CONTACT_FIELD_ID = 'payment_contact_field'
export const PAYMENT_PRODUCT_FIELD_ID = 'payment_products'
export const PAYMENT_VARIABLE_INPUT_AMOUNT_FIELD_ID =
  'payment_variable_input_amount_field_id'

export const CLIENT_RADIO_OTHERS_INPUT_VALUE =
  '!!FORMSG_INTERNAL_RADIO_OTHERS_VALUE!!'

export const CLIENT_CHECKBOX_OTHERS_INPUT_VALUE =
  '!!FORMSG_INTERNAL_CHECKBOX_OTHERS_VALUE!!'

// The current encrypt version to assign to the encrypted submission.
// This is needed if we ever break backwards compatibility with
// end-to-end encryption
export const E2EE_SUBMISSION_VERSION = 1
// Encryption boundary shift RFC: https://docs.google.com/document/d/1VmNXS_xYY2Yg30AwVqzdndBp5yRJGSDsyjBnH51ktyc/edit?usp=sharing
// Encryption boundary shift implementation PR: https://github.com/opengovsg/FormSG/pull/6587
export const VIRUS_SCANNER_SUBMISSION_VERSION = 2.1
// MRF RFC: https://www.notion.so/opengov/RFC-Multi-respondent-forms-8ab40a8c17674937b345450d9dd2c81d?pvs=4
// Version 4: FE sends V4-shaped responses natively. The BE receiver shim
// still adapts version-3 bodies from stale clients (adaptMrfV3BodyToV4).
export const MULTIRESPONDENT_FORM_SUBMISSION_VERSION = 4

// TODO: (Kill Email Mode) Remove this form after kill email mode is fully implemented.
export const TEST_EMAIL_MODE_DEPRECATION_FEEDBACK_FORM_ID =
  '66c0966666c0966666c09666'

export const RESPONDENT_EMAIL_FIELD_ID = 'respondent_email_field'

export const MAX_SAVED_VIEWS = 5

// Shared by MyInfo data fields and login identity fields, across all logins.
export const MAX_LOGIN_FIELDS = 50

export const MAX_WORKFLOW_REMARKS_LENGTH = 1000
