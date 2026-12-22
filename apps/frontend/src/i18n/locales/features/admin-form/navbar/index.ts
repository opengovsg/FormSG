export * from './en-sg'

export interface Navbar {
  tabs: {
    create: string
    settings: string
    results: string
    routing: string
  }
  manageCollaborators: string
  previewForm: string
  formActions: string
  formStatus: {
    tooltip: string
  }
  shareBtn: {
    text: string
    textMobile: string
    tooltip: string
  }
}
