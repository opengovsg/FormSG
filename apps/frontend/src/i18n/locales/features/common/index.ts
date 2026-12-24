export * from './en-sg'

export interface Common {
  previewMenu: {
    title: string
    controls: string
    choose: string
    form: string
    email: string
    back: string
    editEmail: string
    on: string
    off: string
  }
  entities: {
    form: string
    template: string
    design: string
    link: string
    page: string
    field: string
    changes: string
    step: string
    paymentProof: string
    credentials: string
    product: string
  }
  save: string
  saveField: string
  moreSettings: string
  create: string
  charts: string
  removeReenter: string
  share: string
  cancel: string
  contact: string
  title: string
  question: string
  option: string
  options: string
  optional: string
  maximum: string
  minimum: string
  exact: string
  export: string
  delete: string
  next: string
  back: string
  done: string
  submit: string
  edit: string
  sending: string
  loading: string
  loadingWithEllipsis: string
  saving: string
  response: string
  responses: string
  feedback: string
  verify: string
  verified: string
  goToDashboardCta: string
  download: string
  default: string
  errors: {
    rateLimited: string
    required: string
    validValue: string
    image: {
      notProvided: string
    }
    validation: {
      mobileNoVerification: string
      emailVerification: string
      homeNo: string
    }
    pageNotFound: string
    generic: string
    serverError: string
  }
  tooltip: {
    deleteField: string
    duplicateField: string
    editField: string
  }
  date: string
  days: {
    Mondays: string
    Tuesdays: string
    Wednesdays: string
    Thursdays: string
    Fridays: string
    Saturdays: string
    Sundays: string
  }
  months: {
    january: { full: string; short: string }
    february: { full: string; short: string }
    march: { full: string; short: string }
    april: { full: string; short: string }
    may: { full: string; short: string }
    june: { full: string; short: string }
    july: { full: string; short: string }
    august: { full: string; short: string }
    september: { full: string; short: string }
    october: { full: string; short: string }
    november: { full: string; short: string }
    december: { full: string; short: string }
  }
  weekdays: {
    sunday: { full: string; short: string }
    monday: { full: string; short: string }
    tuesday: { full: string; short: string }
    wednesday: { full: string; short: string }
    thursday: { full: string; short: string }
    friday: { full: string; short: string }
    saturday: { full: string; short: string }
  }
  today: string
  tomorrow: string
  yesterday: string
  formStatus: {
    closed: string
    open: string
  }
  responseMode: {
    email: string
    storage: string
  }
  formName: string
  editForm: {
    text: string
    ariaLabel: string
  }
  moreOptions: string
  betaBadgeLabel: string
  average: string
  notApplicable: string
  file: string
  filename: string
  previous: string
  submission: string
  attachments: string
  success: string
  pending: string
  completed: string
  approved: string
  notApproved: string
  stopped: string
  logout: string
}
