import type { FormFieldMeta } from '@opengovsg/formsg-sdk'
import {
  EmailModeSubmissionBase,
  MultirespondentSubmissionBase,
  StorageModeSubmissionBase,
  SubmissionBase,
  SubmissionMetadata,
  SubmissionType,
  SubmittedStepSnapshotTokens,
  WebhookResponse,
} from 'formsg-shared/types/submission'
import mongoose, {
  Cursor as QueryCursor,
  Document,
  Model,
  QueryOptions,
} from 'mongoose'

import { EmailSubmissionContent } from 'src/app/modules/submission/email-submission/email-submission.types'
import { EncryptSubmissionContent } from 'src/app/modules/submission/encrypt-submission/encrypt-submission.types'
import { MultirespondentSubmissionContent } from 'src/app/modules/submission/multirespondent-submission/multirespondent-submission.types'
import {
  PaymentWebhookEventObject,
  WorkflowWebhookEventObject,
} from 'src/app/modules/webhook/webhook.types'

import { IFormSchema } from './form'
import { IPaymentSchema } from './payment'
import { IWorkflowEvent } from './workflow_event'

export interface WebhookData {
  formId: string
  submissionId: string
  encryptedContent: IEncryptedSubmissionSchema['encryptedContent']
  verifiedContent: IEncryptedSubmissionSchema['verifiedContent']
  version: IEncryptedSubmissionSchema['version']
  created: IEncryptedSubmissionSchema['created']
  attachmentDownloadUrls: Record<string, string>
  paymentContent?: PaymentWebhookEventObject | object
  workflowContent?: WorkflowWebhookEventObject
  encryptedSubmissionSecretKey?: string
  formFields?: Record<
    string,
    Pick<FormFieldMeta, 'question' | 'subFields' | 'fieldType'>
  >
}

export interface WebhookView {
  data: WebhookData
}

export type SubmissionWebhookInfo = {
  webhookUrl: string
  isRetryEnabled: boolean
  webhookView: WebhookView
  submittedStepSnapshotTokens?: (SubmittedStepSnapshotTokens | undefined)[]
  pendingSubmissionId?: string
}

export type FindFormsWithSubsAboveResult = {
  _id: IFormSchema['_id']
  count: number
}

type WithWebhookPopulation<T extends ISubmissionSchema> = Omit<
  T,
  'paymentId'
> & {
  form: {
    _id: IFormSchema['_id']
    webhook: IFormSchema['webhook']
  }
  // `undefined` for non-payment submissions,
  // null if the payment doc for the given `paymentId` cannot be found.
  paymentId?: IPaymentSchema | null
}

export type IPopulatedWebhookSubmission =
  | WithWebhookPopulation<IEncryptedSubmissionSchema>
  | WithWebhookPopulation<IMultirespondentSubmissionSchema>

export interface ISubmissionSchema extends SubmissionBase, Document {
  // `any` allows for population and correct typing
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  form: any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  paymentId: any

  created?: Date
}

export type IPendingSubmissionSchema = ISubmissionSchema

export type SaveIfSubmitterIdIsUniqueType = EmailSaveIfSubmitterIdIsUniqueType &
  EncryptSaveIfSubmitterIdIsUniqueType &
  MultirespondentSaveIfSubmitterIdIsUniqueType

type EmailSaveIfSubmitterIdIsUniqueType = (
  formId: string,
  submitterId: string,
  submissionContent: EmailSubmissionContent,
) => Promise<IEmailSubmissionSchema | null>

type EncryptSaveIfSubmitterIdIsUniqueType = (
  formId: string,
  submitterId: string,
  submissionContent: EncryptSubmissionContent,
  legacySubmitterId?: string,
) => Promise<IEncryptedSubmissionSchema | null>

type MultirespondentSaveIfSubmitterIdIsUniqueType = (
  formId: string,
  submitterId: string,
  zeroIndexedStepNumber: number,
  submissionContent: MultirespondentSubmissionContent,
  legacySubmitterId?: string,
) => Promise<
  (IMultirespondentSubmissionSchema & { _id: mongoose.Types.ObjectId }) | null
>

export interface ISubmissionModel extends Model<ISubmissionSchema> {
  findFormsWithSubsAbove(
    minSubCount: number,
  ): Promise<FindFormsWithSubsAboveResult[]>
  /**
   * Creates a new submission only if provided submitterId is unique.
   * This method ensures that isSingleSubmission is enforced.
   * @param submitterId uniquely identifies the submitter
   * @returns created submission if successful, null otherwise
   */
  saveIfSubmitterIdIsUnique: SaveIfSubmitterIdIsUniqueType

  /**
   * Retrieves webhook-related info for a given submission. Resolves via
   * the discriminator, so Encrypt and Multirespondent submissions are
   * both supported.
   * @param submissionId
   * @returns Object containing webhook destination and data
   */
  retrieveWebhookInfoById(
    submissionId: string,
  ): Promise<SubmissionWebhookInfo | null>

