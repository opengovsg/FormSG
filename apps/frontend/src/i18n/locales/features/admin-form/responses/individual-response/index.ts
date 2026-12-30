export * from './en-sg'

export interface ResponsesIndividualResponse {
  secretKeyVerification: {
    ctaText: string
    label: string
  }
  downloadAttachmentsAsZip: string
  attachmentDownloadToast: {
    single: string
    zip: string
  }
  responseLinkLabel: string
  responseIdLabel: string
  timestampLabel: string
  printAriaLabel: string
  previousResponse: string
  nextResponse: string
  statusTrackingLinkLabel: string
  responsesTab: string
  activityTab: string
  workflowActions: {
    whoIsNotifiedLabel: string
    whoIsNotifiedNone: string
    stopButton: string
    remindButton: string
    remarks: {
      label: string
      tooLong: string
    }
    reminderModal: {
      title: string
      description: string
      confirm: string
    }
    activityLog: {
      title: string
      stepNumber: string
      stepNameLabel: string
      submitted: string
      stepSubmitted: string
      stepApproved: string
      stepRejected: string
      assigneeAdded: string
      reminderTriggered: string
      stopped: string
      notificationRecipients: string
      sentBack: string
      fixStep: string
      nextStepRecipients: string
      sentBackRecipients: string
      sentBackTarget: string
      addedAssignees: string
      reminderRecipients: string
      formAdmin: string
      remarks: string
    }
    reassignButton: string
    sendBackButton: string
    sendBackWebhookUnsupported: string
    fixingStep: string
    addAssigneeModal: {
      currentlyAssignedLabel: string
      noCurrentAssignees: string
      title: string
      description: string
      label: string
      requiredEmail: string
      invalidEmail: string
      alreadyAssigned: string
      confirm: string
      toastSuccess: string
    }
    stopModal: {
      title: string
      description: string
      label: string
      confirm: string
      toastSuccess: string
    }
    sendBackModal: {
      recipientsLabel: string
      title: string
      description: string
      stepLabel: string
      stepOneEmailLabel: string
      stepOneEmailDescription: string
      remarksDescription: string
      plumberWarning: string
      descriptionWithChoices: string
      routeLabel: string
      redoConsequence: string
      fixStepConsequence: string
      keepFilledLabel: string
      keepConsequence: string
      clearConsequence: string
      clearCorrectionConsequence: string
      confirm: string
      toastSuccess: string
      fixStepToastSuccess: string
    }
  }
  paymentSection: {
    paymentStatusLabel: {
      partiallyRefunded: string
      fullyRefunded: string
      disputed: string
    }
    tooltipLabel: string
    paymentDataItemPdfDownloadLabel: string
  }
  decryptedAttachment: {
    aria: string
  }
}
