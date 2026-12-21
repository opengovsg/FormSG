import { Fields } from '.'

export const enSG: Fields = {
  yesNo: {
    yes: 'Yes',
    no: 'No',
  },
  option: {
    others: 'Others',
  },
  dropdown: {
    placeholder: 'Select an option',
    nothingFound: 'No matching results',
  },
  attachment: {
    disabled: 'Attachment upload is disabled for you',
    fileUploaderLink: 'Choose file',
    dragAndDrop: ' or drag and drop here',
    dragActive: 'Drop the file here',
    attachmentSizeCounter:
      'File size: {usedSize, number, ::@##}/{readableMaxSize}',
    fileConstraintsText: 'Files should not be more than 10 pages long.',
    ariaLabelRemove: 'Click to remove file',
    ariaLabelReplace: 'Click to replace file',
    error: {
      fileEmpty: 'This file is empty.',
      fileTooLarge: 'This file is over the {readableMaxSize} limit.',
      fileInvalidType: 'Files ending in {fileExt} are not allowed.',
      fileTypeNotAllowed:
        'Files ending in {fileExt} are not allowed. Upload one of these file types: {allowedFileTypes}',
      tooManyFiles: 'You can only upload one file here.',
      zipFileInvalidType:
        'Your zip file has file types that are not allowed ({stringOfInvalidExtensions}).',
      zipParsing: 'An error has occurred whilst parsing your zip file',
      imageProcessingError:
        'There was an issue processing your image. Please try again or upload a different file.',
      fileReadError:
        'There was an error reading your file. If you are uploading a file and using online storage such as Google Drive, download your file before attaching the downloaded version. Otherwise, please refresh and try again.',
    },
  },
  email: {
    validation: {
      domainDisallowed: 'Enter an email address from an allowed domain',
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
  },
  respondentEmail: {
    title: 'Send the following emails a copy of my responses upon submission',
    info: 'Separate multiple email addresses with a comma',
  },
}
