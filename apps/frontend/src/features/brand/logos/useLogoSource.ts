import { useBrandRefresh } from '../useBrandRefresh'

// Keep URL imports and the email preview's raw SVGs in their own bundles.
export const useLogoSource = (original: string, refreshed: string) =>
  useBrandRefresh() ? refreshed : original
