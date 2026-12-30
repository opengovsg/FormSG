export * from './en-sg'

export interface TransferOwnership {
  header: string
  toast: {
    success: string
    error: string
  }
  form: {
    label: string
    description: string
    button: string
  }
  confirmation: {
    transferringTo: string
    loseAccessWarning: string
    button: string
  }
}
