import type { FieldResponsesV4 } from '@opengovsg/formsg-sdk'
import {
  FormFieldDto,
  FormLogic,
  FormResponseMode,
  PaymentFieldsDto,
  ProductItem,
  ResponseMetadata,
  SubmissionAttachmentsMap,
  TablesFilledIn,
} from 'formsg-shared/types'

import type { ResolvedMrfStepAuth } from '../../app/modules/submission/multirespondent-submission/step-auth'
import { IPopulatedMultirespondentForm } from '../form'
import { IMultirespondentSubmissionSchema } from '../submission'

export type ParsedMultirespondentSubmissionBody = {
  submissionSecretKey?: string
  stepToken?: string
  responses: FieldResponsesV4
  responseMetadata?: ResponseMetadata
  version: number
  workflowStep: number
  respondentEmails?: string[]
  paymentReceiptEmail?: string
  paymentProducts?: Array<ProductItem>
  payments?: PaymentFieldsDto
  /** Only for a new submission. */
  tablesPrefill?: TablesFilledIn
}

export type SnapshottedFormDef = Pick<
  IPopulatedMultirespondentForm,
  | 'emails'
  | 'stepOneEmailNotificationFieldId'
  | 'stepOneEmailNotificationFieldIds'
  | 'stepsToNotify'
  | 'admin'
  | 'webhook'
  | 'title'
  | 'workflow'
  | 'hasStatusTracker'
> & {
  _id: string
  form_fields: FormFieldDto[]
  form_logics: FormLogic[]
}

export type MultirespondentFormLoadedDto = {
  responseMode: FormResponseMode.Multirespondent
  formDef: IPopulatedMultirespondentForm
  snapshottedFormDef?: SnapshottedFormDef
  mrfSubmission?: IMultirespondentSubmissionSchema
  featureFlags: string[]
  respondentEmails?: string[]
  // Resolved by verifyMyInfoHashes, before the payload is encrypted.
  myInfoReadOnlyFields?: string[]
  // Set by verifyMrfStepAuth when the submission's saved workflow uses step login.
  stepAuth?: ResolvedMrfStepAuth
  // This step's identity answers, filled from its verified login.
  loginFilledFieldIds?: string[]
}

export type MultirespondentFormCompleteDto = MultirespondentFormLoadedDto & {
  encryptedPayload: MultirespondentSubmissionDto
  verifiedContentPlaintext?: Record<string, string>
}

export type MultirespondentSubmissionDto = {
  // responses: Pick<
  //   EmailResponse | MobileResponse,
  //   'fieldType' | '_id' | 'answer' | 'signature'
  // >[]
  submissionPublicKey: string
  encryptedSubmissionSecretKey: string
  encryptedContent: string
  verifiedContent?: string
  submissionSecretKey: string
  attachments?: SubmissionAttachmentsMap
  version: number
  responseMetadata?: ResponseMetadata
  workflowStep: number
  hashedSubmitterId?: string
  legacyHashedSubmitterId?: string
  submitterId?: string
  myInfoReadOnlyFields?: string[]
  responses: FieldResponsesV4
  mrfVersion: number
  stepToken?: string
  stepTokenHash?: string
  encryptedStepToken?: string
  paymentReceiptEmail?: string
  paymentProducts?: Array<ProductItem>
  payments?: PaymentFieldsDto
}
