export * from './en-sg'
export * from './zh-sg.example'

export interface Login {
  backendErrors: {
    unexpected: string
    signOutFailed: string
    sgidAuthUrlFailed: string
    wogadUnsupported: string
    invalidDomain: string
    domainValidationFailed: string
    invalidEmail: string
    invalidOtpFormat: string
    otpExpired: string
    otpInvalid: string
    otpAttemptsExceeded: string
    otpCreateFailed: string
    otpSendFailed: string
    otpProcessFailed: string
    unauthorized: string
  }
  signOut: {
    success: string
    ssoInstructions: string
    oneInstructions: string
    wogadRedirect: string
  }
  components: {
    LoginForm: {
      onlyAvailableForPublicOfficers: string
      emailEmptyErrorMsg: string
      login: string
      haveAQuestion: string
    }
    OTPForm: {
      signin: string
      otpRequired: string
      otpLengthCheck: string
      otpFromEmail: string
    }
    SgidLoginButton: {
      loginText: string
      appText: string
      onlyText: string
      selectAgenciesText: string
      canUseSingpassLoginText: string
    }
    SsoLoginButton: {
      loginText: string
    }
    WogadLoginButton: {
      loginText: string
    }
    OneLoginButton: {
      loginText: string
      description: string
    }
  }
  LoginPage: {
    slogan: string
    banner: string
    forbidden: string
    expiredSession: string
    signingInWithOne: string
  }
  SelectProfilePage: {
    accountSelection: string
    manualLogin: string
    noWorkEmailHeader: string
    noWorkEmailBody: string
    noWorkEmailCta: string
    invalidWorkEmailHeader: string
    invalidWorkEmailBodyRestriction: string
    invalidWorkEmailBodyContact: string
    invalidWorkEmailCta: string
  }
}
