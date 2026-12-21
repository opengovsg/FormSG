import {
  DecryptedFile,
  DecryptParamsV3,
  EncryptedContent,
  FieldType,
} from './types'

// TODO: provenance shape may be updated when it is implemented
export type ResponseProvenance = {
  submittedAt?: string
  stepNumber?: number
  /**
   * Server-stamped after the submitted answer was verified: a MyInfo answer
   * against the hashes saved at prefill time, or an NRIC/UEN identity answer
   * against the Singpass/Corppass login. Never client-supplied; absent when
   * no verification happened (e.g. user-filled child records). Submissions
   * made before this covered all MyInfo fields carry it on Children only.
   */
  myinfoVerified?: boolean
}

export type PreviousAnswer = {
  answer: AnswerV4
  provenance?: ResponseProvenance
}

/** Answer Types */

export type StringAnswerV4 = { value: string }
export type YesNoAnswerV4 = { value: 'Yes' | 'No' }
export type VerifiableAnswerV4 = { value: string; signature?: string }
export type RadioAnswerV4 = { value: string; isOthersInput: boolean }
export type CheckboxAnswerV4 = { value: string[]; othersInput?: string }
type AttachmentMetadata = {
  hasBeenScanned: boolean
  md5Hash?: string
}
export type AttachmentFileV4 = AttachmentMetadata & {
  filename: string
}
/** Files keyed by a random ID that stays with each file across workflow steps. */
export type AttachmentFilesAnswerV4 = {
  [fileId: string]: { order: number; value: AttachmentFileV4 }
}
export type SingleAttachmentAnswerV4 = AttachmentMetadata & { value: string }
export type AttachmentAnswerV4 =
  | SingleAttachmentAnswerV4
  | AttachmentFilesAnswerV4
export type TableRowV4 = {
  rowNum: number
  value: { [columnId: string]: string | number }
}
export type TableAnswerV4 = { [rowId: string]: TableRowV4 }
export type ChildSubFieldAnswerV4 = {
  value: string
  myInfo?: { attr: string }
}
export type ChildEntryV4 = {
  value: { [attr: string]: ChildSubFieldAnswerV4 }
  type?: string
}
export type ChildrenAnswerV4 = { [childKey: string]: ChildEntryV4 }
export type AddressAnswerV4 = {
  postalCode: StringAnswerV4
  blockNumber: StringAnswerV4
  streetName: StringAnswerV4
  buildingName: StringAnswerV4
  levelNumber: StringAnswerV4
  unitNumber: StringAnswerV4
}
export type SignatureAnswerV4 = {
  value: [number, number, number][][]
  type: 'draw'
}

export type MyInfoMetaV4 = { attr: string }

export type AnswerV4 =
  | StringAnswerV4
  | YesNoAnswerV4
  | VerifiableAnswerV4
  | RadioAnswerV4
  | CheckboxAnswerV4
  | AttachmentAnswerV4
  | TableAnswerV4
  | ChildrenAnswerV4
  | AddressAnswerV4
  | SignatureAnswerV4

export type FieldResponseV4 = {
  fieldType: FieldType
  answer: AnswerV4
  /** Attachment questions only, when provided by the webhook. */
  allowMultiple?: boolean
  question: string
  subFields?: Record<string, SubFieldMeta>
  provenance: ResponseProvenance
  previousAnswers?: PreviousAnswer[]
  myInfo?: MyInfoMetaV4
}

export type FieldResponsesV4 = Record<string, FieldResponseV4>

type BaseFieldResponseV4 = {
  provenance: ResponseProvenance
  previousAnswers?: PreviousAnswer[]
  myInfo?: MyInfoMetaV4
  question: string
  subFields?: Record<string, SubFieldMeta>
}

export type StringFieldResponseV4 = BaseFieldResponseV4 & {
  fieldType:
    | 'section'
    | 'number'
    | 'decimal'
    | 'textfield'
    | 'textarea'
    | 'homeno'
    | 'dropdown'
    | 'rating'
    | 'nric'
    | 'uen'
    | 'date'
    | 'country_region'
  answer: StringAnswerV4
}

