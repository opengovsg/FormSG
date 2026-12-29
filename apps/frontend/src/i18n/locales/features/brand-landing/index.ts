export { enSG } from './en-sg'

export interface TemplateExample {
  title: string
  description: string
  fields: { label: string; value: string }[]
}

export interface BrandLanding {
  quote: { text: string; name: string; role: string }
  closing: { title: string; help: string; guide: string }
  templates: {
    title: string
    subtitle: string
    examples: string
    view: string
    viewLabel: string
    leave: TemplateExample
    particulars: TemplateExample
    feedback: TemplateExample
  }
  appName: string
  skip: string
  home: string
  guideLabel: string
  create: string
  hero: {
    title: string
    description: string
    artwork: string
    tour: string
  }
  stats: {
    heading: string
    agencyCount: string
    formCount: string
    submissionCount: string
    list: string
    pause: string
    play: string
  }
  security: {
    heading: string
    description: string
    classification: string
    classificationLimit: string
    sensitivity: string
    sensitivityLimit: string
    sample: string
    name: string
    email: string
    amount: string
    masked: string
    explanation: string
    decrypt: string
    encrypt: string
    revealed: string
    concealed: string
  }
  walkthrough: {
    title: string
    subtitle: string
    staffClaim: string
    claimTitle: string
    build: {
      title: string
      body: string
      description: string
      fields: string
      shortText: string
      longText: string
      email: string
      number: string
      date: string
      attachment: string
      claimAmount: string
    }
    collect: {
      title: string
      body: string
      description: string
      choose: string
      response: string
      amount: string
    }
    approve: {
      title: string
      body: string
      description: string
      submitted: string
      submission: string
      approved: string
      approval: string
      notified: string
      notification: string
    }
    name: string
  }
}
