import { useFeatureValue } from '@growthbook/growthbook-react'

import { featureFlags } from 'formsg-shared/constants'

import { SORT_RESPONSE_LIMIT } from '../ResponsesPage/storage/UnlockedResponses/responseLimit'

export const useResultsSortLimit = (): number => {
  const limit = useFeatureValue<number>(
    featureFlags.delightfulDashboardSort,
    SORT_RESPONSE_LIMIT,
  )
  return Number.isInteger(limit) && limit >= 0 ? limit : SORT_RESPONSE_LIMIT
}
