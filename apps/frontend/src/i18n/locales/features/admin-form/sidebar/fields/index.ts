export * from './en-sg'

export interface Fields {
  loginIdentity: {
    sectionLabel: string
    corppassPanelInfo: string
    loginMissing: string
    setup: {
      title: string
      chooseField: string
      settings: string
      workflow: string
      settingsAction: string
      workflowAction: string
      manualSetup: string
      manualSetupAction: string
      pickerTitle: string
      selectStep: string
      selectionRequired: string
      stepOption: string
      addStep: string
      newStepAction: string
      saveStep: string
      finishDraft: string
      webhookBlocked: string
      refreshFailed: string
      setupUnavailable: string
      workflowAlreadyExists: string
      deletedStep: string
    }
    // Keyed by login, since Singpass adds one field and Corppass two.
    convertedToast: {
      singpass: string
      corppass: string
    }
    fieldLimit: string
    details: {
      uinfin: string
      uen: string
      uid: string
    }
  }
  builder: {
    title: string
    createField: string
    addFields: string
    searchPlaceholder: string
    tabs: {
      basic: string
      myInfo: string
      corppass: string
      payments: string
    }
    image: string
    statement: string
    section: string
    attachment: string
    checkbox: string
    date: string
    decimal: string
    dropdown: string
    countryRegion: string
    email: string
    homeNumber: string
    mobileNumber: string
    longText: string
    nik: string
    number: string
    radio: string
    rating: string
    shortAnswer: string
    table: string
    yesNo: string
    children: string
  }
  builderAndDesignContent: {
    webhookEnabledWarning: string
  }
  builderAndDesignPlaceholder: {
    dropFieldHere: string
  }
  emptyFormPlaceholder: {
    dropFieldHere: string
    tapToAddField: string
    dragFromBuilderToStart: string
  }
  fieldRowContainer: {
    hiddenByLogicTooltip: string
  }
  commonFieldComponents: {
    title: string
    description: string
    required: string
    noCharactersAllowed: string
    charactersAllowedPlaceholder: string
  }
  radio: {
    options: {
      title: string
      placeholder: string
    }
    duplicateOptionsError: string
    otherInvalidInputError: string
  }
  checkbox: {
    selectionLimit: {
      label: string
      description: string
      minimum: string
      maximum: string
    }
    error: {
      selectionLimitRequired: string
      min: string
      max: string
      minLargerThanMax: string
      maxLessThanMin: string
      moreThanNumOptions: string
    }
  }
  dropdown: {
    conditionalRoutingWarning: string
    tables: {
      title: string
      description: string
      saveFirst: string
      usedForRouting: string
      loading: string
      loadError: string
      choose: string
      change: string
      stop: string
      readOnly: string
      tableLabel: string
      columnLabel: string
      setUpByLabel: string
      refreshedAtLabel: string
      tableName: string
      hidden: string
      keepsList: string
      missingInLogic: string
      problems: {
        empty: string
        tooMany: string
        tooLong: string
        personal: string
        access: string
        column: string
        missing: string
        unknown: string
      }
      modal: {
        description: string
        loadingTables: string
        loadingColumns: string
        tablesError: string
        columnsError: string
        noTables: string
        tablePlaceholder: string
        columnPlaceholder: string
        columnDescription: string
        warning: string
        accept: string
        personalWarning: string
        acceptPersonal: string
        save: string
        tableRequired: string
        columnRequired: string
        acceptRequired: string
        empty: string
        tooMany: string
        tooLong: string
        noAccess: string
        changed: string
        saveError: string
      }
      saveSuccess: string
      stopModal: {
        title: string
        description: string
      }
      stopSuccess: string
      stopError: string
      stillUsed: string
    }
  }
  paragraph: string
  section: {
    heading: string
  }
  rating: {
    numOfSteps: string
    shape: string
    shapes: {
      Heart: string
      Star: string
    }
  }
  email: {
    otpVerification: {
      title: string
      description: string
    }
    restrictEmailDomains: {
      title: string
      inputLabel: string
      placeholder: string
      error: {
        duplicate: string
        empty: string
        invalid: string
      }
    }
    emailConfirmation: {
      title: string
      description: string
      subject: {
        title: string
        placeholder: string
      }
      senderName: {
        title: string
        placeholder: string
      }
      content: {
        title: string
        placeholder: string
      }
      includeResponse: string
      includePdfResponseWarning: string
      includePdfResponseOnWarning: string
      includeResponseDescription: string
    }
  }
  mobileNo: {
    otpVerification: {
      title: string
      description: string
      smsUsed: string
      thresholdWarning: string
      contact: string
    }
    allowInternationalNumber: string
  }
  date: {
    dateValidation: {
      title: string
      NoPast: string
      NoFuture: string
      Custom: string
      atLeastOneDateError: string
      validDateError: string
      maxMinError: string
    }
    customiseAvailableDays: {
      title: string
      requiredError: string
      noAvailableDaysError: string
    }
  }
  imageAttachment: {
    title: string
    requiredError: string
  }
  table: {
    minimumRows: string
    maximumRows: string
    allowAddMoreRows: string
    error: {
      minRow: string
      maxRow: string
      maxRowGreaterThanMin: string
    }
    column: string
    columnType: string
    ariaLabelDelete: string
    addColumn: string
  }
  shortText: {
    prefill: {
      label: string
      description: string
      fieldIdPlaceholder: string
      copyFieldIdAriaLabel: string
      lock: {
        label: string
        description: string
      }
    }
  }
  number: {
    validation: string
    minValue: string
    maxValue: string
    maxValueGreaterThanMin: string
    fieldRestriction: {
      title: string
      lengthRestriction: string
      Length: string
      Range: string
    }
    error: {
      validationType: string
      numOfCharacter: string
      validDecimal: string
      validNumber: string
      min: string
      max: string
      rangeValue: string
      minRangeValue: string
      maxRangeValue: string
    }
  }
  attachment: {
    info: string
    maximumSize: string
    maximumSizeMultiple: string
    allowMultiple: string
    restrictFileTypes: {
      title: string
      inputLabel: string
      selectPlaceholder: string
      all: string
      categoriesHeading: string
      extensionsHeading: string
      noResults: string
      categories: {
        audio: string
        document: string
        image: string
        pdf: string
        presentation: string
        spreadsheet: string
        video: string
      }
      error: {
        empty: string
      }
    }
    error: {
      exceedSize: string
    }
  }
  fieldListOption: {
    useForApprovals: string
  }
  myInfoPreview: {
    dataSource: string
    verifiedFor: string
    singaporeans: string
    permanentResidents: string
    foreignersWithSingpass: string
    fieldDetails: string
    children: {
      collectChildData: string
      allowMultiple: string
    }
  }
  myInfoPanel: {
    sections: {
      personal: string
      contact: string
      particulars: string
      familyMarriage: string
      familyChildren: string
    }
    singpassDisabledBefore: string
    singpassDisabledSettings: string
    singpassDisabledAfter: string
    learnMore: string
  }
  fixedPaymentAmountField: {
    label: string
    description: string
    invoiceWarning: string
  }
  paymentsInputPanel: {
    paymentType: {
      label: string
      placeholder: string
      options: {
        products: {
          label: string
          description: string
        }
        variable: {
          label: string
          description: string
        }
        fixed: {
          label: string
          description: string
        }
      }
    }
    multiProduct: {
      label: string
    }
    productServiceName: {
      label: string
      description: string
      required: string
    }
    description: {
      label: string
    }
    saveField: string
    disabled: {
      legacyOnly: string
      mrfWorkflowSteps: string
      mrfEmailNotifications: string
      stripeNotConnectedBefore: string
      stripeNotConnectedSettings: string
      stripeNotConnectedAfter: string
    }
  }
  productItem: {
    table: {
      amount: string
      quantityLimit: string
      quantityRange: string
    }
  }
  productModal: {
    header: {
      edit: string
      add: string
    }
    name: {
      label: string
      description: string
      required: string
    }
    description: {
      label: string
    }
    amount: {
      label: string
      includingGst: string
    }
    quantityLimit: {
      label: string
      description: string
    }
    minQuantity: {
      label: string
      required: string
    }
    maxQuantity: {
      label: string
      required: string
    }
    validation: {
      greaterThanZero: string
      smallerThanMax: string
      greaterThanMin: string
      amountRange: string
      minAmount: string
      maxAmount: string
      qtyLimitExceedsMax: string
      maxQuantityForAmount: string
    }
    cancel: string
    save: string
    saving: string
  }
  productServiceBox: {
    label: string
    emptyState: string
    add: string
  }
  variablePaymentAmountField: {
    label: string
    description: string
    minAmount: {
      label: string
      error: string
    }
    maxAmount: {
      label: string
      error: string
    }
  }
}
