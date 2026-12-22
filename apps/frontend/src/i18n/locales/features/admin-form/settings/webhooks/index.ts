import { type HasTitle } from '..'

export * from './en-sg'

export interface Webhooks extends HasTitle {
  integrationsTitle: string
  otherTools: string
  emailJson: { label: string; description: string }
  legacy: { label: string; description: string; saved: string }
  legacyStorageNotice: string
  legacyWorkflowUnsupported: string
  workflowUnsupported: string
  remove: string
  input: {
    label: string
    description: string
    invalidUrl: string
  }
  retry: {
    label: string
    description: string
  }
  error: {
    title: string
    body: string
    button: {
      label: string
      loadingText: string
    }
  }
  tables: {
    title: string
    loading: string
    description: string
    connect: string
    connectAriaLabel: string
    cannotConnect: string
    databaseLabel: string
    connectedByLabel: string
    connectedAtLabel: string
    disconnect: string
    disconnected: string
    tablesNotTold: string
    paymentsConnected: string
    paymentsNotConnected: string
    loadError: string
    tryAgain: string
    disconnectModal: {
      title: string
      description: string
    }
    disconnectSuccess: string
    disconnectError: string
    stillConnected: string
  }
}
