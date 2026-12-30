export const templates = {
  title: 'Start with a template',
  subtitle:
    'Choose a form that fits your task, then edit the questions for your team.',
  examples: 'Explore examples of forms you can build for your team.',
  view: 'View template',
  viewLabel: 'View template for {title}',
  leave: {
    title: 'Leave application',
    description:
      'Staff request time off and their manager reviews the application.',
    fields: [
      { label: 'Type of leave', value: 'Annual leave' },
      { label: 'First day of leave', value: '12 April 2027' },
    ],
  },
  particulars: {
    title: 'Staff particulars with Singpass',
    description:
      'Staff verify their identity with Singpass and share their contact details with HR.',
    fields: [
      { label: 'Full name', value: 'Tan Wei Ming' },
      { label: 'Email', value: 'weiming@example.org' },
    ],
  },
  feedback: {
    title: 'Feedback form',
    description:
      'People rate their experience and tell your team what could improve.',
    fields: [
      { label: 'How was your experience?', value: 'Good' },
      {
        label: 'What could we improve?',
        value: 'Send a reminder the day before.',
      },
    ],
  },
}
