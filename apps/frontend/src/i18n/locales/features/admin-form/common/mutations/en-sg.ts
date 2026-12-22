import { CommonMutations } from '.'

export const enSG: CommonMutations = {
  collaborator: {
    unableToAddOrEdit:
      'The collaborator was unable to be added or edited. Please try again or refresh the page.',
    sorryErrorOccurred:
      'Sorry, an error occurred. Please refresh the page and try again later.',
    errorAdding: 'Error adding collaborator.',
    errorUpdating: 'Error updating collaborator.',
    errorRemoving: 'Error removing collaborator.',
    errorRemovingSelf: 'Error removing self.',
    errorTransferringOwnership: 'Error transfering form ownership.',
    errorGeneric: 'Error.',
    notWhitelisted: '{email} is not part of a whitelisted agency',
    unexpectedError422: 'An unexpected error 422 happened',
    updated: '{email} has been updated to the {role} role',
    added: '{email} has been added as a {role}',
    removed: '{email} has been removed as a collaborator',
    newOwner: '{email} is now the owner of this form',
    removedSelf: 'You have removed yourself as a collaborator from the form.',
    collaboratorNotFound:
      'Collaborator to update does not seem to exist. Refresh and try again.',
  },
  formPage: {
    headerAndInstructionsUpdated:
      'The form header and instructions were updated.',
  },
  endPage: {
    updated: 'The Thank you page was updated.',
  },
  payments: {
    updated: 'The payment was updated.',
  },
  paymentsProduct: {
    updated: 'Payments product was updated.',
  },
  feedback: {
    downloadStarted: 'Form feedback download started',
  },
  issues: {
    downloadStarted: 'Form issues download started',
  },
  reminder: {
    sent: 'Your reminder has been sent.',
  },
}