  /**
   * Adds a record of a webhook response to a submission. Resolves via
   * the discriminator, so Encrypt and Multirespondent submissions are
   * both supported.
   * @param submissionId ID of submission to update
   * @param webhookResponse Response data to push
   */
  addWebhookResponse(
    submissionId: string,
    webhookResponse: WebhookResponse,
  ): Promise<ISubmissionSchema | null>

  /**
   * Finds a single admin-viewable submission of a form by id, across both
   * Encrypt and Multirespondent submission types. Multirespondent forms
   * mode-migrated from storage mode retain their pre-migration encrypt
   * submissions, so the lookup must not be pinned to one discriminator.
   * Email submissions are deliberately excluded.
   * @param formId the id of the form the submission belongs to
   * @param submissionId the id of the submission to retrieve
   */
  findEncryptedOrMultirespondentSubmissionById(
    formId: string,
    submissionId: string,
  ): Promise<SubmissionData | null>

  /**
   * Returns a cursor over a form's admin-viewable submissions, spanning both
   * Encrypt and Multirespondent submission types in one sorted stream.
   * Multirespondent forms mode-migrated from storage mode retain their
   * pre-migration encrypt submissions, which a single discriminator cursor
   * cannot see. Email submissions are deliberately excluded.
   * @param formId the id of the form to stream submissions for
   * @param dateRange optional date range to limit submissions to
   */
  getEncryptedOrMultirespondentSubmissionCursorByFormId(
    formId: string,
    dateRange: {
      startDate?: string
      endDate?: string
      before?: string
    },
    isSortByLatest?: boolean,
    limit?: number,
  ): QueryCursor<SubmissionCursorData, QueryOptions<ISubmissionSchema>>

  /**
   * Returns metadata for a single admin-viewable submission of a form,
   * across both Encrypt and Multirespondent submission types. Encrypt
   * documents produce entries without mrf metadata, so they render like a
   * multirespondent submission with no workflow.
   * @param formId the id of the form the submission belongs to
   * @param submissionId the id of the submission
   */
  findEncryptedOrMultirespondentSingleMetadata(
    formId: string,
    submissionId: string,
  ): Promise<SubmissionMetadata | null>

  /**
   * Returns a page of metadata and the total count of a form's
   * admin-viewable submissions, spanning both Encrypt and Multirespondent
   * submission types so page rows and totals agree on mode-migrated forms.
   * Email submissions are deliberately excluded from both.
   * @param formId the id of the form to list metadata for
   */
  findAllEncryptedOrMultirespondentMetadataByFormId(
    formId: string,
    params?: {
      page?: number
      pageSize?: number
      startDate?: string
      endDate?: string
      before?: string
    },
  ): Promise<{
    metadata: SubmissionMetadata[]
    count: number
    nextCursor?: string
  }>
}

export interface IEmailSubmissionSchema
  extends EmailModeSubmissionBase, ISubmissionSchema {
  // Allows for population and correct typing
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  form: any
  submissionType: SubmissionType.Email
  getWebhookView(): Promise<null>
}
export interface IEncryptedSubmissionSchema
  extends StorageModeSubmissionBase, ISubmissionSchema {
  // Allows for population and correct typing
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  form: any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  paymentId: any

  submissionType: SubmissionType.Encrypt
  getWebhookView(): Promise<WebhookView>
}
export interface IMultirespondentSubmissionSchema
  extends MultirespondentSubmissionBase, ISubmissionSchema {
  // Allows for population and correct typing
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  form: any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  paymentId: any
  submissionType: SubmissionType.Multirespondent
  getWebhookView(): Promise<WebhookView>
  mrfVersion: number
  correctionClearFieldIds?: string[]
  workflowEvents: IWorkflowEvent[]
  stoppedAt?: Date
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  stoppedBy?: any
}

// When retrieving from database, the attachmentMetadata type becomes an object
// instead of a Map.
// Due to schema changes, some objects may not have attachmentMetadata key.
export type StorageModeSubmissionCursorData = Pick<
  IEncryptedSubmissionSchema,
  | 'submissionType'
  | 'encryptedContent'
  | 'verifiedContent'
  | 'paymentId'
  | 'created'
  | 'id'
  | 'version'
> & { attachmentMetadata?: Record<string, string> } & Document

export type MultirespondentSubmissionCursorData = Pick<
  IMultirespondentSubmissionSchema,
  | 'form_fields'
  | 'form_logics'
  | 'myInfoReadOnlyFields'
  | 'submissionType'
  | 'encryptedSubmissionSecretKey'
  | 'encryptedContent'
  | 'verifiedContent'
  | 'paymentId'
  | 'created'
  | 'id'
  | 'version'
  | 'mrfVersion'
  | 'workflowStep'
  | 'submittedSteps'
  | 'workflow'
  | 'stoppedAt'
> & { attachmentMetadata?: Record<string, string> } & Document

export type SubmissionCursorData =
  | StorageModeSubmissionCursorData
  | MultirespondentSubmissionCursorData

