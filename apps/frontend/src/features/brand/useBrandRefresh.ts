import { createContext, useContext } from 'react'

export const BrandContext = createContext(false)
export const useBrandRefresh = () => useContext(BrandContext)

// Temporary review controls. Add only this draft's exact host after deployment.
// Remove the defaults and overrides before merging.
const reviewHosts = new Set<string>()
export const storageKey = 'formsg.brand-review'
export const isReviewHost = (hostname: string, development: boolean) =>
  reviewHosts.has(hostname) ||
  (development && ['localhost', '127.0.0.1', '[::1]'].includes(hostname))

export const getChoice = (value: string | null) =>
  value === 'new' || value === 'old' ? value : undefined

export function readPreference() {
  try {
    return getChoice(window.sessionStorage.getItem(storageKey))
  } catch {
    return undefined
  }
}
