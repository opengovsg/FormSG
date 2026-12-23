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
    acceptDeny: {
      fieldsSaved: 'The created fields have been saved.',
      keepThem: 'Keep them?',
      acceptButton: 'Yes, keep them',
      denyButton: 'No, delete them',
    },
    smallButton: {
      tooltip: 'Create fields with AI',
    },
    promptModal: {
      header: 'Create fields with AI',
      inspiration: 'Need inspiration? Try one of these:',
      textIdeas: {
        employeeSatisfaction: {
          label: 'Employee satisfaction',
          prompt:
            'employee feedback on workplace satisfaction, including fields on overall job satisfaction, suggestions for improvement and comments on company culture.',
        },
        eventRegistration: {
          label: 'Event registration',
          prompt:
            'registrations for an event, including sections for personal details, event details and acknowledgement to terms and conditions.',
        },
        grantApplications: {
          label: 'Grant applications',
          prompt:
            'applications for government grants from business entities, incorporating sections for project details, budget breakdown and applicant qualifications.',
        },
        feedbackCollection: {
          label: 'Feedback collection',
          prompt:
            'feedback including rating scales for service quality satisfaction, justification for rating, specific feedback on what is good and what is bad and potential suggestions for improvement.',
        },
      },
      textPlaceholder:
        'Describe your form, including fields and sections to create',
      textLabel: 'I want to create a form that collects...',
      pdfRequired: 'Please upload a pdf file',
      pdfLabel: 'Create a form based on this pdf',
      tabText: 'Text',
      tabPdf: 'Pdf',
      pdfTooManyPages:
        'Your pdf file must have less than or equal {{maxPages}} pages.',
      pdfConversionFailed: 'Failed to convert PDF file to images.',
      createButton: 'Create fields',
      cancelButton: 'Cancel',
      fileConstraintsText:
        'Files should not be more than {{maxPages}} pages long.',
    },
  },
  formOrigin: {
    description: 'Help us measure how many paper forms have moved to FormSG.',
  },
}
