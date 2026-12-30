import { StatusCodes } from 'http-status-codes'
import i18next from 'i18next'

import { BasicField, FormFieldDto } from 'formsg-shared/types'

import { HttpError } from '~services/ApiService'

export const getMutationToastFieldKind = (field: FormFieldDto) => {
  switch (field.fieldType) {
    case BasicField.Section:
      return 'header'
    case BasicField.Image:
      return 'image'
    case BasicField.Statement:
      return 'paragraph'
    default:
      return 'field'
  }
}

export const getMutationErrorMessage = (error: Error): string => {
  if (error instanceof HttpError) {
    switch (error.code) {
      case StatusCodes.FORBIDDEN:
        return i18next.t('features.adminForm.toasts.modifyForbidden')
      default:
        break
    }
  }
  return error.message
}
