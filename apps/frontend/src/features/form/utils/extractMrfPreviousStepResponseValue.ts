import type {
  AddressAnswerV4,
  AttachmentAnswerV4,
  CheckboxAnswerV4,
  ChildrenAnswerV4,
  FieldResponseV4,
  RadioAnswerV4,
  SignatureAnswerV4,
  StringAnswerV4,
  TableAnswerV4,
  VerifiableAnswerV4,
} from '@opengovsg/formsg-sdk'
import { ADDRESS_SUBFIELD_KEYS } from '@opengovsg/formsg-sdk'

import { CLIENT_RADIO_OTHERS_INPUT_VALUE } from 'formsg-shared/constants'
import { CountryRegion } from 'formsg-shared/constants/countryRegion'
import {
  BasicField,
  FormFieldDto,
  MyInfoChildrenScope,
} from 'formsg-shared/types'
import { formatAttachmentAnswerV4 } from 'formsg-shared/utils/attachment'

import bufferToFile from '~utils/bufferToFile'
import {
  AddressCompoundFieldValues,
  FormFieldValue,
  TableRowFieldValue,
} from '~templates/Field'

/**
 * Retrieves the filled value for a field from the previous step response for
 * MRF. Previous responses are served in V4 shape (the FE's working format);
 * this is the inverse of createResponsesV4's input → V4 answer mapping.
 * @param field The field to extract the value for
 * @param previousFieldResponse The previous field response (V4)
 * @param previousAttachment The previous attachment: the file buffer of a single-file answer, or the restored files of a multi-file answer (only for attachment fields)
 * @returns The filled value for the field
 */
export const extractMrfPreviousStepResponseValue = (
  field: FormFieldDto,
  previousFieldResponse?: Pick<FieldResponseV4, 'fieldType' | 'answer'>,
  previousAttachment?: Uint8Array<ArrayBuffer> | File[],
): FormFieldValue | undefined => {
  if (!previousFieldResponse) return

  switch (field.fieldType) {
    case BasicField.Number:
    case BasicField.Decimal:
    case BasicField.ShortText:
    case BasicField.LongText:
    case BasicField.HomeNo:
    case BasicField.Dropdown:
    case BasicField.Rating:
    case BasicField.Nric:
    case BasicField.Uen:
    case BasicField.Date:
    case BasicField.YesNo: {
      const answer = previousFieldResponse.answer as StringAnswerV4
      return answer.value as FormFieldValue<typeof field.fieldType>
    }
    case BasicField.CountryRegion: {
      // Stored answers may be uppercased (legacy V3 processing); match
      // case-insensitively against the enum values used as inputs.
      const answer = previousFieldResponse.answer as StringAnswerV4
      const selected = Object.values(CountryRegion).find(
        (option) => option.toUpperCase() === answer.value?.toUpperCase(),
      )
      return selected
    }
    case BasicField.Email:
    case BasicField.Mobile: {
      // VerifiableAnswerV4 has the same shape as VerifiableFieldValues
      return previousFieldResponse.answer as VerifiableAnswerV4
    }
    case BasicField.Attachment: {
      const answer = previousFieldResponse.answer as AttachmentAnswerV4
      if (Array.isArray(previousAttachment)) return previousAttachment
      if (previousAttachment) {
        return bufferToFile(
          previousAttachment,
          formatAttachmentAnswerV4(answer),
        )
      }
      return
    }
    case BasicField.Radio: {
      const answer = previousFieldResponse.answer as RadioAnswerV4
      if (answer.isOthersInput) {
        return {
          value: CLIENT_RADIO_OTHERS_INPUT_VALUE,
          othersInput: answer.value,
        }
      }
      return { value: answer.value }
    }
    case BasicField.Checkbox: {
      // CheckboxAnswerV4 has the same shape as CheckboxFieldValues
      return previousFieldResponse.answer as CheckboxAnswerV4
    }
    case BasicField.Table: {
      const answer = previousFieldResponse.answer as TableAnswerV4
      return Object.values(answer)
        .sort((a, b) => a.rowNum - b.rowNum)
        .map((row) => {
          const rowValue: TableRowFieldValue = {}
          for (const [columnId, value] of Object.entries(row.value)) {
            rowValue[columnId] = String(value)
          }
          return rowValue
        })
    }
    case BasicField.Address: {
      const answer = previousFieldResponse.answer as AddressAnswerV4
      const addressSubFields =
        {} as AddressCompoundFieldValues['addressSubFields']
      for (const key of ADDRESS_SUBFIELD_KEYS) {
        addressSubFields[key] = answer[key]?.value ?? ''
      }
      return { addressSubFields }
    }
    case BasicField.Signature: {
      const answer = previousFieldResponse.answer as SignatureAnswerV4
      return { type: 'draw', value: answer.value }
    }
    case BasicField.Children: {
      // Inverse of createResponsesV4's Children case: rebuild the
      // { child, childFields } input from the per-attribute V4 answer. The
      // field definition's childrenSubFields is the ordering source of truth
      // (subarray index i maps to childFields[i]).
      const answer = previousFieldResponse.answer as ChildrenAnswerV4
      const childFields = field.childrenSubFields ?? []
      const childKeys = Object.keys(answer).sort()
      const child = childKeys.map((childKey) =>
        childFields.map((attr) => answer[childKey]?.value?.[attr]?.value ?? ''),
      )
      if (child.length === 0) return
      // Preserve each child's original MyInfo scope so re-submission on later
      // steps neither re-stamps nor invents it: absent (pre-scope answers) or
      // unrecognised wire values stay unstamped.
      const childTypes = childKeys.map(
        (childKey): MyInfoChildrenScope | undefined => {
          const type = answer[childKey]?.type
          return type === MyInfoChildrenScope.Local ||
            type === MyInfoChildrenScope.Sponsored
            ? type
            : undefined
        },
      )
      return { child, childFields, childTypes }
    }
    case BasicField.Section:
    case BasicField.Image:
    case BasicField.Statement:
      // These carry no input value.
      return
    default:
      return previousFieldResponse.answer as FormFieldValue
  }
}
