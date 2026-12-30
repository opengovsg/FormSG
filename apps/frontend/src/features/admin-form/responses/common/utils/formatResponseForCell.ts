import { FormField } from '@opengovsg/formsg-sdk/dist/types'
import { TFunction } from 'i18next'

import { BasicField } from 'formsg-shared/types'
import { handleAddressResponseDisplay } from 'formsg-shared/utils/address'
import { formatAttachmentAnswer } from 'formsg-shared/utils/attachment'

/**
 * A signature's stored answer is a payload, `draw;...`, with nothing in it to
 * read, so the cell says one is there instead and stays empty when it is not.
 * An attachment's answer is its filename, which reads for itself.
 */
const DESCRIBED_ANSWER_KEY: Partial<Record<BasicField, string>> = {
  [BasicField.Signature]:
    'features.adminForm.responses.responsesPage.storage.unlockedResponses.responsesTable.signatureCaptured',
}

export const isDescribedFieldType = (fieldType?: BasicField): boolean =>
  !!fieldType && fieldType in DESCRIBED_ANSWER_KEY

/**
 * An unanswered field still arrives with a response, carrying an empty string
 * rather than nothing, so the entries decide this and not the array's length.
 */
const hasAnswer = (response: FormField): boolean => {
  if (response.answerArray) {
    return response.answerArray.flat().some((entry) => !!entry?.trim())
  }
  return !!response.answer?.trim()
}

export const formatResponseForCell = (
  response: FormField | undefined,
  { t }: { t: TFunction },
): string => {
  if (!response) return ''

  const describedKey =
    DESCRIBED_ANSWER_KEY[response.fieldType as unknown as BasicField]
  if (describedKey) {
    return hasAnswer(response) ? t(describedKey) : ''
  }

  if (response.fieldType === BasicField.Attachment) {
    return formatAttachmentAnswer(response)
  }

  if (response.fieldType === BasicField.Address && response.answerArray) {
    return handleAddressResponseDisplay(response.answerArray as string[]).join(
      ', ',
    )
  }

  if (response.answerArray) {
    return response.answerArray
      .map((entry) => (Array.isArray(entry) ? entry.join(', ') : entry))
      .join('; ')
  }

  return response.answer ?? ''
}
