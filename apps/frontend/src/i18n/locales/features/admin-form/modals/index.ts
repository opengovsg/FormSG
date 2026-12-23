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
  }
  formOrigin: {
    description: string
  }
}
