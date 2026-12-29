import { Fields } from '.'

export const enSG: Fields = {
  address: {
    postalCodeLabel: 'Postal code',
    postalCodePlaceholder: 'e.g. 650161',
    findAddressButton: 'Find address',
    blockNumberLabel: 'Block number',
    blockNumberPlaceholder: 'e.g. 161',
    streetNameLabel: 'Street name',
    streetNamePlaceholder: 'e.g. Bukit Batok Street 11',
    buildingNameLabel: 'Building name',
    unitNumberLabel: 'Unit number',
    levelNumberPlaceholder: 'Level number',
    ariaLabelPostalCode: '{questionNumber}. Postal Code',
    ariaLabelBlockNumber: '{questionNumber}. Block Number',
    ariaLabelStreetName: '{questionNumber}. Street name',
    ariaLabelBuildingName: '{questionNumber}. Building name',
    ariaLabelLevelNumber: '{questionNumber}. Level number',
    ariaLabelUnitNumber: '{questionNumber}. Unit Number',
  },
  yesNo: {
    yes: 'Yes',
    no: 'No',
    optionSelected: '{title} {label} option, selected',
    optionUnselected: '{title} {label} option, unselected',
  },
  option: {
    others: 'Others',
    otherInvalidInputError: 'Please specify a value for the "others" option',
    othersResponseAriaLabel: '"Other" response',
  },
  checkbox: {
    iconChecked: 'Checkbox icon, checked',
    iconUnchecked: 'Checkbox icon, unchecked',
  },
  rating: {
    star: '{count, plural, =1 {# star} other {# stars}}',
    heart: '{count, plural, =1 {# heart} other {# hearts}}',
    number: '{count, plural, =1 {# number} other {# numbers}}',
    selected: '{currentValue} selected',
  },
  signature: {
    disabled: 'Signatures are disabled for you',
    placeholder: 'Draw your signature here',
    canvasAriaLabel: 'Signature field {id}',
    clear: 'Clear',
  },
  children: {
    ariaDescription:
      "This is a children field. There is 1 child. Each child has multiple fields to fill. You can fill the child by selecting the child's name from the child name dropdown.",
    childAriaLabel: '{questionNumber}-{title}-child{index}',
    childLabel: 'Child',
    namePlaceholder: "Select your child's name",
    unsupportedSubfield: 'Unsupported child subfield',
  },
  dropdown: {
    placeholder: 'Select an option',
    nothingFound: 'No matching results',
  },
  attachment: {
    disabled: 'Attachment upload is disabled for you',
    fileUploaderLink: 'Choose file',
    fileUploaderLinkMultiple: 'Choose file(s)',
    dragAndDrop: ' or drag and drop here',
    dragActive: 'Drop the file here...',
    dragActiveMultiple: 'Drop the file(s) here...',
    uploadPrompt:
      'Click to upload file, maximum file size of {readableMaxSize}',
    uploadPromptMultiple:
      'Click to upload file(s), maximum file size of {readableMaxSize}',
    processing: 'Processing files…',
    attachmentSizeCounter:
      'File size: {usedSize, number, ::@##}/{readableMaxSize}',
    maxAttachmentSize:
      'Total file size: {usedSize, number, ::@##}/{readableMaxSize}\nFiles attached: {fileCount}/{maxFiles}',
    fileConstraintsText: 'Files should not be more than 10 pages long.',
    ariaLabelRemove: 'Remove {fileName}',
    ariaLabelReplace: 'Click to replace file',
    ariaLabelFileAttached: 'File attached: {name} with file size of {size}',
    ariaLabelDownloadFile: 'Click to download file',
    error: {
      fileEmpty:
        'You have uploaded an empty file, please upload a valid attachment',
      fileTooLarge:
        'You have exceeded the file size limit, please upload a file below {readableMaxSize}',
      fileInvalidType:
        "Your file's extension ending in *{fileExt} is not allowed",
      fileTypeNotAllowed:
        "Your file's extension ending in *{fileExt} is not allowed. Only these file types are accepted: {allowedFileTypes}",
      tooManyFiles: 'You can only upload a single file in this input',
      tooManyAttachments: 'You can attach up to {maxFiles} files',
      duplicateFilename:
        'You have already attached a file named {fileName}. Rename it to attach it too.',
      invalidFilename:
        'A file name is too long or has characters we cannot accept. Rename the file to attach it.',
      totalSizeTooLarge:
        'You can only add up to {readableMaxSize} of attachments in total. Remove an attachment or use a smaller one.',
      zipFileInvalidType:
        'The following file extensions in your zip file are not valid: {stringOfInvalidExtensions}',
      zipLimitExceeded:
        'When unzipped, all ZIP files for this question must total {maxSize} or less and contain at most {maxEntries} files.',
      zipParsing: 'An error has occurred whilst parsing your zip file',
      imageProcessingError:
        'There was an issue processing your image. Please try again or upload a different file.',
      fileReadError:
        'There was an error reading your file. If you are uploading a file and using online storage such as Google Drive, download your file before attaching the downloaded version. Otherwise, please refresh and try again.',
      fileReadErrorWithName:
        "We couldn't read {fileName}. If you are uploading a file and using online storage such as Google Drive, download your file before attaching the downloaded version. Otherwise, please refresh and try again.",
    },
  },
  email: {
    validation: {
      domainDisallowed:
        'The entered email does not belong to an allowed email domain',
    },
    respondentCopyHelperText:
      'A copy of the responses will be sent to this email address',
  },
  verification: {
    button: {
      label: {
        verify: 'Verify',
        verified: 'Verified',
      },
      ariaLabel: {
        verifyEmail: 'Verify email address',
        verifiedEmail: 'Given email address is verified',
        verifyMobile: 'Verify mobile number',
        verifiedMobile: 'Given mobile number is verified',
      },
    },
    modal: {
      email: {
        title: 'Verify your email',
        description:
          'An email with a verification code was sent to you. It will be valid for 30 minutes.',
      },
      mobile: {
        title: 'Verify your mobile number',
        description:
          'An SMS with a verification code was sent to you. It will be valid for 30 minutes.',
      },
    },
    otp: {
      required: 'OTP is required.',
      pattern: 'Please enter a {otpLength} character OTP.',
    },
    resend: {
      label: 'Resend OTP',
      countdownLabel: 'Resend OTP<countdown> in {timer}s</countdown>',
    },
    submit: {
      ariaLabel: 'Submit OTP for verification',
      label: 'Submit',
    },
    emptyFieldError: 'Please fill in the field before attempting verification',
    emailField: {
      verified: 'This input field has been successfully verified.',
      requiresVerification:
        'This is an input field which requires verification. After entering your email address, please click on the Verify button. You will receive a one-time password, which you can enter in the verification input field.',
    },
    mobileField: {
      verified: 'This input field has been successfully verified.',
      requiresVerification:
        'This is an input field which requires verification. After entering your mobile phone number, please click on the Verify button. You will receive a one-time password via SMS, which you can enter in the verification input field.',
    },
  },
  respondentEmail: {
    title: 'Send the following emails a copy of my responses upon submission',
    info: 'Separate multiple email addresses with a comma',
    maxEmails: 'Please enter a maximum of 5 emails',
  },
  image: {
    notDisplayed: 'This image could not be displayed',
  },
  phoneNumber: {
    countrySelector: 'Country selector',
    onlyCountryNumbers: 'Only {country} numbers are allowed',
  },
}
