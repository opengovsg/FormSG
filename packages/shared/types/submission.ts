import type { Opaque, RequireAtLeastOne } from 'type-fest'
import { z } from 'zod'

import { ErrorDto, SuccessMessageDto } from './core'
import { FormFieldDto, MyInfoAttribute, PaymentFieldsDto } from './field'
import { FormAuthType, StrippedFormFieldDto } from './form/form'
import { DateString } from './generic'
import { EmailResponse, FieldResponse, MobileResponse } from './response'
import { PaymentStatus } from './payment'
import {
  FormWorkflowDto,
  LogicDto,
  ProductItem,
  StrippedFormWorkflowDto,
} from './form'
import { ErrorCode } from './errorCodes'
import { WorkflowEventDto } from './workflow-event'
export type SubmissionId = Opaque<string, 'SubmissionId'>
export const SubmissionId = z.string() as unknown as z.Schema<SubmissionId>

export enum SubmissionType {
  Email = 'emailSubmission',
  Encrypt = 'encryptSubmission',
  Multirespondent = 'multirespondentSubmission',
}

export const ResponseMetadata = z.object({
  responseTimeMs: z.number(),
  numVisibleFields: z.number(),
})

export type ResponseMetadata = z.infer<typeof ResponseMetadata>

export const WebhookResponse = z.object({
  webhookUrl: z.string(),
  signature: z.string(),
  response: z.object({
    status: z.number(),
    headers: z.string(),
    data: z.string(),
  }),
})

export type WebhookResponse = z.infer<typeof WebhookResponse>

/**
 * Auth types that forms can no longer be set to, but which remain on
 * submissions and pending submissions stored before they were removed.
 * Kept so those documents still pass schema validation when re-saved.
 */
export enum LegacySubmissionAuthType {
  SGID = 'SGID',
  SGID_MyInfo = 'SGID_MyInfo',
}

// Single source of truth for the auth types a stored submission may hold.
export const SubmissionAuthType = z.nativeEnum({
  ...FormAuthType,
  ...LegacySubmissionAuthType,
})
export type SubmissionAuthType = z.infer<typeof SubmissionAuthType>

export const SubmissionBase = z.object({
  form: z.string(),
  authType: SubmissionAuthType,
  submitterId: z.string().optional(),
  myInfoFields: z.array(z.nativeEnum(MyInfoAttribute)).optional(),
  myInfoReadOnlyFields: z.array(z.string()).optional(),
  submissionType: z.nativeEnum(SubmissionType),
  responseMetadata: ResponseMetadata.optional(),
  webhookResponses: z.array(WebhookResponse).optional(),
})
export type SubmissionBase = z.infer<typeof SubmissionBase>

/**
 * Email mode submission typings as stored in the database.
 */
export interface EmailModeSubmissionBase extends SubmissionBase {
  submissionType: SubmissionType.Email
  recipientEmails: string[]
  responseHash: string
  responseSalt: string
  hasBounced: boolean
}

/**
 * Storage mode submission typings as stored in the database.
 */

export const StorageModeSubmissionBase = SubmissionBase.extend({
  submissionType: z.literal(SubmissionType.Encrypt),
  encryptedContent: z.string(),
  verifiedContent: z.string().optional(),
  attachmentMetadata: z.map(z.string(), z.string()).optional(),
  version: z.number(),
  paymentId: z.string().optional(),
})

export type StorageModeSubmissionBase = z.infer<
  typeof StorageModeSubmissionBase
>

/**
 * Multirespondent submission typings as stored in the database.
 */

export enum WorkflowStatus {
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
}

export const ApprovalStatus = z.enum([
  WorkflowStatus.APPROVED,
  WorkflowStatus.REJECTED,
])

const SubmittedStepSnapshotTokens = z.object({
  v4: z.string().optional(),
  v1: z.string().optional(),
})

export type SubmittedStepSnapshotTokens = z.infer<
  typeof SubmittedStepSnapshotTokens
>

