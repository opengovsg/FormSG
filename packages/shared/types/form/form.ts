import { PublicUserDto, UserDto } from '../user'
import {
  BasicField,
  FormField,
  FormFieldDto,
  MyInfoChildData,
  TranslationMapping,
} from '../field'

import { FormLogo } from './form_logo'
import type { Except, Merge, Tagged, PartialDeep } from 'type-fest'
import {
  ADMIN_FORM_META_FIELDS,
  EMAIL_FORM_SETTINGS_FIELDS,
  EMAIL_PUBLIC_FORM_FIELDS,
  MULTIRESPONDENT_FORM_SETTINGS_FIELDS,
  MULTIRESPONDENT_PUBLIC_FORM_FIELDS,
  STORAGE_FORM_SETTINGS_FIELDS,
  STORAGE_PUBLIC_FORM_FIELDS,
} from '../../constants/form'
import { DateString } from '../generic'
import { CheckboxFieldResponsesV3 } from '../response-v3'
import { FormLogic, LogicDto } from './form_logic'
import {
  PaymentCardBrand,
  PaymentChannel,
  PaymentMethodType,
  PaymentType,
} from '../payment'
import { Product } from './product'
import {
  FormWorkflow,
  FormWorkflowDto,
  FormWorkflowStepDto,
  StrippedFormWorkflowDto,
} from './workflow'
import { ErrorCode } from '../errorCodes'
import {
  TablesNricUse,
  TablesPrefilledAnswers,
  TablesPrefillRecord,
} from '../tables'

import type { Schema } from 'mongoose'

export type FormId = Tagged<string, 'FormId'>

export enum FormColorTheme {
  Blue = 'blue',
  Red = 'red',
  Green = 'green',
  Orange = 'orange',
  Brown = 'brown',
  Grey = 'grey',
}

export type FormPermission = {
  id?: string
  email: string
  write: boolean
}

export type TranslationOptionMapping = {
  language: Language
  translation: string[]
}

export type FormStartPage = {
  logo: FormLogo
  colorTheme: FormColorTheme
  estTimeTaken?: number
  paragraph?: string
  paragraphTranslations?: TranslationMapping[]
}

export type FormEndPage = {
  title: string
  paragraph?: string
  buttonLink?: string
  buttonText: string
  paymentTitle: string
  paymentParagraph: string
  titleTranslations?: TranslationMapping[]
  paragraphTranslations?: TranslationMapping[]
}

export enum FormAuthType {
  NIL = 'NIL',
  SP = 'SP',
  CP = 'CP',
  MyInfo = 'MyInfo',
}

export enum Language {
  ENGLISH = 'en-SG',
  CHINESE = 'zh-SG',
  MALAY = 'ms-SG',
  TAMIL = 'ta-SG',
}

export enum FormStatus {
  Private = 'PRIVATE',
  Public = 'PUBLIC',
  Archived = 'ARCHIVED',
}

export type FormSupportedLanguages = {
  nextSupportedLanguages?: Language[]
  selectedLanguage?: Language | null
}

export type FormWebhookFormat = 'v1' | 'v4'

export const FORMAT_FOR_PLUMBER_WEBHOOKS: FormWebhookFormat = 'v4'

export type FormWebhook = {
  url: string
  isRetryEnabled: boolean
  /**
   * MRF only. Present iff set by the admin, or pinned when a generic URL was first set.
   * Plumber always receives V4; generic consumers resolve an absent format to V1.
   */
  webhookFormat?: FormWebhookFormat
}

export enum FormResponseMode {
  Encrypt = 'encrypt',
  Email = 'email',
  Multirespondent = 'multirespondent',
}

export enum FormOrigin {
  Paper = 'paper',
  DigitalNew = 'digitalNew',
  DigitalExisting = 'digitalExisting',
  DigitalEmail = 'digitalEmail',
  DigitalDocument = 'digitalDocument',
  DigitalSpreadsheet = 'digitalSpreadsheet',
  DigitalFormBuilder = 'digitalFormbuilder',
}

export interface FormMetadata {
  mfb_text_prompt_count?: number
  num_mrf_reminder_emails_sent?: number
  mfb_vision_prompt_count?: number
  template_form_id?: Schema.Types.ObjectId
  delimiter?: string
  formOrigins?: CheckboxFieldResponsesV3
}

