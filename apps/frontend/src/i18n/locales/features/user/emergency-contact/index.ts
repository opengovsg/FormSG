export * from './en-sg'

export interface EmergencyContact {
  toast: {
    added: string
  }
  modal: {
    header: string
    description: string
  }
  contactNumber: {
    label: string
    errors: {
      invalid: string
    }
  }
  verification: {
    label: string
    description: string
    errors: {
      required: string
      invalid: string
    }
  }
}
