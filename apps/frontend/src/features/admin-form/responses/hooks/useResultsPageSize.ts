import { useFeatureValue } from '@growthbook/growthbook-react'

import { featureFlags } from 'formsg-shared/constants'

import { TABLE_ROW_RENDER_CHUNK } from '../constants'

export const useResultsPageSize = (): number => {
  const pageSize = useFeatureValue<number>(
    featureFlags.delightfulDashboardPagination,
    TABLE_ROW_RENDER_CHUNK,
  )
  return Number.isInteger(pageSize) && pageSize >= 0
    ? pageSize
    : TABLE_ROW_RENDER_CHUNK
}
