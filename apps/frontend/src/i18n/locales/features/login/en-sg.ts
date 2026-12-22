import { Login } from '.'

export const enSG: Login = {
  backendErrors: {
    unexpected: 'Something went wrong. Please try again.',
    signOutFailed: 'You could not be logged out. Please try again.',
    sgidAuthUrlFailed:
      'sgID login is unavailable right now. Please try again later.',
    wogadUnsupported: 'Logging in with WOG AD is currently not available.',
    invalidDomain:
      'This email address cannot be used to log in. Use your official government or government-linked email address.',
    domainValidationFailed:
      'Unable to validate email domain. If this issue persists, please submit a Support Form at ({supportFormUrl})',
    invalidEmail: 'Please enter a valid email',
    invalidOtpFormat: 'Please enter a valid OTP',
    otpExpired: 'OTP has expired. Please request for a new OTP.',
    otpInvalid: 'OTP is invalid. Please try again.',
    otpAttemptsExceeded:
      'You have hit the max number of attempts. Please request for a new OTP.',
    otpCreateFailed:
      'Failed to create login OTP. Please try again later and if the problem persists, contact us.',
    otpSendFailed:
      'Failed to send login OTP. Please try again later and if the problem persists, contact us.',
    otpProcessFailed:
      'Failed to process OTP. Please try again later and if the problem persists, submit our Support Form ({supportFormUrl}).',
    unauthorized: 'User is unauthorized.',
  },
  signOut: {
    success: 'You have been logged out of FormSG.',
    ssoInstructions: 'To log out from SSO, visit https://sso.open.gov.sg',
    oneInstructions: 'To log out from one.gov.sg, visit https://one.gov.sg',
    wogadRedirect:
      'You have been logged out of FormSG. Redirecting to WOG AD to logout...',
  },
  LoginPage: {
    slogan: 'Build secure government forms in minutes',
    banner: 'You can now collect payments directly on your form!',
    forbidden: 'You do not have access to this service.',
    expiredSession: 'Your login session has expired. Please login again.',
    signingInWithOne: 'Signing into one.gov.sg...',
  },
  SelectProfilePage: {
    accountSelection: 'Choose an account to continue to FormSG',
    manualLogin: 'Or, login manually using email and OTP',
    noWorkEmailHeader: "Singpass login isn't available to you yet",
    noWorkEmailBody:
      'It is progressively being made available to agencies. In the meantime, please log in using your email address.',
    noWorkEmailCta: 'Back to login',
    invalidWorkEmailHeader: "You don't have access to this service",
    invalidWorkEmailBody:
      'It may be available only to select agencies or authorised individuals. <supportLink>Contact support</supportLink> for help.',
    invalidWorkEmailCta: 'Choose another account',
  },
  components: {
    LoginForm: {
      onlyAvailableForPublicOfficers:
        'Log in with a .gov.sg or other whitelisted email address',
      emailEmptyErrorMsg: 'Please enter an email address',
      login: 'Log in',
      haveAQuestion: 'Have a question?',
    },
    OTPForm: {
      signin: 'Sign in',
      otpRequired: 'OTP is required.',
      otpLengthCheck: 'Please enter a {otpLength} character OTP.',
      otpFromEmail: 'Enter OTP sent to {email}',
    },
    SgidLoginButton: {
      loginText: 'Log in with',
      appText: 'app',
      onlyText: 'Only',
      selectAgenciesText: 'select agencies',
      canUseSingpassLoginText: 'can use Singpass login',
    },
    SsoLoginButton: {
      loginText: 'Log in with OGP SSO',
    },
    WogadLoginButton: {
      loginText: 'Log in with WOG AD',
    },
    OneLoginButton: {
      loginText: 'Log in with one.gov.sg',
      description: 'Choose this to log in with WOG AD, Singpass or Edupass.',
    },
  },
}
