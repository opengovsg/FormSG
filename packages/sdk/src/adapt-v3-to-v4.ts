import { generateUUID } from './util/crypto'
import {
  ADDRESS_SUBFIELD_KEYS,
  GENERIC_STRING_FIELD_TYPES,
} from './constants-v4'
import { AttachmentAnswerV3, FieldType, FormFieldsV3 } from './types'
import {
  AdaptV3ToV4Options,
  AddressAnswerV4,
  AnswerV4,
  AttachmentAnswerV4,
  CheckboxAnswerV4,
  ChildrenAnswerV4,
  FieldResponsesV4,
  FormFieldMeta,
  RadioAnswerV4,
  ResponseProvenance,
  SignatureAnswerV4,
  StringAnswerV4,
  TableAnswerV4,
  VerifiableAnswerV4,
  YesNoAnswerV4,
} from './types-v4'

const convertStringAnswer = (answer: string): StringAnswerV4 => {
  return { value: answer }
}

const convertYesNoAnswer = (answer: string): YesNoAnswerV4 => {
  if (answer !== 'Yes' && answer !== 'No') {
    throw new Error(`Invalid yes_no answer: ${answer}`)
  }
  return { value: answer as 'Yes' | 'No' }
}

const convertVerifiableAnswer = (answer: {
  value: string
  signature?: string
}): VerifiableAnswerV4 => {
  return {
    value: answer.value,
    ...(answer.signature !== undefined && { signature: answer.signature }),
  }
}

const convertRadioAnswer = (
  answer: { value: string } | { othersInput: string }
): RadioAnswerV4 => {
  if ('othersInput' in answer) {
    return { value: answer.othersInput, isOthersInput: true }
  }
  return { value: answer.value, isOthersInput: false }
}

const convertCheckboxAnswer = (answer: {
  value: string[]
  othersInput?: string
}): CheckboxAnswerV4 => {
  return {
    value: answer.value,
    ...(answer.othersInput !== undefined && {
      othersInput: answer.othersInput,
    }),
  }
}

const convertAttachmentAnswer = (
  answer: AttachmentAnswerV3
): AttachmentAnswerV4 => {
  if (!('hasBeenScanned' in answer)) return answer.answer
  return {
    value: answer.answer,
    hasBeenScanned: answer.hasBeenScanned,
    ...(answer.md5Hash !== undefined && { md5Hash: answer.md5Hash }),
  }
}

/**
 * Upper bounds on how much work one adaptV3ToV4 call can cause.
 *
 * V3 answers are loosely typed JSON, so the converters below check the
 * shape instead of trusting `length`. The per-answer limits sit far above
 * anything the form UI can produce — table rows are added one click at a
 * time and a children field holds one child with at most eight MyInfo
 * attributes — and the whole-call budget bounds the total output across
 * every answer in the body.
 */
export const MAX_V3_FIELDS = 1_000
export const MAX_V3_TABLE_ROWS = 10_000
export const MAX_V3_CHILDREN_CELLS = 10_000
export const MAX_V3_CHILD_FIELDS = 8
export const MAX_V3_TOTAL_CELLS = 50_000

type ConversionBudget = { cells: number }

const consumeBudget = (budget: ConversionBudget, cells: number): void => {
  budget.cells += cells
  if (budget.cells > MAX_V3_TOTAL_CELLS) {
    throw new Error(
      `Invalid responses: ${budget.cells} table rows and children cells exceeds ${MAX_V3_TOTAL_CELLS}`
    )
  }
}

const isStringRecord = (value: unknown): value is Record<string, string> =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value) &&
  Object.values(value).every((cell) => typeof cell === 'string')

const convertTableAnswer = (
  answer: Record<string, string>[],
  budget: ConversionBudget
): TableAnswerV4 => {
  if (!Array.isArray(answer)) {
    throw new Error('Invalid table answer: expected an array of rows')
  }
  if (answer.length > MAX_V3_TABLE_ROWS) {
    throw new Error(
      `Invalid table answer: ${answer.length} rows exceeds ${MAX_V3_TABLE_ROWS}`
    )
  }
  if (!answer.every(isStringRecord)) {
    throw new Error('Invalid table answer: expected rows of string values')
  }
  consumeBudget(budget, answer.length)
  const result: TableAnswerV4 = {}
  for (let i = 0; i < answer.length; i++) {
    const rowId = generateUUID()
    result[rowId] = { rowNum: i, value: answer[i] }
  }
  return result
}