export type FormPaymentsChannel = {
  payment_methods?: PaymentMethodType[]
  channel: PaymentChannel
  target_account_id: string
  publishable_key: string
  /**
   * Merchant category codes to apply per card brand when this form's payments
   * are confirmed on the server. Not writable through form settings.
   */
  mcc_by_card_brand?: Partial<Record<PaymentCardBrand, string>>
}

export interface PaymentTypeBase {
  payment_type: PaymentType

  amount_cents?: number
  min_amount?: number
  max_amount?: number

  products?: Array<Product>
  products_meta?: {
    multi_product?: boolean
  }
}

interface VariablePaymentsField extends PaymentTypeBase {
  payment_type: PaymentType.Variable
  min_amount: number
  max_amount: number
}

interface FixedPaymentField extends PaymentTypeBase {
  payment_type: PaymentType.Fixed
  amount_cents: number
}

export interface ProductsPaymentField extends PaymentTypeBase {
  payment_type: PaymentType.Products
  products: Array<Product>
  products_meta?: {
    multi_product: boolean
  }
}

export type FormPaymentsField = {
  enabled: boolean
  description?: string
  name?: string
  gst_enabled?: boolean
  // This amount overrides global minimum value
  // https://linear.app/ogp/issue/FRM-1720/add-feature-flag-to-allow-10-cents-as-minimum-value-on-form-level
  global_min_amount_override?: number
} & (VariablePaymentsField | FixedPaymentField | ProductsPaymentField)

export type FormBusinessField = {
  address?: string
  gstRegNo?: string
}

export enum SavedViewSortDirection {
  Ascending = 'asc',
  Descending = 'desc',
}

/**
 * A named snapshot of the responses table's filter, sort and column choices.
 *
 * Column and field references are stored as ids and resolved when the view is
 * applied, so a view survives its fields being deleted. An omitted list means
 * "no constraint", which keeps older views showing fields added since.
 */
/** Rows whose value in the column contains `text`, ignoring case. */
export interface SavedViewTextFilter {
  columnId: string
  text: string
}

export interface SavedViewValuesFilter {
  columnId: string
  values: string[]
}

export type SavedViewColumnFilter = SavedViewTextFilter | SavedViewValuesFilter

export interface FormSavedView {
  _id: string
  name: string
  filter?: {
    startDate?: DateString
    endDate?: DateString
    /** Every filter must match, so each one narrows the rows. */
    columnFilters?: SavedViewColumnFilter[]
  }
  sort?: {
    columnId: string
    direction: SavedViewSortDirection
  }
  columnIds?: string[]
}

export type FormSavedViewInput = Omit<FormSavedView, '_id'>

export interface FormBase {
  savedViews?: FormSavedView[]
  title: string
  admin: UserDto['_id']

  form_fields: FormField[]
  form_logics: FormLogic[]
  permissionList: FormPermission[]

  startPage: FormStartPage
  endPage: FormEndPage

  isSaveDraftEnabled: boolean
  hasCaptcha: boolean
  hasIssueNotification: boolean
  isEmailJsonDisabled?: boolean
  authType: FormAuthType
  isSubmitterIdCollectionEnabled: boolean
  isSingleSubmission: boolean
  hasRespondentCopy: boolean

  status: FormStatus

  inactiveMessage: string
  submissionLimit: number | null
  /**
   * Instant at which the form stops accepting responses, or `null` if it has no
   * scheduled closure. Nullable rather than optional so that `null` is the only
   * representation of "no closure" on the wire.
   */
  closeAt: DateString | null
  isListed: boolean

  esrvcId?: string
  noSmsLimit?: boolean
  /**
   * LEGACY: Was previously used for sending with the correct Twilio.
   * @deprecated Twilio support is removed and replaced with postman-sms.
   * This is retained since DB records may still contain this field for backward compatibility.
   */
  msgSrvcName?: string

  webhook: FormWebhook

  responseMode: FormResponseMode

  goLinkSuffix?: string

  metadata?: FormMetadata
  hasMultiLang?: boolean
  supportedLanguages?: Language[]
}

export interface EmailFormBase extends FormBase {
  responseMode: FormResponseMode.Email
  emails: string[]
  isForceConvertToStorageMode?: boolean
}

