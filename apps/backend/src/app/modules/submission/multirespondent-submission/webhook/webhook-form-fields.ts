import type { FormFieldMeta } from '@opengovsg/formsg-sdk'
import { MYINFO_ATTRIBUTE_MAP } from 'formsg-shared/constants/field/myinfo'
import { BasicField, FormFieldDto } from 'formsg-shared/types'
import { getVerifiedQuestionPrefix } from 'formsg-shared/utils/myinfo-prefix'

import { FormFieldSchema } from 'src/types/field'

type BuiltWebhookField = Pick<
  FormFieldMeta,
  'question' | 'subFields' | 'allowMultiple'
> &
  Required<Pick<FormFieldMeta, 'fieldType'>>

/**
 * Question titles from the saved form definition, '[Myinfo] '-prefixed for
 * fields in myInfoReadOnlyFields — the same signal the V1 webhook copy uses,
 * so the two formats cannot disagree. The server strips `question` from
 * stored V4 responses, and the SDK backfills it from this map at decrypt
 * time, so prefixing here hands consumers prefixed question text without any
 * SDK or consumer change. Table columns and Children attributes appear in
 * subFields in the saved field order, even when the answer is absent.
 * Every field carries its fieldType so consumers can type fields the
 * respondent left blank, which have no entry in the encrypted responses.
 */
export const buildWebhookFormFields = (
  fields: (FormFieldDto | FormFieldSchema)[],
  myInfoReadOnlyFieldIds: readonly string[] = [],
): Record<string, BuiltWebhookField> => {
  const readOnly: ReadonlySet<string> = new Set(
    myInfoReadOnlyFieldIds.map(String),
  )
  return Object.fromEntries<BuiltWebhookField>(
    fields.map((field) => [
      String(field._id),
      {
        // Cast: IAddressCompoundFieldSchema types _id as optional, so the
        // field union does not satisfy MyInfoPrefixCandidate structurally;
        // every saved field carries an id, and the helper only reads
        // _id/myInfo.attr/corppass.attr.
        question: `${getVerifiedQuestionPrefix(
          field as Parameters<typeof getVerifiedQuestionPrefix>[0],
          readOnly,
        )}${field.title}`,
        fieldType: field.fieldType,
        ...(field.fieldType === BasicField.Attachment && {
          allowMultiple: field.allowMultiple ?? false,
        }),
        ...(field.fieldType === BasicField.Children &&
          field.childrenSubFields?.length && {
            subFields: Object.fromEntries(
              field.childrenSubFields.map((attr) => [
                attr,
                { question: MYINFO_ATTRIBUTE_MAP[attr]?.description ?? attr },
              ]),
            ),
          }),
        ...(field.fieldType === BasicField.Table && {
          subFields: Object.fromEntries(
            field.columns.map((column) => [
              String(column._id),
              { question: column.title },
            ]),
          ),
        }),
      },
    ]),
  )
}
