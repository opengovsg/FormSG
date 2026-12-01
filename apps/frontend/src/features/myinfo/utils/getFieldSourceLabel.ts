import { FormField } from 'formsg-shared/types/field'
import { FormAuthType } from 'formsg-shared/types/form'
import {
  getLoginIdentityAttr,
  LOGIN_IDENTITY_SOURCES,
} from 'formsg-shared/utils/login-identity'
import { getFieldSourceProvider } from 'formsg-shared/utils/step-login'

import { isMyInfo } from './isMyInfo'

/** Where the field's value comes from, e.g. "Myinfo". */
export const getFieldSourceLabel = (field: FormField): string | undefined => {
  const identityAttr = getLoginIdentityAttr(field)
  if (identityAttr) return LOGIN_IDENTITY_SOURCES[identityAttr]
  return isMyInfo(field) ? 'Myinfo' : undefined
}

/** The login the admin must enable to use this field. */
export const getFieldLoginLabel = (field: FormField): string | undefined => {
  switch (getFieldSourceProvider(field)) {
    case FormAuthType.CP:
      return 'Corppass'
    case FormAuthType.MyInfo:
      return 'Singpass'
  }
}

export const getAdminFieldTags = (field: FormField): string[] =>
  [getFieldLoginLabel(field), getFieldSourceLabel(field)].filter(
    (label): label is string => !!label,
  )
