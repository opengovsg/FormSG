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
    },
    disconnectSuccess: 'The form has been disconnected from Tables.',
    disconnectError: "Couldn't disconnect the form. Please try again.",
    stillConnected:
      'The form was connected again in the meantime. Please check the connection.',
  },
}
