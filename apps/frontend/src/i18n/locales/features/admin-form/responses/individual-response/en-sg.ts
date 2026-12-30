import { ResponsesIndividualResponse } from '.'

export const enSG: ResponsesIndividualResponse = {
  secretKeyVerification: {
    ctaText: 'Unlock responses',
    label: 'Enter or upload Secret Key',
  },
  downloadAttachmentsAsZip:
    'Download {attachmentSize, plural, =1 {# attachment} other {# attachments}} as .zip',
  attachmentDownloadToast: {
    single: 'Successfully downloaded attachment {fileName}',
    zip: '{count, plural, =1 {Successfully downloaded {count} attachment as .zip} other {Successfully downloaded {count} attachments as .zip}}',
  },
  responseLinkLabel: 'Response link',
  responseIdLabel: 'Response ID',
  timestampLabel: 'Timestamp',
  printAriaLabel: 'Print',
  previousResponse: 'Previous response',
  nextResponse: 'Next response',
  statusTrackingLinkLabel: 'View',
  responsesTab: 'Responses',
  activityTab: 'Activity log',
  workflowActions: {
    whoIsNotifiedLabel: 'Who will be notified',
    whoIsNotifiedNone: 'No one will be notified.',
    stopButton: 'Stop',
    remindButton: 'Remind',
    remarks: {
      label: 'Remarks',
      tooLong: 'Remarks must be {max} characters or fewer',
    },
    reminderModal: {
      title: 'Send a reminder',
      description: 'Remind the people who need to respond.',
      confirm: 'Send reminder',
    },
    activityLog: {
      title: 'Activity log',
      stepNumber: 'Step {stepNumber}',
      stepNameLabel: ' ({name})',
      submitted: '{step} submitted',
      stepSubmitted: '{step}{stepName} submitted',
      stepApproved: '{step}{stepName} approved',
      stepRejected: '{step}{stepName} rejected',
      assigneeAdded: 'Assignee added to {step}{stepName}',
      reminderTriggered: 'Reminder requested for {step}{stepName}',
      stopped: 'Response stopped',
      notificationRecipients: 'Notification recipients',
      sentBack: 'Sent back (redo later steps)',
      fixStep: 'Sent back (return straight back)',
      nextStepRecipients: 'Next step: {step}{stepName} · Assigned to',
      sentBackRecipients: 'Sent back to {step}{stepName} · Assigned to',
      sentBackTarget: 'Sent back to {step}{stepName}',
      addedAssignees: 'Added assignees',
      reminderRecipients: 'Reminder recipients',
      formAdmin: '(Form admin)',
      remarks: 'Remarks',
    },
    reassignButton: 'Reassign',
    sendBackButton: 'Send back',
    sendBackWebhookUnsupported:
      'Not available yet for forms with a webhook. Contact us to request it.',
    fixingStep:
      'Step {stepNumber} is being fixed. The response returns to Step {returnStepNumber} once it is submitted.',
    addAssigneeModal: {
      title: 'Assign new people to this step',
      description:
        'We’ll email them a link to complete this step. People already assigned to this step can still respond.',
      label: 'Email addresses of new people',
      currentlyAssignedLabel: 'Currently assigned to {stepName}',
      noCurrentAssignees: 'No one is currently assigned to this step.',
      requiredEmail: 'Enter at least one email address',
      invalidEmail: 'Enter a valid email',
      alreadyAssigned:
        '{emails} {count, plural, one {is} other {are}} already assigned to this step.',
      confirm: 'Assign new people',
      toastSuccess:
        '{count, plural, one {The new person can} other {The new people can}} now respond to this step.',
    },
    stopModal: {
      title: 'Stop this workflow',
      description:
        'No one will be able to respond to any more steps. You can still view and download responses already submitted.',
      label: 'Email addresses of who to notify',
      confirm: 'Stop workflow',
      toastSuccess: 'The workflow was successfully stopped.',
    },
    sendBackModal: {
      title: 'Send back to an earlier step',
      description:
        'We’ll email the people on that step a new link to amend their answers. Answers given so far stay filled in. Every step after it will need to be completed again.',
      stepLabel: 'Send back to',
      recipientsLabel: 'People in {stepName}',
      stepOneEmailLabel: 'Email address of who fills in Step 1',
      stepOneEmailDescription:
        'Step 1 has no set recipient, so we’ll email the new link to this email address.',
      remarksDescription: 'Tell them what they need to fix.',
      plumberWarning:
        'This form sends Plumber another webhook for each step completed again. Your pipes may not run as expected.',
      descriptionWithChoices:
        'We’ll email the people on that step a new link to amend their answers.',
      routeLabel: 'What happens after the correction?',
      redoConsequence: 'Redo every step after {stepName}.',
      fixStepConsequence: 'Return to {currentStep} once {targetStep} is done.',
      keepFilledLabel: 'What happens to existing answers?',
      keepConsequence: 'Keep all existing answers.',
      clearConsequence: 'Clear answers from {stepName} onward.',
      clearCorrectionConsequence: 'Clear only {stepName}’s fields.',
      confirm: 'Send back',
      toastSuccess: 'The response was sent back to Step {stepNumber}.',
      fixStepToastSuccess:
        'The response was sent back to Step {stepNumber}. It returns to the current step once fixed.',
    },
  },
  paymentSection: {
    paymentStatusLabel: {
      partiallyRefunded: 'Partially refunded',
      fullyRefunded: 'Fully refunded',
      disputed: 'Disputed',
    },
    tooltipLabel: `This is when money collected gets deposited into your bank account.
        Depending on payment method, payouts happen 1 - 3 working days after a respondent makes payment.`,
    paymentDataItemPdfDownloadLabel: 'Download as PDF',
  },
  decryptedAttachment: {
    aria: 'Download {fileName}',
  },
}
