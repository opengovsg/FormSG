import { BasicField } from 'formsg-shared/types'

import { FormFieldWithQuestionNo } from '~features/form/types'
import { getFieldSourceLabel } from '~features/myinfo/utils'

export const getLogicFieldLabel = (field: FormFieldWithQuestionNo) => {
  const questionNumber = field.questionNumber ? `${field.questionNumber}. ` : ''
  let title = field.title
  switch (field.fieldType) {
    case BasicField.Statement:
      // Replaces all continuous whitespace with a single space for display on a single line.
      title = field.description.replace(/\s+/, ' ')
      break
    case BasicField.Image:
      title = field.name
      break
    case BasicField.Email:
      // Inform admins if an acknowledgement email will be sent
      if (field.autoReplyOptions.hasAutoReply) {
        title = title + ' (acknowledgement will be sent)'
      }
      break
    default:
      break
  }

  // Tag fields filled from the login or MyInfo with their source
  const sourceLabel = getFieldSourceLabel(field)
  if (sourceLabel) {
    title = `${title} (${sourceLabel})`
  }

  return questionNumber + title
}
