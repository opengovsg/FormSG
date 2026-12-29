import { security } from './security'
import { templates } from './templates'
import { walkthrough } from './walkthrough'

export const enSG = {
  security,
  templates,
  walkthrough,
  skip: 'Skip to content',
  artControls: 'Illustration controls',
  home: 'FormSG home',
  guideLabel: 'Read our guide',
  create: 'Create a form',
  hero: {
    title:
      'Build <accent>secure</accent> <agency>government</agency> forms in <last>minutes</last>',
    description:
      'If you’re a public officer in Singapore, you can create and share forms for free. No coding needed.',
    tour: 'See how it works',
    artwork:
      'A question being dragged into a form, alongside a lock and a checkmark.',
  },
  stats: {
    heading: 'Used across government, healthcare and education',
    agencyCount: 'agencies on FormSG',
    formCount: 'forms published',
    submissionCount: 'responses collected',
    list: 'Organisations using FormSG',
    pause: 'Pause logo scrolling',
    play: 'Play logo scrolling',
  },
  quote: {
    text: "FormSG has been a practical tool in our school's digitisation journey, helping us simplify data collection and improve selected workflows where an e-form is the right fit.",
    name: 'Muhammad Hasif Mohd Hanifah',
    role: 'Cluster ICT Manager, River Valley Primary School',
  },
  closing: {
    title: 'Ready to build your first form?',
    help: 'Need help?',
    guide: 'Read the FormSG guide',
    classification: 'Data classification',
    encryption: 'Encryption',
    faq: 'FAQs',
  },
}
export type BrandLanding = typeof enSG
