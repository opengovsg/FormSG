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
    connectedDescription: string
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
      stillFillsIn: string
      stillFillsInWithoutUpdating: string
    }
    disconnectSuccess: string
    disconnectError: string
    stillConnected: string
  }
  tablesPrefill: {
    title: string
    loading: string
    description: string
    setUp: string
    change: string
    remove: string
    needsSingpass: string
    cannotSetUp: string
    tableLabel: string
    tableName: string
    matchColumnLabel: string
    fieldsLabel: string
    fieldFrom: string
    onSubmitLabel: string
    onSubmit: { add: string; update: string }
    setUpByLabel: string
    setUpAtLabel: string
    hidden: string
    problems: {
      access: string
      matchColumn: string
      missing: string
      unknown: string
      login: string
      update: string
      addsRows: string
    }
    cannotUpdate: {
      payments: string
      olderSingpass: string
      olderSingpassInSteps: string
    }
    loadError: string
    modal: {
      warning: string
      loadingTables: string
      loadingColumns: string
      tablesError: string
      columnsError: string
      noTables: string
      noQuestions: string
      tablePlaceholder: string
      tableGetsResponses: string
      matchColumnDescription: string
      matchColumnPlaceholder: string
      noTextColumns: string
      fieldsTitle: string
      fieldsDescription: string
      fieldPlaceholder: string
      addDescription: string
      updateDescription: string
      updateUnavailable: string
      save: string
      tableRequired: string
      matchColumnRequired: string
      fieldsRequired: string
      noAccess: string
      changed: string
      saveError: string
    }
    saveSuccess: string
    removeModal: {
      title: string
      description: string
      addsRows: string
    }
    removeSuccess: string
    removeError: string
    stillSetUp: string
  }
}
