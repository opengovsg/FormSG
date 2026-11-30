import { useParams } from 'react-router'

import { RESULTS_DASHBOARD_VERSION_KEY_PREFIX } from '~constants/localStorage'
import { useLocalStorage } from '~hooks/useLocalStorage'

export type ResultsDashboardVersion = 'v1' | 'v2'

export const useResultsDashboardVersion = () => {
  const { formId } = useParams()
  return useLocalStorage<ResultsDashboardVersion>(
    formId ? `${RESULTS_DASHBOARD_VERSION_KEY_PREFIX}${formId}` : null,
    'v2',
  )
}

export const useIsDelightfulDashboard = (): boolean => {
  const [version] = useResultsDashboardVersion()
  return version !== 'v1'
}
