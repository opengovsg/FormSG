import { useCallback, useEffect } from 'react'
import { useFeatureIsOn } from '@growthbook/growthbook-react'

import { featureFlags } from 'formsg-shared/constants'

import { GUIDED_WORKFLOW_MODE_KEY_PREFIX } from '~constants/localStorage'
import { useLocalStorage } from '~hooks/useLocalStorage'

import { useUser } from '~features/user/queries'

import {
  DEFAULT_IS_GUIDED_SETUP,
  isGuidedSetupSelector,
  setGuidedSetupSelector,
  useAdminWorkflowStore,
} from '../adminWorkflowStore'

import { useRecordHasUsedGuidedMode } from './useRecordHasUsedGuidedMode'

export interface GuidedSetupPreference {
  isGuidedSetup: boolean
  setGuidedSetup: (isGuidedSetup: boolean) => void
}

export const useGuidedSetupPreference = (): GuidedSetupPreference => {
  const { user } = useUser()
  const isGuidedSetup = useAdminWorkflowStore(isGuidedSetupSelector)
  const isManualSetupOverride = useAdminWorkflowStore(
    (s) => s.isManualSetupOverride,
  )
  const setGuidedSetupInStore = useAdminWorkflowStore(setGuidedSetupSelector)

  const storageKey = user?._id
    ? `${GUIDED_WORKFLOW_MODE_KEY_PREFIX}${user._id}`
    : null
  const [storedPreference, setStoredPreference] = useLocalStorage<boolean>(
    storageKey,
    DEFAULT_IS_GUIDED_SETUP,
  )

  const offersGuidedSetup = useFeatureIsOn(featureFlags.mrfGuidedMode)
  const preference = offersGuidedSetup ? storedPreference : false

  useEffect(() => {
    if (preference === undefined || isManualSetupOverride) return
    if (preference === isGuidedSetup) return
    setGuidedSetupInStore(preference)
  }, [preference, isGuidedSetup, isManualSetupOverride, setGuidedSetupInStore])

  const recordHasUsedGuidedMode = useRecordHasUsedGuidedMode()

  const setGuidedSetup = useCallback(
    (next: boolean) => {
      setStoredPreference(next)
      setGuidedSetupInStore(next)
      if (next) recordHasUsedGuidedMode()
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [setGuidedSetupInStore, storageKey, recordHasUsedGuidedMode],
  )

  return { isGuidedSetup, setGuidedSetup }
}
