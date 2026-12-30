import { Header } from './header'
import { Modals } from './modals'
import { SideMenu } from './side-menu'

export * from './en-sg'

export interface Workspace {
  backendErrors: {
    unexpected: string
    deleteFailed: string
    moveFormsFailed: string
    renameFailed: string
  }
  common: {
    createForm: string
  }
  empty: {
    default: {
      title: string
      subText: string
    }
    new: {
      title: string
      subText: string
    }
  }
  search: {
    placeholder: string
    aria: {
      filter: string
      expand: string
      reset: string
    }
    noneFound: {
      title: string
      subText: string
    }
    // Label for the Legacy filter option (other options render their enum value).
    legacyFilterLabel: string
  }
  actions: {
    preview: string
    duplicate: string
    share: string
    admins: string
    move: string
  }
  skeleton: {
    title: string
    metadata: string
  }
  feedback: {
    ease: {
      building: string
      publishing: string
      workflow: string
      responses: string
    }
    rating: {
      prompt: string
      fieldTitle: string
    }
    comment: {
      pairedLabel: string
      label: {
        low: string
        mid: string
        high: string
      }
      placeholder: string
      aria: {
        close: string
      }
    }
    toast: {
      success: string
      submitError: string
    }
  }
  toasts: {
    formDeleted: string
    folderCreated: string
    formMoved: string
    folderRenamed: string
    folderDeleted: string
    formRemovedFromFolder: string
  }
  workspacePage: {
    defaultTitle: string
  }
  sideMenu: SideMenu
  header: Header
  modals: Modals
}
