export { enSG } from './en-sg'

export interface BrandLanding {
  appName: string
  skip: string
  home: string
  guideLabel: string
  create: string
  hero: {
    title: string
    description: string
    artwork: string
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
}
