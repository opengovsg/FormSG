import { type HasTitle } from '..'

export * from './en-sg'

export interface EmailNotifications extends HasTitle {
  groups: {
    completion: string
    confirmation: string
    payment: string
  }
  settingsLabel: string
  loadError: string
  previewButton: string
  previewTitle: string
  previewBlocked: string
  acknowledgementOff: string
  pdfPopupBlocked: string
  pdfOpenFailed: string
  previewEmpty: string
  describeConfirmationStep: string
  describeConfirmationResponse: string
  describePaymentReceipt: string
  recipients: string
  completionRecipients: string
  retryRecipients: string
  sendConfirmation: string
  invalidSender: string
  saveError: string
  header: {
    closeFormFirst: string
    noEmailsForPaymentForms: string
  }
  section: {
    mrf: {
      selectRecipientWorkflow: string
      selectRecipientNoWorkflow: string
      respondents: {
        step1: {
          label: string
          placeholder: string
        }
        stepN: {
          label: {
            overall: string
            each: string
          }
          placeholder: string
        }
        others: {
          label: string
          description: string
          tooltipText: string
        }
      }
    }
    regular: {
      label: string
      info: string
      description: string
      statusTrackerInfo: string
      statusTrackerDescription: string
    }
  }
}
