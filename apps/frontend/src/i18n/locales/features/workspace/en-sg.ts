import { enSG as header } from './header'
import { enSG as modals } from './modals'
import { enSG as sideMenu } from './side-menu'
import { Workspace } from '.'

export const enSG: Workspace = {
  backendErrors: {
    unexpected: 'Something went wrong. Please try again.',
    deleteFailed:
      'Sorry something went wrong, we are unable to delete the workspace',
    moveFormsFailed:
      'Sorry something went wrong, we are unable to move the forms to another workspace',
    renameFailed:
      'Sorry something went wrong, we are unable to update the workspace title',
  },
  common: {
    createForm: 'Create form',
  },
  empty: {
    default: {
      title: "You don't have any forms yet",
      subText: 'Get started by creating a new form',
    },
    new: {
      title: "You don't have any forms in this folder yet",
      subText: 'Organise your forms by grouping them into folders',
    },
  },
  search: {
    placeholder: 'Search by title',
    aria: {
      filter: 'Filter forms',
      expand: 'Expand search bar',
      reset: 'Close and reset search bar',
    },
    noneFound: {
      title: 'No forms found',
      subText: 'Try another search or remove filters',
    },
    legacyFilterLabel: 'Legacy forms',
  },
  actions: {
    preview: 'Preview',
    duplicate: 'Duplicate',
    share: 'Share form',
    admins: 'Manage collaborators',
    move: 'Move to folder',
  },
  skeleton: {
    title: 'Loading title... Loading title...',
    metadata: 'Also loading metadata...',
  },
  feedback: {
    ease: {
      building: 'How easy was it to build your form?',
      publishing: 'How easy was it to publish your form?',
      workflow: 'How easy was it to set up your workflow?',
      responses: 'How easy was it to access your form’s responses?',
    },
    rating: {
      prompt: 'How is your experience using FormSG?',
      fieldTitle: 'Rate your experience',
    },
    comment: {
      pairedLabel: 'Tell us more',
      label: {
        low: 'What went wrong?',
        mid: 'What could we improve?',
        high: 'What did you enjoy most?',
      },
      placeholder: 'Tell us more...',
      aria: {
        close: 'close feedback box',
      },
    },
    toast: {
      success: 'Thank you for your feedback!',
      submitError: 'Your feedback could not be saved. Please try again.',
    },
  },
  toasts: {
    formDeleted: 'The form has been successfully deleted.',
    folderCreated: 'New folder created.',
    formMoved: 'Your form was moved to {folderName}',
    folderRenamed: 'Your folder has been renamed',
    folderDeleted: 'Your folder has been deleted',
    formRemovedFromFolder: 'Your form has been removed from the folder',
  },
  workspacePage: {
    defaultTitle: 'All forms',
  },
  sideMenu,
  header,
  modals,
}