export type YesNoFieldResponseV4 = BaseFieldResponseV4 & {
  fieldType: 'yes_no'
  answer: YesNoAnswerV4
}

export type VerifiableFieldResponseV4 = BaseFieldResponseV4 & {
  fieldType: 'email' | 'mobile'
  answer: VerifiableAnswerV4
}

export type RadioFieldResponseV4 = BaseFieldResponseV4 & {
  fieldType: 'radiobutton'
  answer: RadioAnswerV4
}

export type CheckboxFieldResponseV4 = BaseFieldResponseV4 & {
  fieldType: 'checkbox'
  answer: CheckboxAnswerV4
}

export type AttachmentFieldResponseV4 = BaseFieldResponseV4 & {
  fieldType: 'attachment'
  allowMultiple?: boolean
  answer: AttachmentAnswerV4
}

export type TableFieldResponseV4 = BaseFieldResponseV4 & {
  fieldType: 'table'
  answer: TableAnswerV4
}

export type ChildrenFieldResponseV4 = BaseFieldResponseV4 & {
  fieldType: 'children'
  answer: ChildrenAnswerV4
}

export type AddressFieldResponseV4 = BaseFieldResponseV4 & {
  fieldType: 'address'
  answer: AddressAnswerV4
}

export type SignatureFieldResponseV4 = BaseFieldResponseV4 & {
  fieldType: 'signature'
  answer: SignatureAnswerV4
}

export type FormFieldV4 =
  | StringFieldResponseV4
  | YesNoFieldResponseV4
  | VerifiableFieldResponseV4
  | RadioFieldResponseV4
  | CheckboxFieldResponseV4
  | AttachmentFieldResponseV4
  | TableFieldResponseV4
  | ChildrenFieldResponseV4
  | AddressFieldResponseV4
  | SignatureFieldResponseV4

export type FormFieldsV4 = Record<string, FormFieldV4>

/** Labels for components of a field, keyed by their stable IDs. */
export type SubFieldMeta = { question: string }

export type FormFieldMeta = {
  subFields?: Record<string, SubFieldMeta>
  question: string
  /** Absent on payloads sent before field types were included. */
  fieldType?: FieldType
  /** Attachment fields only. Older webhooks may omit this flag. */
  allowMultiple?: boolean
  myInfo?: { attr: string }
}

export type AdaptV3ToV4Options = {
  /** Provenance to stamp on every converted response. */
  provenance?: ResponseProvenance
  /** Form field definitions keyed by field ID, used to populate question text and myInfo. */
  formFields?: Record<string, FormFieldMeta>
}

// --------------- Decrypted content V4 ---------------

export interface DecryptParamsV4 extends DecryptParamsV3 {
  /** Original question titles from the submission snapshot. */
  formFields?: Record<
    string,
    Pick<
      FormFieldMeta,
      'question' | 'subFields' | 'fieldType' | 'allowMultiple'
    >
  >
  attachmentDownloadUrls?: EncryptedAttachmentRecordsV4
}

/** Download URLs keyed by field ID. A multi-file question keys its URLs by file ID. */
export type EncryptedAttachmentRecordsV4 = Record<
  string,
  string | Record<string, string>
>

/** Decrypted files keyed like `EncryptedAttachmentRecordsV4`. */
export type DecryptedAttachmentsV4 = Record<
  string,
  DecryptedFile | Record<string, DecryptedFile>
>

/** Admin submission decryption can include a step token; webhooks never do. */
export interface DecryptParamsV4WithStepToken extends DecryptParamsV4 {
  encryptedStepToken?: EncryptedContent
}

export type DecryptedContentV4 = {
  submissionSecretKey: string
  responses: FieldResponsesV4
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  verified?: Record<string, any>
}

/** Admin submission decryption can return a step token; webhooks never do. */
export type DecryptedContentV4WithStepToken = DecryptedContentV4 & {
  stepToken?: string
}

export type DecryptedContentAndAttachmentsV4 = {
  content: DecryptedContentV4
  attachments: DecryptedAttachmentsV4
}