const convertChildrenAnswer = (
  answer: {
    child: string[][]
    childFields: string[]
  },
  budget: ConversionBudget
): ChildrenAnswerV4 => {
  if (
    !Array.isArray(answer?.child) ||
    !Array.isArray(answer.childFields) ||
    !answer.child.every(Array.isArray)
  ) {
    throw new Error(
      'Invalid children answer: expected child and childFields arrays'
    )
  }
  if (
    answer.childFields.length > MAX_V3_CHILD_FIELDS ||
    !answer.childFields.every((attr) => typeof attr === 'string')
  ) {
    throw new Error(
      `Invalid children answer: expected at most ${MAX_V3_CHILD_FIELDS} childFields strings`
    )
  }
  if (answer.child.some((row) => row.length > answer.childFields.length)) {
    throw new Error(
      'Invalid children answer: a child has more values than childFields'
    )
  }
  // Output size is child.length × childFields.length, so cap the product.
  const cells = answer.child.length * answer.childFields.length
  if (cells > MAX_V3_CHILDREN_CELLS) {
    throw new Error(
      `Invalid children answer: ${cells} cells exceeds ${MAX_V3_CHILDREN_CELLS}`
    )
  }
  consumeBudget(budget, cells)
  const result: ChildrenAnswerV4 = {}
  for (let i = 0; i < answer.child.length; i++) {
    const childKey = `child${i}`
    const value: Record<string, { value: string; myInfo?: { attr: string } }> =
      {}
    for (let j = 0; j < answer.childFields.length; j++) {
      const attr = answer.childFields[j]
      value[attr] = {
        value: answer.child[i][j] ?? '',
        myInfo: { attr },
      }
    }
    result[childKey] = { value }
  }
  return result
}

const convertAddressAnswer = (answer: {
  addressSubFields: Record<string, string>
}): AddressAnswerV4 => {
  const subFields = answer.addressSubFields
  const result: Record<string, StringAnswerV4> = {}
  for (const key of ADDRESS_SUBFIELD_KEYS) {
    result[key] = { value: subFields[key] ?? '' }
  }
  return result as AddressAnswerV4
}

const convertSignatureAnswer = (answer: {
  type: string
  value: [number, number, number][][]
}): SignatureAnswerV4 => {
  return {
    value: answer.value,
    type: 'draw',
  }
}

/**
 * Derives question text from form field metadata, prefixing MyInfo fields.
 * Shared between V3→V4 adaptation and the V4 question backfill in
 * CryptoV3.decryptToV4 so the two stay consistent.
 */
export const deriveQuestionFromMeta = (meta?: FormFieldMeta): string =>
  meta?.myInfo ? `[Myinfo] ${meta.question ?? ''}` : (meta?.question ?? '')

// since v3 answer types when decrypted in sdk are not well-typed, we do best-effort conversion based on field type
const convertAnswer = (
  fieldType: FieldType,
  answer: FormFieldsV3[string]['answer'],
  budget: ConversionBudget
): AnswerV4 => {
  if (GENERIC_STRING_FIELD_TYPES.has(fieldType)) {
    return convertStringAnswer(answer as string)
  }

  switch (fieldType) {
    case 'yes_no':
      return convertYesNoAnswer(answer)
    case 'email':
    case 'mobile':
      return convertVerifiableAnswer(answer)
    case 'radiobutton':
      return convertRadioAnswer(answer)
    case 'checkbox':
      return convertCheckboxAnswer(answer)
    case 'attachment':
      return convertAttachmentAnswer(answer)
    case 'table':
      return convertTableAnswer(answer, budget)
    case 'children':
      return convertChildrenAnswer(answer, budget)
    case 'address':
      return convertAddressAnswer(answer)
    case 'signature':
      return convertSignatureAnswer(answer)
    default:
      throw new Error(`Invalid field type: ${String(fieldType)}`)
  }
}

/**
 * Converts V3 decrypted responses to V4 normalized shape.
 *
 * @param v3Responses - The V3 responses record (field ID → { fieldType, answer })
 * @param options - Optional provenance metadata to stamp on each response
 * @returns V4 responses record
 */
export function adaptV3ToV4(
  v3Responses: FormFieldsV3,
  options: AdaptV3ToV4Options = {}
): FieldResponsesV4 {
  const provenance: ResponseProvenance = options.provenance ?? {}
  const formFields: Record<string, FormFieldMeta> = options.formFields ?? {}

  const entries = Object.entries(v3Responses)
  if (entries.length > MAX_V3_FIELDS) {
    throw new Error(
      `Invalid responses: ${entries.length} fields exceeds ${MAX_V3_FIELDS}`
    )
  }

  const budget: ConversionBudget = { cells: 0 }
  const v4Responses: FieldResponsesV4 = {}

  for (const [fieldId, field] of entries) {
    const meta = formFields[fieldId]
    const myInfo = meta?.myInfo
    const question = deriveQuestionFromMeta(meta)

    v4Responses[fieldId] = {
      fieldType: field.fieldType,
      question,
      answer: convertAnswer(field.fieldType, field.answer, budget),
      provenance,
      ...(field.fieldType === 'attachment' &&
        typeof meta?.allowMultiple === 'boolean' && {
          allowMultiple: meta.allowMultiple,
        }),
      ...(myInfo && { myInfo }),
      ...(meta?.subFields && { subFields: meta.subFields }),
    }
  }

  return v4Responses
}
