import { SecretKeyVerificationInput } from '.'

export const enSG: SecretKeyVerificationInput = {
  errors: {
    required: "Please enter the form's secret key",
    unexpectedFormMode: 'Unexpected form mode',
    invalidKey: 'The secret key provided is invalid',
    invalidFile: 'Selected file seems to be invalid',
  },
  dropzone: {
    active: 'Drop your Secret Key here',
    idle: 'Enter or upload your Secret Key here to continue',
  },
  uploadAriaLabel: 'Pass secret key from file',
  label: 'Enter or upload Secret Key',
  guideLink: "Can't find your Secret Key?",
}
