export const enSG = {
  deleteField: {
    title: 'Delete field',
    description: {
      field:
        'Are you sure you want to delete this field? This action cannot be undone.',
      logic:
        'This field is used in your form logic, so deleting it may cause your logic to stop working correctly. Are you sure you want to delete this field?',
      payment:
        "Are you sure you want to delete payment field? This action can't be undone.",
    },
    confirmButtonText: 'Yes, delete field',
  },
  unsavedChanges: {
    title: 'You have unsaved changes',
    description: 'Are you sure you want to leave? Your changes will be lost.',
    confirmButtonText: 'Yes, discard changes',
    cancelButtonText: 'No, stay on page',
  },
  dirty: {
    cancelButtonText: 'No, return to editing',
  },
  emailModeMigration: {
    title:
      'Your form must first be converted to storage mode. Download your Secret Key to proceed.',
  },
  magicFormBuilder: {
    promptMaxLengthError:
      'Your description cannot be longer than {maxLength} characters. ({currentLength}/{maxLength})',
    promptRequiredError: 'Please enter a description.',
  },
  formOrigin: {
    description: 'Help us measure how many paper forms have moved to FormSG.',
  },
  archivedForm: {
    title: 'This form has been archived',
    description:
      "This form has had no responses for over a year, so we've archived it. You can no longer edit it, collect responses, or view past responses. You can still duplicate it from your dashboard. <supportLink>Contact support</supportLink> for help.",
    cta: 'View form',
    readOnlyBanner:
      'This form has been archived and is read-only. Its fields, logic, workflow and pages can no longer be changed.',
  },
}
