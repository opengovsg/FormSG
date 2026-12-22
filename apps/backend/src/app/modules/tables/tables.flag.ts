import { GrowthBook } from '@growthbook/growthbook'
import { featureFlags } from 'formsg-shared/constants'

import { tablesConfig } from '../../config/features/tables.config'

/**
 * Whether forms of this admin can send responses to Tables. It is off when the
 * server has no address to send them to.
 */
export const isTablesOn = (
  growthbook: GrowthBook | undefined,
  admin: { email: string; agency?: { shortName?: string } },
  formId?: string,
): boolean => {
  if (!tablesConfig.responsesUrl || !growthbook) return false
  const attributes = growthbook.getAttributes()
  void growthbook.setAttributes({
    ...attributes,
    ...(formId && { formId }),
    adminEmail: admin.email,
    adminAgency: admin.agency?.shortName,
  })
  const isOn = growthbook.isOn(featureFlags.tablesIntegration)
  // The rest of the request keeps evaluating its flags as before.
  void growthbook.setAttributes(attributes)
  return isOn
}
