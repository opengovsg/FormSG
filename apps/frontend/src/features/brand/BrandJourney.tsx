import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { useFeatureIsOn } from '@growthbook/growthbook-react'

import { featureFlags } from 'formsg-shared/constants'

import {
  BrandContext,
  getChoice,
  isReviewHost,
  readPreference,
  storageKey,
} from './useBrandRefresh'

export const BrandJourney = () => {
  const enabled = useFeatureIsOn(featureFlags.brandRefresh)
  const { search } = useLocation()
  const { hostname } = window.location
  const review = isReviewHost(hostname, import.meta.env.DEV)
  const choice = review
    ? getChoice(new URLSearchParams(search).get('brand'))
    : undefined
  // Keep the same first-paint decision while moving between landing and login.
  // Late flag updates must not replace a page while someone is signing in.
  const [initial] = useState(() =>
    review
      ? readPreference() !== 'old'
      : !hostname.endsWith('.onrender.com') && enabled === true,
  )
  const [preference, setPreference] = useState(choice)
  useEffect(() => {
    if (!choice) return
    setPreference(choice)
    try {
      window.sessionStorage.setItem(storageKey, choice)
    } catch {
      // In-memory selection still follows navigation when storage is disabled.
    }
  }, [choice])

  const selected = choice ?? preference
  return (
    <BrandContext.Provider value={selected ? selected === 'new' : initial}>
      <Outlet />
    </BrandContext.Provider>
  )
}
