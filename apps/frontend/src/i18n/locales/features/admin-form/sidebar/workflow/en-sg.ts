import {
  CONDITIONAL_ROUTING_CSV_PARSE_ERROR_MESSAGE,
  CONDITIONAL_ROUTING_DUPLICATE_OPTIONS_ERROR_MESSAGE,
  CONDITIONAL_ROUTING_EMAILS_OPTIONS_MISSING_ERROR_MESSAGE,
  CONDITIONAL_ROUTING_INVALID_CSV_FORMAT_ERROR_MESSAGE,
  CONDITIONAL_ROUTING_MISMATCHED_OPTIONS_ERROR_MESSAGE,
} from 'formsg-shared/constants/errors'

import { Workflow } from '.'

export const enSG: Workflow = {
  title: 'Add workflow',
  aria: {
    deleteWorkflow: 'Delete workflow',
  },
  respondentBlock: {
    editorHeading: 'Choose who fills in this step',
    noRecipients: 'No person selected',
    moreRecipients: '+{count} more',
    stepRespondent: 'Who should fill in this step?',
    anyone: 'Anyone with your form link can fill in Step 1.',
    select: 'Who should fill in this step?',
    fieldsToFill: 'Fields to fill',
    assignedFields: 'Assigned fields',
    clickToEdit: 'Click to edit',
  },
  respondentSource: {
    required: 'Type at least one email, or choose a field.',
  },
  staticRespondent: {
    label: 'Specific emails',
    required: 'You must enter at least one email to receive responses',
    placeholder: 'me@example.com',
    hint: 'Separate multiple emails with a comma',
    invalidEmails:
      "Enter valid emails separated by commas, like me@example.com. Invalid emails won't be saved.",
  },
  activeStep: {
    saveStep: 'Save step',
  },
  inactiveStep: {
    noFieldsSelected: 'No fields selected',
    allFieldsDeleted:
      'All fields were deleted, please select at least one field',
    fieldDeleted: 'This field was deleted, please select another field',
  },
  mutations: {
    stepCreated: 'The step was successfully created.',
    stepDeleted: 'The step was successfully deleted.',
    workflowDeleted: 'The workflow was successfully deleted.',
    stepUpdated: 'The step was successfully updated.',
  },
  dynamicRespondent: {
    title: 'An Email field from the form',
    required: 'Select a field.',
    mustBeEmail: 'Choose an Email field.',
    select: 'Select a field',
  },
  conditionalRouting: {
    csvNeededFor: 'Update the CSV options and emails for {fields}',
    title: 'Emails assigned to options in a Dropdown field',
    addEmailsToOptions: 'Assign emails to options',
    validation: {
      noField: 'Select a field.',
      notDropdown: 'Choose a Dropdown field.',
    },
    modals: {
      deleteStep: {
        title: 'Delete step',
        description:
          'Are you sure you want to delete this step? This action cannot be undone.',
        confirm: 'Yes, delete step',
        cancel: "No, don't delete",
        closeFormFirst:
          'Close your form before deleting this step. It has fields that depend on its login settings.',
        deletedFieldsIntro:
          'No other step has the same login settings, so these fields will be deleted from your form:',
        failed: 'The step could not be deleted.',
      },
      guidedDeleteWorkflow: {
        pickerTitle: 'Choose a login to keep',
        pickerDescription:
          'A form without a workflow can only use one login. Choose which to keep.',
        keepCorppass: 'Your steps use Corppass with different e-service IDs.',
        chooseEsrvcId: 'Corppass e-service ID',
        noEsrvcId: 'No e-service ID',
        keepProvider:
          'This removes all workflow steps and approvals. Respondents will log in with {provider}.',
        keepNone:
          'This removes all workflow steps and approvals. Anyone with the form link can fill in every field.',
        switchingAlso: 'Switching to {provider} will also:',
        thisWillAlso: 'This will also:',
        deleteProviderFields: 'delete these {provider} fields from your form:',
        deleteFields: 'delete these fields from your form:',
        updateLogic: 'delete or update logic that uses these fields',
        turnOffSingleSubmission:
          'turn off "Limit each unique NRIC/FIN/UEN to one response"',
        turnOffWhitelist:
          'turn off "Restrict form to eligible NRIC/FIN/UENs only" and remove your CSV',
      },
      deleteWorkflow: {
        title: 'Delete entire workflow',
        description: [
          'Responses already started will continue using the current workflow.',
          'If the form does not have a workflow, anyone with the link will be able to fill in every field.',
        ],
        confirm: 'Delete workflow',
        cancel: 'Cancel',
      },
      deleteFirstStep: {
        title: 'Deleting Step 1 removes the entire workflow',
        description: [
          'Responses already started will continue using the current workflow.',
          'If the form does not have a workflow, anyone with the link will be able to fill in every field.',
        ],
        confirm: 'Delete workflow',
        cancel: 'Cancel',
      },
      closeFormFirst: {
        title: 'Close your form first',
        description:
          'You can only delete your workflow when your form is closed to new responses.',
        confirm: 'Go to settings',
        cancel: 'Cancel',
      },
      closeFormFirstToEdit: {
        title: 'Close your form first',
        description:
          'You can only edit your workflow when your form is closed to new responses.',
        confirm: 'Go to settings',
        cancel: 'Cancel',
      },
      deleteMapping: {
        title: 'Delete CSV file',
        description:
          'Are you sure you want to delete this CSV file? This action cannot be undone.',
        confirm: 'Yes, delete CSV file',
        cancel: "No, don't delete",
      },
      addMapping: {
        step1: {
          title: 'Assign emails to options',
          download: {
            templateCreated:
              'We have created a CSV template with the options from the field you selected.',
            pleaseDownload:
              'Please download the CSV template and add the emails for each option.',
            button: 'Download and edit CSV',
            howto: {
              title: 'How to use the CSV',
              option: {
                title: 'OPTIONS',
                explanation: 'This contains all the options from your field.',
                notice:
                  'Do not edit, reorder or delete anything in this column.',
              },
              email: {
                title: 'EMAIL(S)',
                explanation:
                  'Add the emails to send the form to for each option.',
                notice: 'Separate multiple email(s) with a comma.',
              },
              imageCaption: 'How to set up your CSV',
            },
          },
          nextButton: 'Next: Upload CSV file',
          carousel: {
            caption1: 'Download and edit the CSV FormSG has created',
            caption2:
              'The CSV template includes options from your selected field',
            caption3: 'Enter emails for each option',
            caption4: 'Upload your updated CSV file',
            caption5: 'Save CSV file to update routing',
          },
        },
        step2: {
          title: 'Upload your completed CSV file',
          confirm: 'Save CSV file',
          description: {
            prefix: 'Please ensure that your file is saved in',
            csv: 'comma-separated values (.csv)',
            suffix: 'format.',
          },
        },
        stepReplace: {
          title: 'Replace your CSV file',
          confirm: 'Save CSV file',
          description: {
            info: 'Replacing the file will delete the existing CSV and update your dropdown options(s) and email routing.',
            warning: 'This action cannot be undone. ',
            info1: 'To assign multiple emails to an option,',
            info2: 'separate them with commas.',
          },
        },
      },
    },
    errors: {
      respondentType: {
        required: 'Please choose who fills in this step',
        invalid: 'The selected option is invalid',
      },
      csv: {
        required: 'Please upload a CSV file',
        addEmailsBeforeSave:
          'You must add emails to options before saving this step.',
        mismatchedOptions: CONDITIONAL_ROUTING_MISMATCHED_OPTIONS_ERROR_MESSAGE,
        missingData: CONDITIONAL_ROUTING_EMAILS_OPTIONS_MISSING_ERROR_MESSAGE,
        invalidFormat: CONDITIONAL_ROUTING_INVALID_CSV_FORMAT_ERROR_MESSAGE,
        duplicateOptions: CONDITIONAL_ROUTING_DUPLICATE_OPTIONS_ERROR_MESSAGE,
        parse: CONDITIONAL_ROUTING_CSV_PARSE_ERROR_MESSAGE,
      },
    },
  },
  questions: {
    accordionLabel: 'Assign fields to this person',
    label: 'Choose the fields this person fills in',
    placeholder: 'Select fields from your form',
    autoAddHelperText: 'The approval field is added here automatically.',
    stepOneOnlyHelperText:
      'Your form only has Myinfo fields, which can only be used in the first step.',
    loginFieldsHelperText:
      'Your form only has Myinfo fields, which need a step whose login can fill them.',
  },
  stepLogin: {
    title: 'Login',
    singpass: 'Singpass',
    corppass: 'Corppass',
    esrvcIdLabel: 'Enter your organisation’s Corppass e-service ID',
    workflowQuestion: 'Choose how this person logs in',
    formQuestion: 'Select form login method',
    noLogin: 'No login required',
    singpassOption: 'Singpass',
    corppassOption: 'Corppass',
    esrvcIdPlaceholder: 'Enter Corppass e-service ID',
    esrvcIdWhitespace: 'e-service ID must not contain whitespace',
    closeFormToEdit: 'To change the login, close your form to new responses.',
    inactiveLabel: 'Login',
    summaries: {
      fields:
        '{count, plural, =0 {No fields assigned} one {# field assigned} other {# fields assigned}}',
    },
    historicalResponsesKept: 'Past responses will be kept.',
    publishErrors: {
      title: 'Finish your login settings before opening your form',
    },
    settings: {
      description: 'Manage logins for each step in your workflow.',
      editWorkflow: 'Edit your full workflow ↗',
      addStep: 'Go to workflows to add a new step',
      closeFormToEdit:
        'To change login settings, close your form to new responses.',
      saved: 'Login settings saved.',
      saveFailed: 'Unable to save settings.',
      confirmSwitchFirst:
        'Save or cancel your changes to login settings before you leave.',
    },
    unassignedNotice:
      'Fields that need another login are now unassigned from this step. Changes apply when you save or leave the step.',
    fieldTags: {
      assignedToStep: 'Assigned to Step {stepNumber}',
      providerOnly: '{provider} only',
    },
    saveErrors: {
      restrictionsParsing:
        'Wait for the eligible respondent list to finish checking.',
      restrictionsFailed:
        'The step was saved, but some Step 1 restrictions could not be saved. Check the current settings and try again.',
      stepFailed: 'The step could not be saved. Please try again.',
    },
    restrictions: {
      singleSubmission: 'Limit each unique NRIC/FIN/UEN to one response',
      whitelistTitle: 'Restrict form to eligible NRIC/FIN/UENs only',
      whitelistDescription:
        'Only NRIC/FIN/UENs in this list can submit a response. Upload a single-column CSV with the “Respondent” header.',
      downloadSample: 'Download a sample .csv file',
      invalidCsvHeader:
        'Your CSV file should only contain a single column with the header "Respondent".',
      unreadableCsv: 'Unable to read the CSV file.',
      checkingCsv: 'Checking CSV…',
    },
    switchConfirmation: {
      noAuthentication: 'no login',
      titleTurnOff: 'Turn off {current} login',
      titleSwitch: 'Switch to {provider}',
      assignedField:
        'This field needs {provider}. Switch this step to {provider} to assign it.',
      unassignBody:
        'These fields need {current}, so they will be unassigned from this step:',
      unassignNote:
        'To use these fields, assign them to another step using {current}.',
      onlyStep: 'This is your only step using {current}.',
      switchingAlso: 'Switching to {provider} will also:',
      turningOffAlso: 'Turning off {current} login will also:',
      deleteFields: 'delete these {current} fields from your form:',
      updateLogic: 'delete or update logic that uses these fields',
      clearRespondent: 'clear who fills in Step {stepNumber}',
      updateRespondent: 'update who fills in Step {stepNumber}',
      affectedRules: 'References to these fields will also be removed from:',
      deleteNote: 'Past responses will be kept.',
      cancel: 'Cancel',
      confirmSwitch: 'Switch to {provider}',
      confirmTurnOff: 'Turn off login',
      confirmDelete: 'Delete {current} fields',
    },
  },
  addField: {
    fields: 'Add fields',
    email: 'Add an Email field',
    dropdown: 'Add a Dropdown field',
    yesNo: 'Add a Yes/No field',
    saveFailed:
      "This step couldn't be saved. Fix it, then add the field again.",
  },
  approvals: {
    heading: 'Choose an approval role',
    approver: 'Approver',
    notApprover: 'Not an approver',
    fieldLabel: 'Approval field',
    title: 'Approvals',
    yesNoDeleted:
      'This Yes/No field was deleted, please select another Yes/No field',
    notRequired: 'Approval not required in this step',
    toggle: {
      label: "Make this person approve what's been filled in so far",
      description: 'If they reject the submission, the workflow stops here.',
      placeholder: 'Select a field',
    },
    validation: {
      noField: 'Select a Yes/No field.',
      fieldAlreadyUsed:
        'The selected field has been assigned to another step. Please choose a different field',
      fieldNotAssignedToUser:
        'The selected Yes/No field has not been assigned to this person',
    },
    addStep: 'Add step',
    complete: {
      prefix:
        'When the workflow is complete, email notifications can be sent to respondents and other parties. Set up',
      link: 'email notifications',
      suffix: 'in Settings.',
    },
  },
  stepName: {
    label: 'Step name',
    placeholderStepOne: 'e.g. Step 1, Applicant, Parent, Vendor, New request',
    placeholderLaterStep:
      "e.g. Step {stepNumber}, Staff, HOD approval, Applicant's acknowledgement",
  },
  guidedMode: {
    label: 'Guided setup',
  },
  guidedHints: {
    stepName: "Name this step, or keep it as 'Step {stepNumber}'.",
    respondent:
      'Choose who FormSG sends the form to in this step. You can always change this later.',
    approvals:
      'Choose what they do in this step. Most steps just need people to fill in fields.',
  },
  skipGuidance: {
    modal: {
      title: 'Skip guided setup?',
      bodyWithSteps:
        "You'll set up your workflow yourself. Any steps you've created so far will be kept. You can turn guided setup back on at any time.",
      bodyWithoutSteps:
        "You'll set up your workflow yourself. You can turn guided setup back on at any time.",
      confirm: 'Skip guided setup',
      cancel: 'Cancel',
    },
  },
  welcome: {
    header: "Let's start with Step 1",
    stepOne: 'Step 1 is what everyone who opens your form link fills in first.',
    whatNext:
      "You'll name the step and pick which fields they see. Then you can add more steps.",
    cta: "Let's go",
  },
  intro: {
    header: 'Start creating a workflow for your form',
    subheader:
      'Split your form into steps and send each one to a different person in sequence. Everyone only fills in their own part.',
    cta: 'Create workflow',
    guided: 'Start with guided setup',
    manual: 'Set up manually',
  },
  guided: {
    continue: 'Continue',
    back: 'Back',
    cancel: 'Cancel',
    done: 'Done',
  },
  legacyWebhookEnabledNoMoreSteps:
    'Legacy webhooks only work with forms that have at most one workflow step. Turn off "Use legacy webhooks" in <webhookSettingsLink>webhook settings</webhookSettingsLink> to add more steps.',
  webhookEnabledNoMoreSteps:
    'Remove your webhook URL in <webhookSettingsLink>webhook settings</webhookSettingsLink> to add more steps.',
  paymentEnabledNoSteps:
    'Remove the payment field to add workflow steps. A form cannot have both a payment field and a workflow.',
  completionEmail: {
    title: 'Completion email',
    divider: 'END OF WORKFLOW',
  },
  completionPeek: {
    stepOneDone: {
      title:
        'Step 1 is the public-facing step. Anyone with your link starts here.',
      subtitle: 'Now add the steps that route to specific people.',
    },
    laterStepDone: {
      title: 'Nice, Step {stepNumber} is all set',
      subtitle: 'Would you like to add another step?',
    },
    emailSetUp: {
      title: "You've set up the completion email.",
      subtitle: 'Next, set up an extra workflow setting.',
    },
    statusTracking: {
      title: 'Your workflow is ready',
      subtitle:
        'Before you finish, you can let people check the status of their response.',
    },
    guidedSetupFinished: {
      title: "You've finished guided setup.",
      subtitle:
        'Use the Preview button on the top right to check what each step looks like.',
    },
    actions: {
      declineAnotherStep: "No, I'm done",
      addAnotherStep: 'Yes, add a step',
      continue: 'Continue',
      finish: 'Done',
    },
  },
}