const SubmittedNonApprovalStep = z.object({
  isApproval: z.literal(false),
  submittedAt: z.string().datetime({ precision: 3 }),
  nextStepRecipientEmails: z.array(z.string()).optional(),
  submitterId: z.string().optional(),
  snapshotTokens: SubmittedStepSnapshotTokens.optional(),
})

export type SubmittedNonApprovalStep = z.infer<typeof SubmittedNonApprovalStep>

const SubmittedApprovalStep = SubmittedNonApprovalStep.extend({
  isApproval: z.literal(true),
  status: ApprovalStatus,
})

export type SubmittedApprovalStep = z.infer<typeof SubmittedApprovalStep>

export const SubmittedStep = z.discriminatedUnion('isApproval', [
  SubmittedApprovalStep,
  SubmittedNonApprovalStep,
])

export type SubmittedStep = z.infer<typeof SubmittedStep>

export type SubmittedStepField =
  | keyof SubmittedNonApprovalStep
  | keyof SubmittedApprovalStep

/**
 * The boundaries at which `submittedSteps` leaves the server.
 * - `webhook`: the array shipped verbatim inside `workflowContent`.
 * - `public`: unauthenticated responses reachable by submission id (eg, status tracking link).
 * - `admin`: authenticated admin queries.
 */
export type SubmittedStepBoundary = 'webhook' | 'public' | 'admin'

export const SUBMITTED_STEP_VISIBILITY = {
  isApproval: { webhook: true, public: true, admin: true },
  submittedAt: { webhook: true, public: true, admin: true },
  status: { webhook: true, public: true, admin: true },
  nextStepRecipientEmails: {
    webhook: true,
    public: false,
    admin: true,
  },
  submitterId: { webhook: false, public: false, admin: false },
  snapshotTokens: { webhook: false, public: false, admin: false },
} as const satisfies Record<
  SubmittedStepField,
  Record<SubmittedStepBoundary, boolean>
>

type SubmittedStepVisibility = typeof SUBMITTED_STEP_VISIBILITY

type VisibleFieldsAt<B extends SubmittedStepBoundary> = {
  [K in keyof SubmittedStepVisibility]: SubmittedStepVisibility[K][B] extends true
    ? K
    : never
}[keyof SubmittedStepVisibility]

/**
 * Distributes over the discriminated union so each member keeps only the fields
 * it actually declares that are visible at boundary `B`.
 */
type ProjectSubmittedStep<
  S,
  B extends SubmittedStepBoundary,
> = S extends unknown ? Pick<S, Extract<keyof S, VisibleFieldsAt<B>>> : never

export type WebhookSubmittedStep = ProjectSubmittedStep<
  SubmittedStep,
  'webhook'
>

export type PublicSubmittedStep = ProjectSubmittedStep<SubmittedStep, 'public'>

export type AdminSubmittedStep = ProjectSubmittedStep<SubmittedStep, 'admin'>

export const MultirespondentSubmissionBase = SubmissionBase.extend({
  // Store the form fields and logic here, to use as reference for future
  // submitters. Don't bother to validate since this is injected by the backend.
  form_fields: z.custom<FormFieldDto[]>(),
  form_logics: z.custom<LogicDto[]>(),
  workflow: z.custom<FormWorkflowDto>(),

  submissionType: z.literal(SubmissionType.Multirespondent),
  submissionPublicKey: z.string(),
  encryptedSubmissionSecretKey: z.string(),
  encryptedContent: z.string(),
  verifiedContent: z.string().optional(),
  attachmentMetadata: z.map(z.string(), z.string()).optional(),
  version: z.number(),
  workflowStep: z.number(),
  mrfVersion: z.number().optional(),
  submittedSteps: z.array(SubmittedStep).optional(),
  // RATIONALE: optional for backwards compatibility on
  // in-flight mrf steps which do not have a step token at time of creation.
  stepTokenHash: z.string().optional(),
  encryptedStepToken: z.string().optional(),
})

