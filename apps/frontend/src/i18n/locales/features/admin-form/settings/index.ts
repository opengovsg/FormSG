import { EmailNotifications } from './email-notifications'
import { General } from './general'
import { MultiLanguage } from './multi-language'
import { Payments } from './payments'
import { Webhooks } from './webhooks'

export * from './en-sg'

export type HasTitle = {
  title: string
}

type SubmitterIdCollectionLoginStrings = {
  switchHint: string
  stopTitle: string
  stopDescription: string
  collectLaterDescription: string
  movedToFields: string
  goToFields: string
  modalTitle: string
  outputTitle: string
  collectionExplanation: string
}

export interface SingpassSettingsStrings extends HasTitle {
  loginTitle: string
  description: string
  learnMore: string
  learnMoreMyinfo: string
  closeFormToEditLogin: string
  esrvcHelperText: {
    contact: string
    partnerSupport: string
    forEsrvcId: string
  }
  singleSubmission: {
    label: string
    paymentsBefore: string
    paymentsLink: string
    paymentsAfter: string
  }
  authToggle: {
    label: string
    description: string
  }
  whitelist: {
    title: string
    description: string
    templateLink: string
    invalidHeader: string
  }
  submitterIdCollection: {
    toggleLabel: string
    addNricField: string
    convert: string
    learnMore: string
    stopCollecting: string
    makeTheSwitch: string
    closeFormToConvert: string
    loginFieldsLockAuth: string
    removeIdentityFieldsFirst: string
    autoConvertNotice: string
    otherFormsAutoConvertNotice: string
    preview: {
      howYouCollect: string
      automationWarning: string
      checkFullChanges: string
      responsesUnchanged: string
    }
    singpass: SubmitterIdCollectionLoginStrings
    corppass: SubmitterIdCollectionLoginStrings
  }
}

export interface SettingsTabsStrings {
  navLabels: { emails: string; multiLanguage: string }
  newBadge: string
  multiLanguage: string
}

export interface SecretKeyModalStrings {
  fieldLabel: string
  uploadFromFileAriaLabel: string
  validation: {
    required: string
    invalidSecretKey: string
  }
  placeholder: {
    dragging: string
    default: string
  }
  ackLabel: string
  activation: {
    modalTitle: string
    submitButton: string
  }
  whitelistCsv: {
    modalTitle: string
    submitButton: string
    downloadSuccess: string
    decryptError: string
  }
}

export interface SecretKeyVerificationStrings {
  errors: {
    invalidFile: string
    invalidKey: string
  }
}

export interface SettingsMutationsStrings {
  missingFormId: string
  formStatus: {
    openStorageMode: string
    open: string
    closed: string
  }
  multiLang: {
    enabled: string
    disabled: string
  }
  supportedLanguages: {
    selectable: string
    hidden: string
  }
  saveDraft: {
    enabled: string
    disabled: string
  }
  captcha: {
    enabled: string
    disabled: string
  }
  issueNotification: {
    enabled: string
    disabled: string
  }
  emailJson: {
    enabled: string
    disabled: string
  }
  formTitleUpdated: string
  inactiveMessageUpdated: string
  emailsUpdated: string
  esrvcIdUpdated: string
  authType: {
    enabled: string
    disabled: string
    updated: string
  }
  submitterId: {
    enabled: string
    disabled: string
  }
  singleSubmission: {
    enabled: string
    disabled: string
  }
  whitelist: {
    uploaded: string
    removed: string
  }
  webhookUrl: {
    updated: string
    removed: string
  }
  webhookRetries: {
    enabled: string
    disabled: string
  }
  businessInfoUpdated: string
  gstUpdated: string
}

export interface Settings {
  general: General
  singpass: SingpassSettingsStrings
  tabs: SettingsTabsStrings
  secretKeyModal: SecretKeyModalStrings
  secretKeyVerification: SecretKeyVerificationStrings
  mutations: SettingsMutationsStrings
  emailNotifications: EmailNotifications
  webhooks: Webhooks
  payments: Payments
  multiLanguage: MultiLanguage
}
