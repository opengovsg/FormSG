export interface SecretKeyVerificationInput {
  errors: {
    required: string
    unexpectedFormMode: string
    invalidKey: string
    invalidFile: string
  }
  dropzone: {
    active: string
    idle: string
  }
  uploadAriaLabel: string
  label: string
  guideLink: string
}

export * from './en-sg'
