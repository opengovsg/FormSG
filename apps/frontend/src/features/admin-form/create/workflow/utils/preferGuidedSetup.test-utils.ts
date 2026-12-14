import { GUIDED_WORKFLOW_MODE_KEY_PREFIX } from '~constants/localStorage'

import {
  DEFAULT_IS_GUIDED_SETUP,
  useAdminWorkflowStore,
} from '../adminWorkflowStore'

const MSW_USER_KEY = `${GUIDED_WORKFLOW_MODE_KEY_PREFIX}mock_id`

export const preferGuidedSetup = (): void => {
  window.localStorage.setItem(MSW_USER_KEY, 'true')
  useAdminWorkflowStore.getState().setGuidedSetup(true)
}

export const clearGuidedSetupPreference = (): void => {
  window.localStorage.removeItem(MSW_USER_KEY)
  useAdminWorkflowStore.getState().setGuidedSetup(DEFAULT_IS_GUIDED_SETUP)
}
