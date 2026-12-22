import { enSG as fields } from './fields'
import { enSG as payment } from './payment'
import { enSG as table } from './table'
import { PublicForm } from '.'

export const enSG: PublicForm = {
  backendErrors: {
    notFound: 'Form not found',
    deleted: 'This form is no longer active',
    private:
      'If you require further assistance, please contact the agency that gave you the form link.',
    unknown: 'Something went wrong. Please try again.',
    auth: {
      notFound:
        'Could not find the form requested. Please refresh and try again.',
      noEsrvcId:
        'This form does not have a valid eServiceId. Please refresh and try again.',
      authTypeMismatch:
        'Your login could not be started. Refresh the page and try again.',
      unknown: 'Sorry, something went wrong. Please try again.',
    },
    verification: {
      sessionExpired:
        'Your session has expired. Refresh the page and try again.',
      otpExpired: 'Your OTP has expired, please request for a new one.',
      otpRetryExceeded:
        'You have entered too many invalid OTPs. Please request for a new OTP and try again.',
      wrongOtp: 'This OTP is incorrect.',
      waitForOtp:
        'You must wait for {waitForOtpSeconds} seconds between each OTP request.',
      otpRequestCountExceeded:
        'You have requested too many OTPs. Please refresh and try again.',
      invalidNumber:
        'This phone number does not seem to be valid. Please try again with a valid phone number.',
      mailSend:
        'Sorry, we were unable to send the email out at this time. Please ensure that the email entered is correct. If this problem persists, please refresh and try again later.',
      outdatedForm:
        'This form has been updated. Refresh the page and try again.',
    },
    submission: {
      saveFailed: 'Your form could not be submitted. Please try again.',
      loginFailed:
        'Your login has expired. Please log in again to submit your form.',
      loginExpired: {
        singpass:
          'Your Singpass login has expired. Please log in again to submit your form.',
        corppass:
          'Your Corppass login has expired. Please log in again to submit your form.',
      },
      myInfo: {
        expired:
          'Your Myinfo verification has expired. Refresh the page and submit again.',
        failed:
          'Your Myinfo details could not be verified. Refresh the page and submit again.',
        unavailable:
          'Your Myinfo details cannot be verified right now. Please try again later.',
      },
      captcha: {
        connection:
          'The captcha could not be verified. Please submit again in a few minutes.',
        incorrect: 'Captcha was incorrect. Please submit again.',
        missing: 'Captcha was missing. Please refresh and submit again.',
      },
      turnstile: {
        connection:
          'The captcha could not be verified. Please submit again in a few minutes.',
        incorrectParameters:
          'Captcha was incorrect. Please refresh and submit again.',
        missingChallenge:
          'Captcha was missing. Please refresh and submit again.',
      },
      validation: {
        invalidData:
          'Your form could not be submitted. Check your answers and submit again.',
        submissionTooLarge:
          'Submission too large to be saved. Please reduce the size of your submission and try again.',
        invalidSubmission:
          'There is something wrong with your form submission. Please check your responses and try again. If the problem persists, please refresh the page.',
        formUpdated:
          'The form has been updated. Please refresh and submit again.',
      },
      files: {
        uploadFailed:
          'Could not upload attachments for submission. For assistance, please contact the person who asked you to fill in this form.',
        totalSizeExceeded: 'Your files exceed the total size limit.',
        virusScanFailed:
          'Your files could not be checked for viruses. Please try again.',
        cleanFileDownloadFailed:
          'Your files could not be processed. Please try again.',
        emailSizeExceeded:
          'Please keep the size of your attachments under 7MB.',
        invalid: 'Some files were invalid. Try uploading another file.',
      },
      mrf: {
        missingSubmitterId:
          'Failed to retrieve submitter ID. Please try again.',
        invalidLink:
          'The link you used is no longer valid. Please contact the form admin that gave you this link.',
        workflowStopped:
          'This workflow has been stopped. Contact the form admin who gave you this form link.',
        invalidWorkflowType:
          'Invalid workflow type encountered. Please contact the form admin and try again later.',
        expectedResponseNotFound:
          'This submission step requires a Yes/No field for approval. Contact the form admin who gave you this form link.',
        noLongerPending:
          'This workflow is no longer pending. Refresh to see its latest status.',
      },
      payment: {
        singleSubmissionUnsupported:
          'Single submission cannot be enabled for forms that accept payments.',
        invalidSettings:
          'Your form could not be submitted because its payment settings are not set up correctly. Contact the form admin who gave you this form link.',
        pendingSubmissionSaveFailed:
          'Could not save pending submission. For assistance, please contact the person who asked you to fill in this form.',
        intentCreateFailed:
          'Your payment could not be submitted. Please try again.',
        documentUpdateFailed:
          'Your payment could not be submitted. Please try again.',
        settingsUpdated:
          'The payment settings in this form have been updated. Please refresh and try again.',
        unavailable:
          'Payments are currently unavailable for this form. Please try again later, or contact the form admin.',
      },
      generic: 'Something went wrong. Please try again.',
      processingFailed: 'Your form could not be submitted. Please try again.',
      sendFailed:
        'Could not send submission. For assistance, please contact the person who asked you to fill in this form.',
      exports: {
        jsonConversion:
          "Your form's responses could not be downloaded. Please try again.",
        attachmentUrls:
          "Your form's responses could not be downloaded. Please try again.",
        databaseRetrieval:
          "Your form's responses could not be downloaded. Please try again.",
        stream:
          "Your form's responses could not be downloaded. Please try again.",
      },
      missingPublicKey: 'Form does not have a public key',
      formNotFound: "Oops! We can't find the form you're looking for.",
      multipart: {
        missingHeaders: 'Your form could not be submitted. Please try again.',
        parseFailed: 'Your form could not be submitted. Please try again.',
      },
      refreshAndRetry: 'Something went wrong. Please refresh and try again.',
      formTakenDown:
        'This form has been taken down. For assistance, please contact the person who asked you to fill in this form.',
      forbidden: 'You do not have permission to perform this action.',
      loginRequired: 'You must be logged in to perform this action.',
    },
  },
  errors: {
    notAvailable: 'This form is not available.',
    notFound: 'Form not found',
    deleted: 'This form is no longer active',
    authFormMismatch:
      'You logged in for a different form. Log in again to continue.',
    private:
      'If you require further assistance, please contact the agency that gave you the form link.',
    takenDown:
      'This form has been taken down. For assistance, please contact the person who asked you to fill in this form.',

    submissionSecretKeyInvalid: {
      title: 'Invalid form link',
      header: 'This form link is no longer valid.',
      message:
        'This link may have already been used to submit the form. Contact the form admin who gave you this form link.',
    },

    myinfo:
      'Your Myinfo details could not be retrieved. Refresh your browser and log in, or try again later.',
    attachmentDecryption: 'Failed to decrypt attachment',
    submitFailure:
      'An error occurred whilst processing your submission. Please refresh and try again.',
    verifiedFieldExpired:
      'Your verified fields have expired. Please verify those fields again.',
  },
  components: {
    header: {
      estTime:
        '{estTime, plural, =1 {# min} other {# mins}} estimated time to complete',
      closeAt: 'Responses close at {closeAt}',
    },
    submitButton: {
      loadingText: 'Submitting',
      visuallyHidden: 'End of form.',
      preventSubmission: 'Submission disabled',
      proceedToPay: 'Proceed to pay',
      submitNow: 'Submit now',
    },
    saveDraft: {
      toast: {
        success:
          'Draft saved. Reopen this link in this browser to resume filling it.',
        restoredAllFields: 'Your draft has been successfully restored.',
        restoredOnlyUnchangedFields:
          'Some fields were not restored as the form has been updated.',
        previewNoDraftSaved:
          'Since you are in preview mode, there is no draft saved.',
      },
      tooltip: {
        default: 'Save a draft',
        lastSaved: 'Last saved: {lastSavedDateTimeString}',
      },
      button: {
        label: 'Save a draft',
      },
    },
    table,
    fields,
    payment,
    feedbackBlock: {
      title: {
        payment: 'How was your experience making payment on this form?',
        general: 'How was your form filling experience today?',
      },
      rating: {
        label: 'Form feedback rating',
        error: 'Please select a rating',
      },
      commentPlaceholder: 'Tell us more about your experience',
      submitButton: 'Submit feedback',
    },
    instructions: {
      title: 'Instructions',
    },
    duplicatePaymentModal: {
      title: 'Proceed to pay again?',
      description: {
        existingPayment:
          'We noticed a successful payment made on this form by your email address.',
        viewPreviousPayment: 'View your previous payment ↪',
        confirm: 'Do you wish to proceed to make another payment?',
      },
      actions: {
        submit: 'Proceed to pay',
        submitting: 'Submitting',
      },
    },
    formAuth: {
      loginButton: 'Log in with {authType}',
      authType: {
        singpass: 'Singpass',
        singpassCorporate: 'Singpass (Corporate)',
      },
    },
    formAuthMessage: {
      signIn: {
        singpass: 'Sign in with Singpass to access this form.\n',
        corporate: 'Corporate entity login is required for this form.\n',
      },
      submitterId: {
        included: {
          singpass:
            'Your Singpass login ID <bold>will be included</bold> with your form submission.',
          corporate:
            'Your Singpass and Corppass login ID <bold>will be included</bold> with your form submission.',
        },
        notIncluded: {
          singpass:
            'Your Singpass login ID will <bold>not be included</bold> with your form submission.',
          corporate:
            'Your Singpass and Corppass login ID will <bold>not be included</bold> with your form submission.',
        },
      },
    },
    formFields: {
      prefillWarning: 'Some fields below have been pre-filled.',
    },
    formFieldsContainer: {
      error: 'Something went wrong',
    },
    formIssueFeedbackModal: {
      title: 'Report an issue',
      description:
        'Fill this in only <bold>if you are experiencing issues and are unable to submit this form</bold>. If you would like to provide feedback, you can do so after submitting the form.',
      fields: {
        issueLabel: 'Please describe the issue you encountered',
        contactLabel: 'Contact',
        emailPlaceholder: 'me@example.com',
      },
      actions: {
        submit: 'Send report',
      },
      toast: {
        preview:
          'Thank you for submitting your feedback! Since you are in preview mode, the feedback is not stored.',
        success: 'Thank you for submitting your feedback!',
      },
    },
    loadingTitle: {
      title: 'Loading title',
    },
    miniHeader: {
      mobileSectionSidebar: 'Mobile section sidebar',
    },
    formHeader: {
      logoutWithId: '{id} - Log out',
    },
    sectionSidebar: {
      skipToSection: 'Skip to section',
      formSections: 'Form sections',
      jumpToSection: 'Jump to form section',
      listOfSections: 'List of form section links',
      navigatedToSection: 'Navigated to section: {title}{description}',
    },
    sidebarLink: {
      navigateToSection: 'Navigate to section: ',
    },
    singleSubmissionModal: {
      title: 'Only one submission per NRIC/FIN/UEN allowed',
      logoutLoading: 'Logging out',
      backToLogin: 'Back to Singpass log in',
    },
  },
  backendSuccess: {
    submitted: 'Form submission successful',
    submittedWithPeriod: 'Form submission successful.',
    reminderSent: 'Reminder sent successfully.',
  },
}
