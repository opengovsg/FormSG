// Contains all the shared props that will probably be passed down.
import {
  createContext,
  Dispatch,
  RefObject,
  SetStateAction,
  useContext,
} from 'react'
import { UseQueryResult } from 'react-query'

import {
  FormFieldDto,
  PublicMultirespondentSubmissionDto,
} from 'formsg-shared/types'
import {
  PublicFormViewDto,
  StrippedFormWorkflowStepDto,
} from 'formsg-shared/types/form'

import { FormFieldValues } from '~templates/Field'

import { PrefillMap } from './components/FormFields/FormFields'
import { AttachmentWork } from './utils/attachmentWork'
import { decryptSubmission } from './utils/decryptSubmission'
import { MrfStepAuthTarget } from './mutations'

export type SubmissionData = {
  /** Submission id */
  id: string | undefined
  /** Submission time in ms from epoch  */
  timestamp: number
  mrfStep?: number
}

export interface DraftSubmission {
  retainedAttachments?: {
    submissionPublicKey: string
    fileIds: Record<string, (string | null)[]>
  }
  lastUpdated: number | null
  draftResponses: FormFieldValues | null
  /*
    Map of field id to checksum (hash) of the field definition.
    This is used to check if the field definition has changed since the last save draft.
    If it has changed, the saved field value will not be used.
  */
  fieldDefinitionsChecksum: Record<string, string> | null
}

export interface PublicFormContextProps
  extends
    Partial<PublicFormViewDto>,
    Omit<UseQueryResult<PublicFormViewDto>, 'data'> {
  miniHeaderRef: RefObject<HTMLDivElement>
  formId: string
  previousSubmissionId?: string
  /** Set when a later MRF step has its own login, which replaces Step 1's. */
  mrfStepAuthTarget?: MrfStepAuthTarget
  /** Whether form authentication is required. */
  isAuthRequired: boolean
  /**
   * @note async function due to possibility of calling API to generate transactionId.
   * Get current verification transaction ID for the form.
   */
  getTransactionId: () => Promise<string>
  /**
   * The expiry time of current transaction, if it exists.
   * Is `null` if no transaction has been generated yet. */
  expiryInMs: number | null
  /** If form is submitted, submissionData will be defined. */
  submissionData?: SubmissionData
  /** Callback to be invoked when user submits public form. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  handleSubmitForm: ((formInputs: any) => void) | undefined
  /** Callback to be invoked to logout of authenticated form, if user is logged in.  */
  handleLogout: (() => void) | undefined
  /** id of container to render captcha in.
   * Captcha will be instantiated if provided
   */
  captchaContainerId?: string
  /** Whether mobile section sidebar is open */
  isMobileDrawerOpen: boolean
  /**
   * Callbacks to be invoked when mobile section sidebar
   * is opened and closed
   */
  onMobileDrawerOpen: () => void
  onMobileDrawerClose: () => void

  /** Whether payment is enabled */
  isPaymentEnabled: boolean

  /** Whether it is a preview form */
  isPreview: boolean

  /**
   * Only set in template preview mode. When present, the submit button should
   * look fully active and call this handler on click instead of submitting the
   * form (which isn't possible for templates). Used to open the
   * "this is a template preview" modal.
   */
  onTemplatePreviewSubmitClick?: () => void

  /** Sets the current number of visible fields in the form in public forms only*/
  setNumVisibleFields?: Dispatch<SetStateAction<number>>

  hasSingleSubmissionValidationError: boolean
  setHasSingleSubmissionValidationError?: Dispatch<SetStateAction<boolean>>
  hasRespondentNotWhitelistedError: boolean

  encryptedPreviousSubmission?: PublicMultirespondentSubmissionDto
  previousSubmission?: ReturnType<typeof decryptSubmission>
  previousAttachments?: Record<string, Uint8Array>
  setPreviousSubmission?: (
    previousSubmission: ReturnType<typeof decryptSubmission>,
  ) => void
  draftLastSavedDateTimeString?: string
  onSaveDraft: () => void
  /** In-flight attachment drops; submit, save draft and pay wait on it. */
  attachmentWork: AttachmentWork
  isSaveDraftEnabled: boolean
  defaultFormValues: FormFieldValues
  augmentedFormFields: FormFieldDto[]
  fieldPrefillMap: PrefillMap
  currentWorkflowStep?: StrippedFormWorkflowStepDto
  previewWorkflowStepNumber?: number
  onPreviewWorkflowStepChange?: (stepNumber: number) => void
}

export const PublicFormContext = createContext<
  PublicFormContextProps | undefined
>(undefined)

export const usePublicFormContext = (): PublicFormContextProps => {
  const context = useContext(PublicFormContext)
  if (!context) {
    throw new Error(
      `usePublicFormContext must be used within a PublicFormProvider component`,
    )
  }
  return context
}
