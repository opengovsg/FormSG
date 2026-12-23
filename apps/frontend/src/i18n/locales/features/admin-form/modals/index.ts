export * from './en-sg'

export interface Modals {
  deleteField: {
    title: string
    description: {
      field: string
      logic: string
      payment: string
    }
    confirmButtonText: string
  }
  unsavedChanges: {
    title: string
    description: string
    confirmButtonText: string
    cancelButtonText: string
  }
  dirty: {
    cancelButtonText: string
  }
  emailModeMigration: {
    title: string
  }
  magicFormBuilder: {
    promptMaxLengthError: string
    promptRequiredError: string
    acceptDeny: {
      fieldsSaved: string
      keepThem: string
      acceptButton: string
      denyButton: string
    }
    smallButton: {
      tooltip: string
    }
    promptModal: {
      header: string
      inspiration: string
      textIdeas: {
        employeeSatisfaction: {
          label: string
          prompt: string
        }
        eventRegistration: {
          label: string
          prompt: string
        }
        grantApplications: {
          label: string
          prompt: string
        }
        feedbackCollection: {
          label: string
          prompt: string
        }
      }
      textPlaceholder: string
      textLabel: string
      pdfRequired: string
      pdfLabel: string
      tabText: string
      tabPdf: string
      pdfTooManyPages: string
      pdfConversionFailed: string
      createButton: string
      cancelButton: string
      fileConstraintsText: string
    }
  }
  formOrigin: {
    description: string
  }
}
