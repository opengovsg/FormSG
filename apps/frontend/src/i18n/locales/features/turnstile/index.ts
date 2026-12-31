export * from './en-sg'

export interface Turnstile {
  title: string
  errors: {
    generic: string
    unsuccessful: string
    closed: string
    loadingFailed: string
  }
}
