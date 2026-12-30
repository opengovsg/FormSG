import { Toasts } from '.'

export const enSG: Toasts = {
  modifyForbidden: 'You do not have permission to modify this form.',
  field: {
    delete: {
      success: {
        header: 'The header was deleted.',
        image: 'The image was deleted.',
        paragraph: 'The paragraph was deleted.',
        field: 'The field "{fieldTitle}" was deleted.',
        payment: 'The payment was deleted.',
      },
      error:
        'Something went wrong when deleting your field. Please refresh and try again.',
    },
    create: {
      success: {
        header: 'The header was created.',
        image: 'The image was created.',
        paragraph: 'The paragraph was created.',
        field: 'The field "{fieldTitle}" was created.',
      },
      error:
        'Something went wrong when creating your field. Please refresh and try again.',
    },
    update: {
      success: {
        header: 'The header was updated.',
        image: 'The image was updated.',
        paragraph: 'The paragraph was updated.',
        field: 'The field "{fieldTitle}" was updated.',
      },
      optionsAndEmailsSaved: 'Your options and emails have been saved.',
      error:
        'Something went wrong when editing your field. Please refresh and try again.',
    },
    duplicate: {
      success: {
        header: 'The header was duplicated.',
        image: 'The image was duplicated.',
        paragraph: 'The paragraph was duplicated.',
        field: 'The field "{fieldTitle}" was duplicated.',
      },
      successButNoLogic: {
        header:
          'The header was duplicated. Associated logic was not duplicated.',
        image: 'The image was duplicated. Associated logic was not duplicated.',
        paragraph:
          'The paragraph was duplicated. Associated logic was not duplicated.',
        field:
          'The field "{fieldTitle}" was duplicated. Associated logic was not duplicated.',
      },
      attachmentLimitExceeded:
        'The field "{fieldTitle}" could not be duplicated. The attachment size of **{attachmentSizeMb} MB** exceeds the form\'s remaining available attachment size of **{availableAttachmentSizeMb} MB**.',
      error:
        'Something went wrong when creating your field. Please refresh and try again.',
    },
  },
  emailModeMigration: {
    success:
      'Form successfully converted to storage mode. You can now activate your form.',
    error:
      'Something went wrong when converting the form to storage mode. Please refresh and try again.',
  },
  respondentCopy: {
    enabled: 'Respondents will be able to receive a copy of their submission',
    disabled:
      'Respondents will not be able to receive a copy of their submission',
  },
  form: {
    retrieval: {
      error: 'There was an error retrieving your form. Please try again later.',
    },
  },
  statusTracker: {
    enabled:
      'Respondents will be able to receive a status tracking link of their submission.',
    disabled:
      'Respondents will not be able to receive a status tracking link of their submission.',
  },
}
