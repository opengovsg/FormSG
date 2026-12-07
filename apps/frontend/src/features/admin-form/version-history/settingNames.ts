import {
  EMAIL_FORM_SETTINGS_FIELDS,
  MULTIRESPONDENT_FORM_SETTINGS_FIELDS,
  STORAGE_FORM_SETTINGS_FIELDS,
} from 'formsg-shared/constants/form'

export type SettingKey =
  | (typeof EMAIL_FORM_SETTINGS_FIELDS)[number]
  | (typeof STORAGE_FORM_SETTINGS_FIELDS)[number]
  | (typeof MULTIRESPONDENT_FORM_SETTINGS_FIELDS)[number]

/**
 * Every setting's name in History, as in "Changed the response limit" or
 * "Turned on reCAPTCHA". Adding a setting? Give it a name here, or the build
 * fails. Use secret() if its values must never show, or null if admins never
 * change it.
 */
const shown = (name: string) => ({ name, isSecret: false })
const secret = (name: string) => ({ name, isSecret: true })

export const SETTING_NAMES: Record<
  SettingKey,
  { name: string; isSecret: boolean } | null
> = {
  // General
  title: shown('form name'),
  status: shown('form status'),
  inactiveMessage: shown('closed form message'),
  submissionLimit: shown('response limit'),
  closeAt: shown('response deadline'),
  isSaveDraftEnabled: shown('saving drafts'),
  hasCaptcha: shown('reCAPTCHA'),
  hasIssueNotification: shown('issue notifications'),
  responseMode: shown('response mode'),
  // Singpass
  authType: shown('login type'),
  esrvcId: shown('e-service ID'),
  isSubmitterIdCollectionEnabled: shown('NRIC/FIN/UEN collection'),
  isSingleSubmission: shown('one response per NRIC/FIN/UEN'),
  whitelistedSubmitterIds: secret('list of allowed NRIC/FIN/UENs'),
  // Email notifications
  emails: shown('email recipients'),
  hasRespondentCopy: shown('respondent copies'),
  isEmailJsonDisabled: shown('JSON for email notifications'),
  stepsToNotify: shown('workflow email notifications'),
  stepOneEmailNotificationFieldId: shown('workflow email notifications'),
  // Integrations
  webhook: shown('webhook'),
  // Payments
  payments_channel: secret('Stripe account'),
  payments_field: shown('payment field'),
  business: shown('business information'),
  // Multi-language
  hasMultiLang: shown('multi-language'),
  supportedLanguages: shown('form languages'),
  // Workflow
  hasStatusTracker: shown('status tracker'),
  // Set by FormSG, never by admins
  publicKey: null,
  hasUsedGuidedMode: null,
}

export interface SettingChange {
  setting: SettingKey
  from: string
  to: string
}

const ON_OFF = ['On', 'Off']

/** One setting's title: "Changed the response limit", "Turned on reCAPTCHA" */
export const settingTitle = ({ setting, from, to }: SettingChange) => {
  // Opening and closing keep their own titles
  if (setting === 'status') {
    return to === 'Open' ? 'Opened the form' : 'Closed the form'
  }
  const name = SETTING_NAMES[setting]?.name
  // Prototype: the real build checks the value's type, not its label
  if (ON_OFF.includes(from) && ON_OFF.includes(to)) {
    return `Turned ${to.toLowerCase()} ${name}`
  }
  return `Changed the ${name}`
}

/** A save's title: one setting by name, several by count */
export const settingsTitle = (changes: SettingChange[]) =>
  changes.length === 1
    ? settingTitle(changes[0])
    : `Changed ${changes.length} settings`