export type StorageModeSubmissionData = {
  submissionType: SubmissionType.Encrypt
} & Pick<
  IEncryptedSubmissionSchema,
  | 'encryptedContent'
  | 'verifiedContent'
  | 'attachmentMetadata'
  | 'paymentId'
  | 'created'
  | 'version'
> &
  Document

export type MultirespondentSubmissionData = {
  submissionType: SubmissionType.Multirespondent
} & Pick<
  IMultirespondentSubmissionSchema,
  | 'form_fields'
  | 'form_logics'
  | 'myInfoReadOnlyFields'
  | 'authType'
  | 'workflow'
  | 'submissionPublicKey'
  | 'encryptedSubmissionSecretKey'
  | 'encryptedContent'
  | 'verifiedContent'
  | 'attachmentMetadata'
  | 'paymentId'
  | 'created'
  | 'version'
  | 'workflowStep'
  | 'mrfVersion'
  | 'submittedSteps'
  | 'stepTokenHash'
  | 'encryptedStepToken'
  | 'correctionClearFieldIds'
  | 'workflowEvents'
  | 'stoppedAt'
> &
  Document

export type SubmissionData =
  | StorageModeSubmissionData
  | MultirespondentSubmissionData

export type IEmailSubmissionModel = Model<IEmailSubmissionSchema> &
  ISubmissionModel
export type IEncryptSubmissionModel = Model<IEncryptedSubmissionSchema> &
  ISubmissionModel & {
    /**
     * Return submission metadata for a single submissionId of form with formId.
     * @param formId formId to filter submissions for
     * @param submissionId specific submissionId to retrieve metadata for
     *
     * @returns submission metadata if available, `null` otherwise.
     */
    findSingleMetadata(
      formId: string,
      submissionId: string,
    ): Promise<SubmissionMetadata | null>

    /**
     * Returns all submission metadata of the form for the given formId. The
     * metadata returned is offset by the page and the pageSize options.
     * @param formId the form id to return submission metadata for
     * @param options.page the page of metadata list to return
     * @param options.pageSize the number of metadata per page
     *
     * @returns limited list of metadata, along with the total number of metadata count
     */
    findAllMetadataByFormId(
      formId: string,
      params?: {
        page?: number
        pageSize?: number
        startDate?: string
        endDate?: string
      },
    ): Promise<{
      metadata: SubmissionMetadata[]
      count: number
    }>

    /**
     * Returns a cursor for all submissions of the given formId. May further be
     * limited by a given date range provided both dateRange.startDate and
     * dateRange.endDate is valid.
     * @param formId the form id to return the submissions cursor for
     * @param dateRange optional. If provided, will limit the submissions to the given range
     * @returns a cursor to the submissions retrieved
     */
    getSubmissionCursorByFormId(
      formId: string,
      dateRange: {
        startDate?: string
        endDate?: string
      },
      isSortByLatest?: boolean,
      limit?: number,
    ): QueryCursor<
      StorageModeSubmissionCursorData,
      QueryOptions<ISubmissionModel>
    >

    findEncryptedSubmissionById(
      formId: string,
      submissionId: string,
    ): Promise<StorageModeSubmissionData | null>
  }

export type IMultirespondentSubmissionModel =
  Model<IMultirespondentSubmissionSchema> &
    ISubmissionModel & {
      /**
       * Return submission metadata for a single submissionId of form with formId.
       * @param formId formId to filter submissions for
       * @param submissionId specific submissionId to retrieve metadata for
       *
       * @returns submission metadata if available, `null` otherwise.
       */
      findSingleMetadata(
        formId: string,
        submissionId: string,
      ): Promise<SubmissionMetadata | null>

      /**
       * Returns all submission metadata of the form for the given formId. The
       * metadata returned is offset by the page and the pageSize options.
       * @param formId the form id to return submission metadata for
       * @param options.page the page of metadata list to return
       * @param options.pageSize the number of metadata per page
       *
       * @returns limited list of metadata, along with the total number of metadata count
       */
      findAllMetadataByFormId(
        formId: string,
        params?: {
          page?: number
          pageSize?: number
          startDate?: string
          endDate?: string
        },
      ): Promise<{
        metadata: SubmissionMetadata[]
        count: number
      }>

      /**
       * Returns a cursor for all submissions of the given formId. May further be
       * limited by a given date range provided both dateRange.startDate and
       * dateRange.endDate is valid.
       * @param formId the form id to return the submissions cursor for
       * @param dateRange optional. If provided, will limit the submissions to the given range
       * @returns a cursor to the submissions retrieved
       */
      getSubmissionCursorByFormId(
        formId: string,
        dateRange: {
          startDate?: string
          endDate?: string
        },
        isSortByLatest?: boolean,
        limit?: number,
      ): QueryCursor<MultirespondentSubmissionCursorData>

      findEncryptedSubmissionById(
        formId: string,
        submissionId: string,
      ): Promise<MultirespondentSubmissionData | null>
    }

export interface IWebhookResponseSchema extends WebhookResponse, Document {}
