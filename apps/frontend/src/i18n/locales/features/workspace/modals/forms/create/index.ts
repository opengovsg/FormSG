export * from './en-sg'

export interface CreateFormModal {
  title: {
    setup: string
    duplicate: string
  }
  errors: {
    responseMode: {
      invalid: string
    }
    useWizardWithinContext: string
    noSingpassInMrf: string
  }
  details: {
    name: {
      label: string
      message: string
    }
    create: string
    next: string
  }
  // Copy for the legacy (storage-mode) setup screen, reached only by
  // duplicating a form that needs payments.
  legacy: {
    title: string
    description: string
  }
  origin: {
    question: string
    options: {
      digitalNew: string
      digitalExisting: string
      paper: string
    }
    errors: {
      required: string
    }
    cta: {
      next: string
      back: string
    }
  }
  secretKey: {
    title: string
    message: {
      preamble1: string
      preamble2: {
        prefix: string
        warning: string
      }
    }
    tooltip: {
      copyKey: string
      copied: string
    }
    download: string
    declaration: {
      text: string
      aria: string
    }
    confirm: string
    email: {
      filename: string
      subject: string
      body: string
    }
    warning: {
      beforeUnload: string
      popState: string
    }
    mailSecretKey: {
      aria: string
    }
  }
  emailFormRecipient: {
    placeholder: string
  }
  emailModeFeedback: {
    header: string
    description: string
    question: {
      title: string
      options: {
        sensitiveHigh: string
      }
    }
    next: string
  }
  emailModeCreation: {
    header: string
    formName: {
      label: string
    }
    notifications: {
      label: string
      description: string
    }
    create: string
  }
}
