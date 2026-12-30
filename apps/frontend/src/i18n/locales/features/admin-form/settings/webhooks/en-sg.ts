export const enSG = {
  title: 'Webhooks',
  integrationsTitle: 'Integrations',
  otherTools: 'Connect to other tools',
  emailJson: {
    label: 'Enable JSON',
    description: 'Add responses in JSON to the bottom of the email body.',
  },
  legacy: {
    label: 'Use legacy webhooks',
    description:
      'Legacy webhooks only work with forms that have at most one workflow step.',
    saved: 'Webhook format updated',
  },
  legacyStorageNotice:
    'This form uses legacy webhooks. To use the latest webhooks, <duplicateLink>duplicate this form</duplicateLink> to the latest version of FormSG. If your system can only read legacy webhooks, no change is needed.',
  legacyWorkflowUnsupported:
    'Legacy webhooks only work with forms that have at most one workflow step. Turn off "Use legacy webhooks" or reduce the workflow to one step.',
  workflowUnsupported:
    'Forms with two or more steps only support Plumber webhooks, which must be connected through [Plumber]({plumberUrl}). Reduce your workflow to one step to enter a webhook URL here.',
  remove: 'Remove webhook',
  input: {
    label: 'Webhooks endpoint URL',
    description:
      "FormSG will POST the entire encrypted response to this endpoint. With your secret key, that system can decrypt and store every response, so ensure it supports the data's classification and sensitivity. [Learn more]({url})",
    invalidUrl: 'Please enter a valid URL (starting with https://)',
  },
  retry: {
    label: 'Enable retries',
    description: `Your system must meet certain requirements before retries can be safely enabled. [Learn more]({url})`,
  },
  error: {
    title: "Couldn't load webhook settings",
    body: "Something went wrong while loading this form's settings. This does not affect your form or its responses. Please try again.",
    button: {
      label: 'Try again',
      loadingText: 'Trying again…',
    },
  },
  tables: {
    title: 'Tables',
    loading: 'Loading the connection to Tables',
    description:
      'Connect this form to a database in Tables. New responses will appear there as rows, and will still be saved in FormSG.',
    connectedDescription:
      'New responses are sent to this database, and are still saved in FormSG.',
    connect: 'Connect',
    connectAriaLabel: 'Connect to Tables (opens in a new tab)',
    cannotConnect:
      'You cannot connect this form to Tables yet. Ask the owner of this form to connect it.',
    databaseLabel: 'Database',
    connectedByLabel: 'Connected by',
    connectedAtLabel: 'Connected on',
    disconnect: 'Disconnect',
    disconnected:
      'This form was disconnected from the database "{database}" on {date}. New responses are saved only in FormSG.',
    tablesNotTold:
      'Tables could not be reached, so it may still show this form as connected. No more responses are sent to it. FormSG will tell Tables again the next time this page is opened.',
    paymentsConnected:
      'This form takes payments, so its responses are not sent to Tables. They are saved only in FormSG.',
    paymentsNotConnected:
      'Forms that take payments cannot be connected to Tables.',
    loadError: "Couldn't load the connection to Tables. Please try again.",
    tryAgain: 'Try again',
    disconnectModal: {
      title: 'Disconnect from "{database}"?',
      description:
        'New responses will no longer appear in Tables. Rows that are already there will stay, and all responses are still in FormSG.',
      stillFillsIn: 'The form will still fill in answers from Tables.',
      stillFillsInWithoutUpdating:
        'The form will still fill in answers from Tables, but responses will no longer update rows.',
    },
    disconnectSuccess: 'The form has been disconnected from Tables.',
    disconnectError: "Couldn't disconnect the form. Please try again.",
    stillConnected:
      'The form was connected again in the meantime. Please check the connection.',
  },
  tablesPrefill: {
    title: 'Fill in answers from Tables',
    loading: 'Loading how answers are filled in',
    description:
      "Save respondents from typing what you already know. When someone logs in with Singpass, the form looks for their NRIC in your table and fills in answers from their row. They can change these answers, and FormSG doesn't check that they are true.",
    setUp: 'Set up',
    change: 'Change',
    remove: 'Remove',
    needsSingpass:
      'To use this, turn on Singpass login for this form in the <settingsLink>{tab} settings</settingsLink>.',
    cannotSetUp:
      "You can't set this up, because you don't have access to Tables yet.",
    tableLabel: 'Table',
    tableName: '{database}: {table}',
    matchColumnLabel: 'Column with NRICs',
    fieldsLabel: 'Answers filled in',
    fieldFrom: '{question}, from "{column}"',
    onSubmitLabel: 'When someone submits the form',
    onSubmit: { add: 'Add a new row', update: 'Update their row' },
    setUpByLabel: 'Set up by',
    setUpAtLabel: 'Set up on',
    hidden:
      "You can't see which table this is, because you can't edit its database in Tables.",
    problems: {
      access:
        'Answers are no longer filled in, because {person} cannot edit both this form and the database any more. Someone who can edit both must set this up again.',
      matchColumn:
        'Answers are no longer filled in, because the column with NRICs was deleted or is no longer a text column. Choose the column again.',
      missing:
        'Answers are no longer filled in, because Tables does not have this setup any more. Set it up again.',
      unknown:
        'Tables could not be reached, so the table and columns are not shown here. Please try again later.',
      login:
        'Answers are no longer filled in, because respondents do not log in to this form with Singpass.',
      update:
        "Responses no longer update rows, because this form's responses do not go to this table any more. Send them to this table again, or change this to add a new row.",
      addsRows:
        'Until this is fixed, each response adds a new row instead of updating one.',
    },
    cannotUpdate: {
      payments:
        'This form takes payments, so its responses are not sent to Tables and cannot update rows.',
      olderSingpass:
        'Every response adds a new row, because this form uses an older type of Singpass login. To update rows, choose Singpass again in the <settingsLink>{tab} settings</settingsLink>.',
      olderSingpassInSteps:
        'Every response adds a new row, because this form uses an older type of Singpass login. To update rows, choose No login required in the <settingsLink>{tab} settings</settingsLink>. Then open those settings again and choose Singpass.',
    },
    loadError: "Couldn't load how answers are filled in. Please try again.",
    modal: {
      warning:
        'Values from this table will be shown to whoever logs in with that NRIC. Check that each NRIC is correct, and that each person may see the values you choose.',
      loadingTables: 'Loading your tables',
      loadingColumns: 'Loading the columns',
      tablesError: "Couldn't load your tables. Please try again.",
      columnsError: "Couldn't load the columns. Please try again.",
      noTables:
        "You don't have a table that you can edit. Create one in Tables, or ask the owner of a database to make you an editor.",
      noQuestions:
        'This form has no questions that can be filled in. Email, mobile number and Singpass questions are always left to the respondent.',
      tablePlaceholder: 'Choose a table',
      tableGetsResponses: "This form's responses go to this table",
      matchColumnDescription:
        "The text column that holds each person's NRIC or FIN. If two rows have the same one, nothing is filled in.",
      matchColumnPlaceholder: 'Choose a column',
      noTextColumns: 'This table has no text columns. Choose another table.',
      fieldsTitle: 'Answers to fill in',
      fieldsDescription:
        'Choose the column for each question. A value that does not fit the question is left blank.',
      fieldPlaceholder: 'Leave blank',
      addDescription: 'Every response gets its own row.',
      updateDescription:
        "Their answers replace the values in their row, and an answer that they remove is removed from the row too. You can find the old values in the table's history. If no row has their NRIC, or more than one does, a new row is added and marked for you to check.",
      updateUnavailable:
        "To update rows instead of adding them, send this form's responses to this table first.",
      save: 'Save',
      tableRequired: 'Please choose a table',
      matchColumnRequired: 'Please choose the column with NRICs',
      fieldsRequired: 'Please choose a column for at least one question',
      noAccess: "You can't edit this form or this table any more.",
      changed:
        'The form or the table has changed. Check your choices and save again.',
      saveError: "Couldn't save. Please try again.",
    },
    saveSuccess: 'Saved. The form now fills in answers from Tables.',
    removeModal: {
      title: 'Stop filling in answers from Tables?',
      description:
        'Respondents will answer every question themselves. Your table and the responses you already have stay as they are.',
      addsRows: 'New responses will add new rows.',
    },
    removeSuccess: 'The form no longer fills in answers from Tables.',
    removeError: "Couldn't remove this. Please try again.",
    stillSetUp:
      'This was set up again in the meantime. Please check what is filled in.',
  },
}