export type MultirespondentSubmissionBase = z.infer<
  typeof MultirespondentSubmissionBase
>

export const SubmissionPaymentDto = z.object({
  id: z.string(),
  paymentIntentId: z.string(),
  email: z.string(),
  products: z
    .array(
      z.object({
        name: z.string(),
        quantity: z.number(),
      }),
    )
    .optional(),
  amount: z.number(),
  status: z.nativeEnum(PaymentStatus),

  paymentDate: z.string(),
  transactionFee: z.number(),
  receiptUrl: z.string(),

  payoutId: z.string().optional(),
  payoutDate: z.string().optional(),
})
export type SubmissionPaymentDto = z.infer<typeof SubmissionPaymentDto>

export type SubmissionDtoBase = {
  submissionType: SubmissionType.Encrypt | SubmissionType.Multirespondent
  refNo: SubmissionId
  submissionTime: string
  /** The form is connected to Tables, which did not confirm this response. */
  isNotSentToTables?: true
}

export type StorageModeSubmissionDto = SubmissionDtoBase & {
  submissionType: SubmissionType.Encrypt
  content: string
  verified?: string
  attachmentMetadata: Record<string, string>
  payment?: SubmissionPaymentDto
  version: number
}

export type MultirespondentSubmissionDto = SubmissionDtoBase & {
  submissionType: SubmissionType.Multirespondent
  payment?: SubmissionPaymentDto
  form_fields: FormFieldDto[]
  form_logics: LogicDto[]
  // Step 1's login, copied from the form with the workflow
  authType: SubmissionAuthType
  workflow: FormWorkflowDto
  verifiedContent?: string
  submissionPublicKey: string
  encryptedSubmissionSecretKey: string
  encryptedStepToken?: string
  encryptedContent: string
  attachmentMetadata: Record<string, string>
  workflowStep: number

  version: number
  mrfVersion: number

  mrfMeta: SubmissionMrfMetadata
  submittedSteps?: AdminSubmittedStep[]
  workflowEvents?: WorkflowEventDto[]
}

export type PublicMultirespondentSubmissionDto = Omit<
  MultirespondentSubmissionDto,
  | 'authType'
  | 'workflow'
  | 'form_fields'
  | 'encryptedStepToken'
  | 'payment'
  | 'submittedSteps'
  | 'workflowEvents'
> & {
  correctionClearFieldIds?: string[]
  form_fields: StrippedFormFieldDto[]
  workflow: StrippedFormWorkflowDto
  encryptedStepToken: undefined
  submittedSteps?: undefined
  workflowEvents?: undefined
}

export type SubmissionDto =
  | StorageModeSubmissionDto
  | MultirespondentSubmissionDto

export const StorageModeSubmissionStreamDto = StorageModeSubmissionBase.pick({
  submissionType: true,
  encryptedContent: true,
  verifiedContent: true,
  version: true,
}).extend({
  attachmentMetadata: z.record(z.string(), z.string()),
  payment: z.optional(SubmissionPaymentDto),
  _id: SubmissionId,
  created: DateString,
})

export type StorageModeSubmissionStreamDto = z.infer<
  typeof StorageModeSubmissionStreamDto
>

export const MultirespondentSubmissionStreamDto =
  MultirespondentSubmissionBase.pick({
    submissionType: true,
    form_fields: true,
    form_logics: true,
    encryptedSubmissionSecretKey: true,
    encryptedContent: true,
    verifiedContent: true,
    version: true,
    mrfVersion: true,
  }).extend({
    attachmentMetadata: z.record(z.string(), z.string()),
    payment: z.optional(SubmissionPaymentDto),
    _id: SubmissionId,
    created: DateString,
    mrfMeta: z.object({
      workflowCurrentStepNumber: z.number(),
      workflowNumTotalSteps: z.number(),
      workflowStatus: z.nativeEnum(WorkflowStatus).optional(),
      lastSubmittedAt: z.string().optional(),
      hasNextStepRecipientEmails: z.boolean(),
      stoppedAt: z.string().optional(),
    }),
  })

