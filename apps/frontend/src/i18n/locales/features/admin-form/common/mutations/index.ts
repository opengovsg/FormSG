export * from './en-sg'

export interface CommonMutations {
  collaborator: {
    unableToAddOrEdit: string
    sorryErrorOccurred: string
    errorAdding: string
    errorUpdating: string
    errorRemoving: string
    errorRemovingSelf: string
    errorTransferringOwnership: string
    errorGeneric: string
    notWhitelisted: string
    unexpectedError422: string
    updated: string
    added: string
    removed: string
    newOwner: string
    removedSelf: string
    collaboratorNotFound: string
  }
  formPage: {
    headerAndInstructionsUpdated: string
  }
  endPage: {
    updated: string
  }
  payments: {
    updated: string
  }
  paymentsProduct: {
    updated: string
  }
  feedback: {
    downloadStarted: string
  }
  issues: {
    downloadStarted: string
  }
  reminder: {
    sent: string
  }
}
