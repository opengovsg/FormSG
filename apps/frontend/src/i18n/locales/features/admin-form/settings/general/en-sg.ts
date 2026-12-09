export const enSG = {
  title: 'General',
  status: {
    loadFailed:
      'Could not load the settings for opening and closing this form.',
    saveFailed: 'Could not change the form status. Please try again.',
    retry: 'Try again',
    fixWorkflow: 'Fix in Workflow',
    fixSettings: 'Fix in Settings',
    supplySingpassEServiceId:
      'Add a valid Corppass e-service ID in the Singpass section before opening your form.',
    supplyStepEServiceIds:
      'Add a valid e-service ID to every Corppass step before opening your form.',
    description: {
      prefix: 'Your form is ',
      suffix: ' to new responses',
      open: 'OPEN',
      closed: 'CLOSED',
    },
    ariaLabel: 'Toggle form status',
    incompleteWorkflowModal: {
      title: 'Finish building your workflow before opening your form.',
      description: "These steps aren't finished yet:",
      confirm: 'Go to workflow',
      cancel: 'Cancel',
    },
  },
  limit: {
    label: 'Set a response limit',
    input: {
      label: 'Maximum number of responses allowed',
      description:
        'Your form will automatically close once it reaches the set limit.',
    },
    toast: {
      successStorageMode:
        'Your form will now automatically close on the {submissionLimit} submission.',
      successMrf:
        'Your form will now automatically close on the {submissionLimit} started workflow.',
      successRemoved: 'The submission limit on your form is removed.',
    },
    limitLessThanCurrent:
      'Submission limit must be greater than current submission count ({currentResponseCount})',
  },
  expiry: {
    label: 'Set a response deadline',
    input: {
      label: 'Deadline date and time',
      timeLabel: 'Deadline time',
      description:
        'Your form will stop accepting responses at the set date and time (SGT) and close shortly after.',
    },
    toast: {
      success: 'Your form will stop accepting responses at {closeAt}.',
      successRemoved: 'The response deadline on your form is removed.',
    },
    dateInThePast: 'Deadline must be in the future',
    invalidTime: 'Please enter a valid time',
  },
  customisation: {
    closedFormMessage: 'Set message for closed form',
  },
  saveDraft: {
    label: 'Enable saving of draft responses',
    description:
      "Respondents can save what they've filled in and continue later on the same browser.",
  },
  captcha: {
    label: 'Enable human verification (reCAPTCHA)',
    description:
      'Respondents may need to complete an image challenge to submit the form.',
  },
  issueNotifications: {
    label: 'Receive email notifications for issues reported by respondents',
    description:
      'You will receive a maximum of one email per form, per day if there are any issues reported.',
  },
  singpass: {
    mrfFirstStep:
      'Only the first step in a workflow will have Singpass authentication enabled.',
  },
}
