export interface Fields {
  address: {
    postalCodeLabel: string
    postalCodePlaceholder: string
    findAddressButton: string
    blockNumberLabel: string
    blockNumberPlaceholder: string
    streetNameLabel: string
    streetNamePlaceholder: string
    buildingNameLabel: string
    unitNumberLabel: string
    levelNumberPlaceholder: string
  }
  yesNo: {
    yes: string
    no: string
    optionSelected: string
    optionUnselected: string
  }
  option: {
    others: string
    otherInvalidInputError: string
    othersResponseAriaLabel: string
  }
  checkbox: {
    iconChecked: string
    iconUnchecked: string
  }
  rating: {
    star: string
    heart: string
    number: string
    selected: string
  }
  dropdown: {
    placeholder: string
    nothingFound: string
  }
  email: {
    validation: {
      domainDisallowed: string
    }
    respondentCopyHelperText: string
  }
  attachment: {
    disabled: string
    fileUploaderLink: string
    fileUploaderLinkMultiple: string
    dragAndDrop: string
    dragActive: string
    dragActiveMultiple: string
    uploadPrompt: string
    uploadPromptMultiple: string
    processing: string
    attachmentSizeCounter: string
    maxAttachmentSize: string
    fileConstraintsText: string
    ariaLabelRemove: string
    ariaLabelReplace: string
    error: {
      fileEmpty: string
      fileTooLarge: string
      fileInvalidType: string
      fileTypeNotAllowed: string
      tooManyFiles: string
      tooManyAttachments: string
      duplicateFilename: string
      invalidFilename: string
      totalSizeTooLarge: string
      zipFileInvalidType: string
      zipLimitExceeded: string
      zipParsing: string
      imageProcessingError: string
      fileReadError: string
      fileReadErrorWithName: string
    }
  }
  verification: {
    button: {
      label: {
        verify: string
        verified: string
      }
    }
    modal: {
      email: {
        title: string
        description: string
      }
      mobile: {
        title: string
        description: string
      }
    }
    otp: {
      required: string
      pattern: string
    }
    resend: {
      label: string
    }
    submit: {
      ariaLabel: string
      label: string
    }
    emailField: {
      verified: string
      requiresVerification: string
    }
  }
  respondentEmail: {
    title: string
    info: string
  }
}

export * from './en-sg'
export * from './ms-sg'
export * from './ta-sg'
export * from './zh-sg'
