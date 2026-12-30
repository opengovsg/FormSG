export * from './en-sg'

type FieldKindMessages = {
  header: string
  image: string
  paragraph: string
  field: string
}

interface Toast<Success = string> {
  success: Success
  error: string
}

export interface Toasts {
  modifyForbidden: string
  field: {
    delete: Toast<FieldKindMessages & { payment: string }>
    create: Toast<FieldKindMessages>
    update: Toast<FieldKindMessages> & {
      optionsAndEmailsSaved: string
    }
    duplicate: Toast<FieldKindMessages> & {
      successButNoLogic: FieldKindMessages
      attachmentLimitExceeded: string
    }
  }
  emailModeMigration: Toast
  respondentCopy: {
    enabled: string
    disabled: string
  }
  form: {
    retrieval: {
      error: string
    }
  }
  statusTracker: {
    enabled: string
    disabled: string
  }
}