export interface WhitelistedSubmitterIds {
  isWhitelistEnabled: boolean
}

export interface WhitelistedSubmitterIdsWithReferenceOid extends WhitelistedSubmitterIds {
  encryptedWhitelistedSubmitterIds: string // Object id of the encrypted whitelist
}

export interface PaymentFormBase extends FormBase {
  payments_channel: FormPaymentsChannel
  payments_field: FormPaymentsField
  business?: FormBusinessField
}

export interface StorageFormBase extends PaymentFormBase {
  responseMode: FormResponseMode.Encrypt
  publicKey: string
  emails: string[]
  whitelistedSubmitterIds?: WhitelistedSubmitterIds | null
}

export interface MultirespondentFormBase extends PaymentFormBase {
  responseMode: FormResponseMode.Multirespondent
  publicKey: string
  workflow: FormWorkflow
  emails: string[]
  stepsToNotify: FormWorkflowStepDto['_id'][]
  stepOneEmailNotificationFieldId?: string
  stepOneEmailNotificationFieldIds?: string[]
  hasStatusTracker: boolean
  hasUsedGuidedMode?: boolean
  whitelistedSubmitterIds?: WhitelistedSubmitterIds | null
}

/**
 * Additional props to be added/replaced when tranformed into DTO.
 */
type FormDtoBase = {
  _id: FormId
  form_fields: FormFieldDto[]
  form_logics: LogicDto[]
  created: DateString
  lastModified: DateString
}

export type StorageFormDto = Merge<StorageFormBase, FormDtoBase>

export type EmailFormDto = Merge<EmailFormBase, FormDtoBase>

export type MultirespondentFormDto = Merge<
  MultirespondentFormBase,
  FormDtoBase & { workflow: FormWorkflowDto }
>

export type FormDto = StorageFormDto | EmailFormDto | MultirespondentFormDto

type AdminFormExtras = {
  admin: UserDto
  /**
   * Whether the form can use Tables. By the flag of its owner, so that it is
   * the same for everyone who can edit the form.
   */
  isTablesOn?: true
}

export type AdminStorageFormDto = Merge<StorageFormDto, AdminFormExtras>
export type AdminEmailFormDto = Merge<EmailFormDto, AdminFormExtras>
export type AdminMultirespondentFormDto = Merge<
  MultirespondentFormDto,
  AdminFormExtras
>
export type AdminFormDto =
  | AdminStorageFormDto
  | AdminEmailFormDto
  | AdminMultirespondentFormDto

type PublicFormBase = {
  admin: PublicUserDto
  form_fields: StrippedFormFieldDto[]
}

type PublicEncryptedFormBase = PublicFormBase & {
  publicKeyFingerprint?: string
}

export type PublicStorageFormDto = Merge<
  Pick<
    StorageFormDto,
    // Arrays like typeof list have numeric index signatures, so their number key
    // yields the union of all numerically-indexed properties.
    (typeof STORAGE_PUBLIC_FORM_FIELDS)[number]
  >,
  PublicEncryptedFormBase
>

export type PublicEmailFormDto = Merge<
  Pick<
    EmailFormDto,
    // Arrays like typeof list have numeric index signatures, so their number key
    // yields the union of all numerically-indexed properties.
    (typeof EMAIL_PUBLIC_FORM_FIELDS)[number]
  >,
  PublicFormBase
>

export type PublicMultirespondentFormDto = Merge<
  Pick<
    MultirespondentFormDto,
    // Arrays like typeof list have numeric index signatures, so their number key
    // yields the union of all numerically-indexed properties.
    (typeof MULTIRESPONDENT_PUBLIC_FORM_FIELDS)[number]
  >,
  PublicEncryptedFormBase
>

export type StrippedPublicMultirespondentFormDto = Omit<
  PublicMultirespondentFormDto,
  'workflow'
> & {
  workflow: StrippedFormWorkflowDto
}

/**
 * Used for public form view to redact sensitive information.
 * Specifically, it omits optionsToRecipientsMap for Dropdown field types.
 */
export type StrippedFormFieldDto<T extends FormFieldDto = FormFieldDto> =
  T extends {
    fieldType: BasicField.Dropdown
  }
    ? Except<T, 'optionsToRecipientsMap'>
    : T

