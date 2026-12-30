import { TablesNricUse, TablesOnSubmit } from 'formsg-shared/types/tables'

import { Fields } from './fields'
import { Payment } from './payment'
import { Table } from './table'

export * from './en-sg'

export interface PublicForm {
  backendErrors: {
    notFound: string
    deleted: string
    private: string
    unknown: string
    auth: {
      notFound: string
      noEsrvcId: string
      authTypeMismatch: string
      unknown: string
    }
    verification: {
      sessionExpired: string
      otpExpired: string
      otpRetryExceeded: string
      wrongOtp: string
      waitForOtp: string
      otpRequestCountExceeded: string
      invalidNumber: string
      mailSend: string
      outdatedForm: string
    }
    submission: {
      saveFailed: string
      loginFailed: string
      myInfo: {
        expired: string
        failed: string
        unavailable: string
      }
      captcha: {
        connection: string
        incorrect: string
        missing: string
      }
      turnstile: {
        connection: string
        incorrectParameters: string
        missingChallenge: string
      }
      validation: {
        invalidData: string
        submissionTooLarge: string
        invalidSubmission: string
        formUpdated: string
      }
      files: {
        uploadFailed: string
        totalSizeExceeded: string
        virusScanFailed: string
        cleanFileDownloadFailed: string
        emailSizeExceeded: string
        invalid: string
      }
      mrf: {
        missingSubmitterId: string
        invalidLink: string
        workflowStopped: string
        invalidWorkflowType: string
        expectedResponseNotFound: string
        noLongerPending: string
      }
      payment: {
        singleSubmissionUnsupported: string
        invalidSettings: string
        pendingSubmissionSaveFailed: string
        intentCreateFailed: string
        documentUpdateFailed: string
        settingsUpdated: string
        unavailable: string
      }
      generic: string
      processingFailed: string
      sendFailed: string
      exports: {
        jsonConversion: string
        attachmentUrls: string
        databaseRetrieval: string
        stream: string
      }
      missingPublicKey: string
      formNotFound: string
      multipart: { missingHeaders: string; parseFailed: string }
      refreshAndRetry: string
      formTakenDown: string
      forbidden: string
      loginRequired: string
    }
  }
  errors: {
    notAvailable: string
    notFound: string
    deleted: string
    authFormMismatch: string
    private: string
    takenDown: string

    submissionSecretKeyInvalid: {
      title: string
      header: string
      message: string
    }
    myinfo: string
    attachmentDecryption: string
    submitFailure: string
    verifiedFieldExpired: string
  }
  components: {
    header: {
      estTime: string
      closeAt: string
    }
    submitButton: {
      loadingText: string
      visuallyHidden: string
      preventSubmission: string
      proceedToPay: string
      submitNow: string
    }
    saveDraft: {
      toast: {
        success: string
        restoredAllFields: string
        restoredOnlyUnchangedFields: string
        previewNoDraftSaved: string
      }
      tooltip: {
        default: string
        lastSaved: string
      }
      button: {
        label: string
      }
    }
    table: Table
    fields: Fields
    payment: Payment
    feedbackBlock: {
      title: {
        payment: string
        general: string
      }
      rating: {
        label: string
        error: string
      }
      commentPlaceholder: string
      submitButton: string
    }
    instructions: {
      title: string
    }
    duplicatePaymentModal: {
      title: string
      description: {
        existingPayment: string
        viewPreviousPayment: string
        confirm: string
      }
      actions: {
        submit: string
        submitting: string
      }
    }
    formAuth: {
      loginButton: string
      authType: {
        singpass: string
        singpassCorporate: string
      }
    }
    formAuthMessage: {
      signIn: {
        singpass: string
        corporate: string
      }
      submitterId: {
        included: {
          singpass: string
          corporate: string
          tables: Record<TablesNricUse, string>
        }
        notIncluded: {
          singpass: string
          corporate: string
          tables: Record<TablesNricUse, string>
        }
      }
    }
    formFields: {
      prefillWarning: string
      /** By what the response does to the respondent's row in Tables. */
      prefilledFromTables: Record<TablesOnSubmit, string>
      prefilledFromTablesAndUrl: Record<TablesOnSubmit, string>
    }
    formFieldsContainer: {
      error: string
    }
    formIssueFeedbackModal: {
      title: string
      description: string
      fields: {
        issueLabel: string
        contactLabel: string
        emailPlaceholder: string
      }
      actions: {
        submit: string
      }
      toast: {
        preview: string
        success: string
      }
    }
    loadingTitle: {
      title: string
    }
    miniHeader: {
      mobileSectionSidebar: string
    }
    formHeader: {
      logoutWithId: string
    }
    sectionSidebar: {
      skipToSection: string
      formSections: string
      jumpToSection: string
      listOfSections: string
      navigatedToSection: string
    }
    sidebarLink: {
      navigateToSection: string
    }
    singleSubmissionModal: {
      title: string
      logoutLoading: string
      backToLogin: string
    }
  }
  backendSuccess: {
    submitted: string
    submittedWithPeriod: string
    reminderSent: string
  }
}

export * from './ms-sg'
export * from './ta-sg'
export * from './zh-sg'
