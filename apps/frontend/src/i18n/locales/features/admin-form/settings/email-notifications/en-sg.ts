export const enSG = {
  title: 'Email notifications',
  groups: {
    completion: 'Completion emails',
    confirmation: 'Acknowledgement emails',
    payment: 'Payment receipts',
  },
  settingsLabel: 'Email settings',
  loadError:
    'Email settings could not be loaded. Refresh the page to try again.',
  previewButton: 'Preview emails',
  previewTitle: 'Email preview',
  previewBlocked: 'The preview could not open. Allow pop-ups and try again.',
  acknowledgementOff: 'Acknowledgement emails are off for this field.',
  pdfPopupBlocked: 'Allow pop-ups, then select the attachment again.',
  pdfOpenFailed:
    'The sample PDF could not be opened. Select the attachment to try again.',
  previewEmpty: 'This form has no emails configured to send.',
  describeConfirmationStep:
    'Choose which Email fields send an acknowledgement when their workflow step is submitted.',
  describeConfirmationResponse:
    'Choose which Email fields send an acknowledgement when a response is submitted.',
  describePaymentReceipt:
    'When payment succeeds, FormSG sends a receipt to the address entered at payment.',
  recipients: 'Recipients',
  completionRecipients: 'Completion email recipients',
  retryRecipients: 'Retry saving recipients',
  sendConfirmation: 'Send acknowledgement email',
  invalidSender: 'Remove the colon from the sender name.',
  saveError: 'Could not save your changes. Try saving again.',
  header: {
    closeFormFirst:
      'To change email recipients, close your form to new responses.',
    noEmailsForPaymentForms: `Email notifications for payment forms are not available in FormSG. You can configure them using [Plumber]({url}).`,
  },
  section: {
    mrf: {
      selectRecipientNoWorkflow:
        'Select who to notify when a response has been submitted',
      selectRecipientWorkflow:
        'Select who to notify when the workflow is complete',
      respondents: {
        step1: {
          label: 'An email address collected from an Email field',
          placeholder: 'Select an Email field from your form.',
        },
        others: {
          label: 'Any email addresses you choose',
          tooltipText:
            "Include the admin's email to notify them whenever a response is submitted",
          description: 'Separate multiple emails with a comma',
        },
        stepN: {
          label: {
            overall: 'People who fill in a workflow step',
            each: 'People in Step {stepNumber}',
          },
          placeholder: 'Select steps from your form',
        },
      },
    },
    regular: {
      label: 'Notifications for new responses',
      info: 'Allow people to receive a copy of their submission',
      description: 'Separate multiple emails with a comma',
      statusTrackerInfo: 'Allow people to track their submission status',
      statusTrackerDescription: 'See a sample status tracking page',
    },
  },
}