export type PublicFormDto =
  | PublicStorageFormDto
  | PublicEmailFormDto
  | StrippedPublicMultirespondentFormDto

export type EmailFormSettings = Pick<
  EmailFormDto,
  (typeof EMAIL_FORM_SETTINGS_FIELDS)[number]
>
export type StorageFormSettings = Pick<
  StorageFormDto,
  (typeof STORAGE_FORM_SETTINGS_FIELDS)[number]
>

export type MultirespondentFormSettings = Pick<
  MultirespondentFormDto,
  (typeof MULTIRESPONDENT_FORM_SETTINGS_FIELDS)[number]
>

export type FormSettings =
  | EmailFormSettings
  | StorageFormSettings
  | MultirespondentFormSettings

export type FormWebhookSettings = Pick<FormSettings, 'webhook'>

export type FormWebhookResponseModeSettings = Pick<
  FormSettings,
  'webhook' | 'responseMode'
>
export type SettingsUpdateDto = PartialDeep<FormSettings>

export type WebhookSettingsUpdateDto = Pick<FormSettings, 'webhook'> & {
  userEmail: string
}

/**
 * Misnomer. More of a public form auth session.
 */
export interface SpcpSession {
  userName: string
  iat?: number // Optional as these are not returned for MyInfo forms
  rememberMe?: boolean
  exp?: number
}

export type PublicFormViewDto = {
  form: PublicFormDto
  spcpSession?: SpcpSession
  isIntranetUser?: boolean
  myInfoChildrenBirthRecords?: MyInfoChildData
  errorCodes?: ErrorCode[]
  /** Only before login. Missing when Tables is not given the NRIC. */
  tablesNricUse?: TablesNricUse
  /** Missing whenever there are none, whatever the reason. */
  prefilledAnswers?: TablesPrefilledAnswers
  /** To give back with a response that updates a row in Tables. */
  prefilledRecord?: TablesPrefillRecord
}

export type PreviewFormViewDto = Pick<PublicFormViewDto, 'form' | 'spcpSession'>

export type SmsCountsDto = {
  quota: number
  smsCounts: number
}

export type AdminFormViewDto = {
  form: AdminFormDto
}

export type AdminDashboardFormMetaDto = Pick<
  AdminFormDto,
  (typeof ADMIN_FORM_META_FIELDS)[number]
>

export type DuplicateFormOverwriteDto = {
  title: string
} & (
  | {
      responseMode: FormResponseMode.Email
      emails: string | string[]
    }
  | {
      responseMode: FormResponseMode.Encrypt
      publicKey: string
      emails: string[]
    }
  | {
      responseMode: FormResponseMode.Multirespondent
      publicKey: string
      workflow?: FormWorkflowDto
      emails?: string[]
    }
)

export type DuplicateFormBodyDto = DuplicateFormOverwriteDto & {
  workspaceId?: string
  metadata?: Pick<FormMetadata, 'formOrigins'>
}

export type CreateEmailFormBodyDto = Pick<
  EmailFormDto,
  'emails' | 'responseMode' | 'title'
> & { workspaceId?: string }

export type CreateStorageFormBodyDto = Pick<
  StorageFormDto,
  'publicKey' | 'responseMode' | 'title' | 'emails'
> & { workspaceId?: string; metadata?: Pick<FormMetadata, 'formOrigins'> }

export type CreateMultirespondentFormBodyDto = Pick<
  MultirespondentFormDto,
  'publicKey' | 'responseMode' | 'title'
> & {
  workspaceId?: string
  emails?: string[]
  metadata?: Pick<FormMetadata, 'formOrigins'>
}

export type CreateFormBodyDto =
  | CreateEmailFormBodyDto
  | CreateStorageFormBodyDto
  | CreateMultirespondentFormBodyDto

export type StartPageUpdateDto = FormStartPage
export type EndPageUpdateDto = FormEndPage
export type FormPermissionsDto = FormPermission[]
export type PermissionsUpdateDto = FormPermission[]
export type PaymentsUpdateDto = FormPaymentsField
export type BusinessUpdateDto = FormBusinessField
export type WorkflowUpdateDto = FormWorkflowDto
export type PaymentsProductUpdateDto = ProductsPaymentField['products']

export type SendFormOtpResponseDto = {
  otpPrefix: string
}
