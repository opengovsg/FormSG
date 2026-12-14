import { type HasTitle } from '..'

export * from './en-sg'

export interface General extends HasTitle {
  status: {
    loadFailed: string
    saveFailed: string
    retry: string
    fixWorkflow: string
    fixSettings: string
    supplySingpassEServiceId: string
    supplyStepEServiceIds: string
    description: {
      prefix: string
      suffix: string
      open: string
      closed: string
    }
    ariaLabel: string
    incompleteWorkflowModal: {
      title: string
      description: string
      confirm: string
      cancel: string
    }
  }
  limit: {
    label: string
    input: {
      label: string
      description: string
    }
    toast: {
      successStorageMode: string
      successMrf: string
      successRemoved: string
    }
    limitLessThanCurrent: string
  }
  expiry: {
    label: string
    input: {
      label: string
      timeLabel: string
      description: string
    }
    toast: {
      success: string
      successRemoved: string
    }
    dateInThePast: string
    invalidTime: string
  }
  customisation: {
    closedFormMessage: string
  }
  saveDraft: {
    label: string
    description: string
  }
  captcha: {
    label: string
    description: string
  }
  issueNotifications: {
    label: string
    description: string
  }
  singpass: {
    mrfFirstStep: string
  }
}
