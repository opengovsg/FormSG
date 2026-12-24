export const featureFlags = {
  adminFeedbackEaseOfUse: 'admin-feedback-ease-of-use' as const,
  turnstile: 'turnstile' as const,
  chartsMaxResponseCount: 'charts-max-response-count' as const,
  mrfWebhooksV4: 'mrf-webhooks-v4' as const,
  adminEmailPdf: 'admin-email-pdf' as const,
  ddSampleRateAdmin: 'dd-sample-rate-admin' as const,
  ddSampleRatePublic: 'dd-sample-rate-public' as const,
  enablePaperTrackingSetUpPage: 'enable-paper-tracking-set-up-page' as const,
  mrfPayments: 'mrf-payments' as const,
  workflowActions: 'workflow-actions' as const,
  workflowActionsMenu: 'workflow-actions-menu' as const,
  workflowActionsSendBack: 'workflow-actions-send-back' as const,
  workflowActionsSendBackMisc: 'workflow-actions-send-back-misc' as const,
  workflowActionsSendBackAllowedPlatforms:
    'workflow-actions-send-back-allowed-platforms' as const,
  workflowEmailSourceInput: 'workflow-email-source-input' as const,
  mrfChildren: 'mrf-children' as const,
  storageChildren: 'storage-children' as const,
  isNricFieldEnabled: 'is-nric-field-enabled' as const,
  mrfStepLogin: 'mrf-singpass-all-steps' as const,
  mrfStepLoginKillSwitch: 'mrf-step-login-kill-switch' as const,
  workflowBuilderRedesignAccordion:
    'workflow-builder-redesign-accordion' as const,
  delightfulDashboardToggle: 'delightful-dashboard-toggle' as const,
  delightfulDashboardPagination: 'delightful-dashboard-pagination' as const,
  delightfulDashboardSort: 'delightful-dashboard-sort' as const,
  disableBouncedSubmissionSms: 'disable-bounced-submission-sms' as const,
  keepV4ResponseFormat: 'keep-v4-response-format' as const,
  paymentInfoFormat: 'payment-info-format' as const,
  paymentEmailLookup: 'payment-email-lookup' as const,
  paymentServerConfirmation: 'payment-server-confirmation' as const,
  paymentFormMcc: 'payment-form-mcc' as const,
  settingsIntegrations: 'settings-integrations' as const,
  settingsIntegrationsJson: 'settings-integrations-json' as const,
  attachmentsOneZip: 'attachments-one-zip' as const,
  attachmentsRestrictFileTypes: 'attachments-restrict-file-types' as const,
  attachmentsMultiUpload: 'attachments-multi-upload' as const,
  attachmentsMultiUploadBlockedPlatforms:
    'attachments-multi-upload-blocked-platforms' as const,
  ogpSuiteSso: 'ogp-suite-sso' as const,
  mrfV1AttachmentsSharedBucket: 'mrf-v1-attachments-shared-bucket' as const,
  attachmentsFolderNamePicker: 'attachments-folder-name-picker' as const,
  mrfGuidedMode: 'mrf-guided-mode' as const,
  builderStickySaveBar: 'builder-sticky-save-bar' as const,
}

export enum AdminEmailPdfFeatureValue {
  OFF = 'OFF',
  SIGNATURES_ONLY = 'SIGNATURES_ONLY',
  ON = 'ON',
}

export enum WorkflowActionsSendBackMiscValue {
  OFF = 'OFF',
  FIX_STEP = 'FIX_STEP',
  CLEAR_ANSWERS = 'CLEAR_ANSWERS',
  BOTH = 'BOTH',
}

export const sendBackMiscAllowsFixStep = (value: unknown): boolean =>
  value === WorkflowActionsSendBackMiscValue.FIX_STEP ||
  value === WorkflowActionsSendBackMiscValue.BOTH

export const sendBackMiscAllowsClearAnswers = (value: unknown): boolean =>
  value === WorkflowActionsSendBackMiscValue.CLEAR_ANSWERS ||
  value === WorkflowActionsSendBackMiscValue.BOTH
