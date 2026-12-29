import loadable from '@loadable/component'

import { useBrandRefresh } from '~features/brand/useBrandRefresh'

const Existing = loadable(() => import('./LandingPage'), {
  resolveComponent: ({ LandingPage }) => LandingPage,
})
const Refreshed = loadable(() => import('./BrandLanding'))

export const LandingExperience = () =>
  useBrandRefresh() ? <Refreshed /> : <Existing />
