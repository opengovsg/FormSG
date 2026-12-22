export const ERROR_QUERY_PARAM_KEY = 'error_type'

// Payment errors namespace (100xxx)
export const DISALLOW_CONNECT_NON_WHITELIST_STRIPE_ACCOUNT = '100001'

// GoGov Bad Request error messages
export const GO_VALIDATION_ERROR_MESSAGE =
  'Validation error when claiming GoGov link'

export const GO_ALREADY_EXIST_ERROR_MESSAGE =
  'This short link is already in use.'

export const FORM_SINGLE_SUBMISSION_VALIDATION_ERROR_MESSAGE =
  'You have already submitted this form using this NRIC/FIN/UEN. Contact the form admin who gave you this form link.'

export const FORM_RESPONDENT_NOT_WHITELISTED_ERROR_MESSAGE =
  'You do not have access to this form. Contact the form admin who gave you this form link.'

export const FORM_WHITELIST_SETTING_CONTAINS_DUPLICATES_ERROR_MESSAGE =
  'Your CSV contains duplicate entries.'

export const FORM_WHITELIST_SETTING_CONTAINS_INVALID_FORMAT_SUBMITTERID_ERROR_MESSAGE =
  (exampleInvalidSubmitterId: string) =>
    `Some NRIC/FIN/UENs in your CSV file are not valid (such as ${exampleInvalidSubmitterId}).`

export const FORM_WHITELIST_CONTAINS_EMPTY_ROWS_ERROR_MESSAGE = `Your CSV file has empty rows.`

// Keep in sync with i18n.
// TODO: Migrate to i18n

export const CONDITIONAL_ROUTING_MISMATCHED_OPTIONS_ERROR_MESSAGE =
  "The options in your CSV file do not match the selected field's options."

export const CONDITIONAL_ROUTING_EMAILS_OPTIONS_MISSING_ERROR_MESSAGE =
  'Some rows in your CSV file are missing an option or email.'

export const CONDITIONAL_ROUTING_INVALID_CSV_FORMAT_ERROR_MESSAGE =
  'Your CSV file contains entries that are not in the correct format.'

export const CONDITIONAL_ROUTING_DUPLICATE_OPTIONS_ERROR_MESSAGE =
  'Your CSV file has duplicate options.'

export const CONDITIONAL_ROUTING_CSV_PARSE_ERROR_MESSAGE =
  'An error occurred when parsing your CSV file.'
