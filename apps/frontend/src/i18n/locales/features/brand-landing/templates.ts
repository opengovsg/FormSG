export const templates = {
  title: 'Start with a template',
  subtitle:
    'Choose a form that fits your task, then edit the questions for your team.',
  view: 'View template',
  viewLabel: 'View template for {title}',
  close: 'Close template preview',
  claims: {
    title: 'Staff claims',
    description:
      'Staff submit expenses for approval. Finance gets a notification when a manager approves a claim.',
    fields: [
      { label: 'Claim amount', value: 'S$120.00' },
      { label: 'What was it for?', value: 'Taxi to a site visit' },
    ],
  },
  singpass: {
    title: 'Applications with Singpass',
    description:
      'Applicants verify their identity with Singpass. Your team reviews each application and emails the outcome.',
    fields: [
      { label: 'Full name', value: 'Tan Wei Ming' },
      { label: 'Home address', value: '128 Example Street' },
    ],
  },
  event: {
    title: 'Event registration',
    description:
      'Participants sign up for your event. They receive a confirmation email with the event details.',
    fields: [
      { label: 'Name', value: 'Lee Mei Lin' },
      { label: 'Email', value: 'mei@example.org' },
    ],
  },
}