export type MultirespondentSubmissionStreamDto = z.infer<
  typeof MultirespondentSubmissionStreamDto
>

export const SubmissionStreamDto = z.discriminatedUnion('submissionType', [
  StorageModeSubmissionStreamDto,
  MultirespondentSubmissionStreamDto,
])

export type SubmissionStreamDto = z.infer<typeof SubmissionStreamDto>

export type SubmissionPaymentMetadata = {
  payoutDate: string | null
  paymentAmt: number
  transactionFee: number | null
  email: string
} | null

export type SubmissionMrfMetadata =
  | {
      workflowCurrentStepNumber: number
      workflowNumTotalSteps: number
      workflowStatus: WorkflowStatus | undefined // `undefined` is due to submissions before this PR not storing this value
      lastSubmittedAt: string | undefined
      hasNextStepRecipientEmails: boolean
      stoppedAt?: string
    }
  | undefined

export type SubmissionMetadata = {
  number: number
  refNo: SubmissionId
  /** Not a DateString, format is `Do MMM YYYY, h:mm:ss a` */
  submissionTime: string
  payments: SubmissionPaymentMetadata
  mrf?: SubmissionMrfMetadata
  /** The form is connected to Tables, which did not confirm this response. */
  isNotSentToTables?: true
}

export type SubmissionMetadataList = {
  metadata: SubmissionMetadata[]
  count: number
  /** The newest-first page's last `created`, to pass as the next `before` */
  nextCursor?: string
}

export type SubmissionResponseDto = SuccessMessageDto & {
  submissionId: string
  // Timestamp is given as ms from epoch
  timestamp: number

  // payment form only fields
  paymentData?: PaymentSubmissionData

  // mrf only fields
  mrfStep?: number
}

export type SubmissionErrorDto = ErrorDto & {
  spcpSubmissionFailure?: true
  errorCodes?: ErrorCode[]
}

export type SubmissionCountQueryDto =
  | {
      startDate: DateString
      endDate: DateString
    }
  | undefined

export const MAX_SUBMISSION_METADATA_PAGE_SIZE = 10000

export type FormSubmissionMetadataQueryDto = RequireAtLeastOne<
  {
    page: number
    submissionId: string
  },
  'page' | 'submissionId'
> & {
  pageSize?: number
  startDate?: string
  endDate?: string
  before?: string
}

/**
 * Shape of email form submissions
 */
export type EmailModeSubmissionContentDto = {
  responses: FieldResponse[]
}

export type SubmissionAttachment = {
  encryptedFile?: {
    binary: string
    nonce: string
    submissionPublicKey: string
  }
}

export type SubmissionAttachmentsMap = Record<
  FormFieldDto['_id'],
  SubmissionAttachment
>

export type StorageModeSubmissionContentDto = {
  // Storage mode only allows
  // 1. verifiable responses in order to validate signatures.
  // 2. email fields with autoreply to send form fillers their response.
  responses: Pick<
    EmailResponse | MobileResponse,
    'fieldType' | '_id' | 'answer' | 'signature'
  >[]
  encryptedContent: string
  attachments?: SubmissionAttachmentsMap
  paymentReceiptEmail?: string
  paymentProducts?: Array<ProductItem>
  version: number
  responseMetadata?: ResponseMetadata
  payments?: PaymentFieldsDto
  respondentEmails?: string[]
}

export type PaymentSubmissionData = {
  paymentId: string
}

export type StatusTrackerData = {
  submittedSteps: PublicSubmittedStep[] | undefined
  workflow: StrippedFormWorkflowDto
  responseId: string | undefined
  form: string
  stoppedAt?: string
}

// TODO: (Kill Email Mode) Remove this route after kill email mode is fully implemented.
export type AdminUseEmailModeFeedbackDto = {
  reason: {
    value: string[] | false
    othersInput?: string
  }
  adminEmail?: string
}
