export * from './en-sg'

interface CompletionPeekText {
  title: string
  subtitle: string
}

interface CsvColumnText {
  title: string
  explanation: string
  notice: string
}

export interface Workflow {
  aria: {
    deleteWorkflow: string
  }
  title: string
  respondentBlock: {
    editorHeading: string
    noRecipients: string
    moreRecipients: string
    stepRespondent: string
    anyone: string
    select: string
    fieldsToFill: string
    assignedFields: string
    clickToEdit: string
  }
  respondentSource: {
    required: string
  }
  staticRespondent: {
    label: string
    required: string
    placeholder: string
    hint: string
    invalidEmails: string
  }
  activeStep: {
    saveStep: string
  }
  inactiveStep: {
    noFieldsSelected: string
    allFieldsDeleted: string
    fieldDeleted: string
  }
  mutations: {
    stepCreated: string
    stepDeleted: string
    workflowDeleted: string
    stepUpdated: string
  }
  dynamicRespondent: {
    title: string
    required: string
    mustBeEmail: string
    select: string
  }
  conditionalRouting: {
    csvNeededFor: string
    title: string
    addEmailsToOptions: string
    validation: {
      noField: string
      notDropdown: string
    }
    modals: {
      deleteStep: {
        title: string
        description: string
        confirm: string
        cancel: string
        closeFormFirst: string
        deletedFieldsIntro: string
        failed: string
      }
      guidedDeleteWorkflow: {
        pickerTitle: string
        pickerDescription: string
        keepCorppass: string
        chooseEsrvcId: string
        noEsrvcId: string
        keepProvider: string
        keepNone: string
        switchingAlso: string
        thisWillAlso: string
        deleteProviderFields: string
        deleteFields: string
        updateLogic: string
        turnOffSingleSubmission: string
        turnOffWhitelist: string
      }
      deleteWorkflow: {
        title: string
        description: string[]
        confirm: string
        cancel: string
      }
      deleteFirstStep: {
        title: string
        description: string[]
        confirm: string
        cancel: string
      }
      closeFormFirst: {
        title: string
        description: string
        confirm: string
        cancel: string
      }
      closeFormFirstToEdit: {
        title: string
        description: string
        confirm: string
        cancel: string
      }
      deleteMapping: {
        title: string
        description: string
        confirm: string
        cancel: string
      }
      addMapping: {
        step1: {
          title: string
          nextButton: string
          download: {
            templateCreated: string
            pleaseDownload: string
            button: string
            howto: {
              title: string
              option: CsvColumnText
              email: CsvColumnText
              imageCaption: string
            }
          }
          carousel: {
            caption1: string
            caption2: string
            caption3: string
            caption4: string
            caption5: string
          }
        }
        step2: {
          title: string
          confirm: string
          description: {
            prefix: string
            csv: string
            suffix: string
          }
        }
        stepReplace: {
          title: string
          confirm: string
          description: {
            info: string
            warning: string
            info1: string
            info2: string
          }
        }
      }
    }
    errors: {
      respondentType: {
        required: string
        invalid: string
      }
      csv: {
        required: string
        addEmailsBeforeSave: string
        mismatchedOptions: string
        missingData: string
        invalidFormat: string
        duplicateOptions: string
        parse: string
      }
    }
  }
  questions: {
    accordionLabel: string
    label: string
    placeholder: string
    autoAddHelperText: string
    stepOneOnlyHelperText: string
    loginFieldsHelperText: string
  }
  stepLogin: {
    title: string
    singpass: string
    corppass: string
    workflowQuestion: string
    formQuestion: string
    noLogin: string
    singpassOption: string
    corppassOption: string
    esrvcIdLabel: string
    esrvcIdPlaceholder: string
    esrvcIdWhitespace: string
    closeFormToEdit: string
    inactiveLabel: string
    summaries: { fields: string }
    historicalResponsesKept: string
    publishErrors: { title: string }
    settings: {
      description: string
      editWorkflow: string
      addStep: string
      closeFormToEdit: string
      saved: string
      saveFailed: string
      confirmSwitchFirst: string
    }
    unassignedNotice: string
    fieldTags: { assignedToStep: string; providerOnly: string }
    saveErrors: {
      restrictionsParsing: string
      restrictionsFailed: string
      stepFailed: string
    }
    restrictions: {
      singleSubmission: string
      whitelistTitle: string
      whitelistDescription: string
      downloadSample: string
      invalidCsvHeader: string
      unreadableCsv: string
      checkingCsv: string
    }
    switchConfirmation: {
      noAuthentication: string
      titleTurnOff: string
      titleSwitch: string
      assignedField: string
      unassignBody: string
      unassignNote: string
      onlyStep: string
      switchingAlso: string
      turningOffAlso: string
      deleteFields: string
      updateLogic: string
      clearRespondent: string
      updateRespondent: string
      affectedRules: string
      deleteNote: string
      cancel: string
      confirmSwitch: string
      confirmTurnOff: string
      confirmDelete: string
    }
  }
  addField: {
    fields: string
    email: string
    dropdown: string
    yesNo: string
    saveFailed: string
  }
  approvals: {
    fieldLabel: string
    heading: string
    approver: string
    notApprover: string
    title: string
    yesNoDeleted: string
    notRequired: string
    toggle: {
      label: string
      description: string
      placeholder: string
    }
    validation: {
      noField: string
      fieldAlreadyUsed: string
      fieldNotAssignedToUser: string
    }
    addStep: string
    complete: {
      prefix: string
      link: string
      suffix: string
    }
  }
  stepName: {
    label: string
    placeholderStepOne: string
    placeholderLaterStep: string
  }
  guidedMode: {
    label: string
  }
  guidedHints: {
    stepName: string
    respondent: string
    approvals: string
  }
  skipGuidance: {
    modal: {
      title: string
      bodyWithSteps: string
      bodyWithoutSteps: string
      confirm: string
      cancel: string
    }
  }
  welcome: {
    header: string
    stepOne: string
    whatNext: string
    cta: string
  }
  intro: {
    header: string
    subheader: string
    cta: string
    guided: string
    manual: string
  }
  guided: {
    continue: string
    back: string
    cancel: string
    done: string
  }
  legacyWebhookEnabledNoMoreSteps: string
  webhookEnabledNoMoreSteps: string
  paymentEnabledNoSteps: string
  completionEmail: {
    title: string
    divider: string
  }
  completionPeek: {
    stepOneDone: CompletionPeekText
    laterStepDone: CompletionPeekText
    emailSetUp: CompletionPeekText
    statusTracking: CompletionPeekText
    guidedSetupFinished: CompletionPeekText
    actions: {
      declineAnotherStep: string
      addAnotherStep: string
      continue: string
      finish: string
    }
  }
}
