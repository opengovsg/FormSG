import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Helmet } from 'react-helmet-async'
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { useDisclosure } from '@chakra-ui/react'
import { datadogLogs } from '@datadog/browser-logs'
import { useGrowthBook } from '@growthbook/growthbook-react'
import { differenceInMilliseconds, format, isPast } from 'date-fns'
import { flow, times } from 'lodash'
import get from 'lodash/get'

import {
  featureFlags,
  PAYMENT_CONTACT_FIELD_ID,
  PAYMENT_PRODUCT_FIELD_ID,
  PAYMENT_VARIABLE_INPUT_AMOUNT_FIELD_ID,
  RESPONDENT_EMAIL_FIELD_ID,
} from 'formsg-shared/constants'
import { BasicField, FormFieldDto, PaymentType } from 'formsg-shared/types'
import { CaptchaTypes } from 'formsg-shared/types/captcha'
import { ErrorCode } from 'formsg-shared/types/errorCodes'
import {
  FormAuthType,
  FormResponseMode,
  Language,
  ProductItem,
  PublicFormDto,
  StrippedFormWorkflowStepDto,
} from 'formsg-shared/types/form'
import { isLoginIdentityField } from 'formsg-shared/utils/login-identity'
import {
  attachmentFileId,
  getAttachmentFilenames,
  hasAttachmentFiles,
  isAttachmentFileId,
  isMultiAttachmentField,
} from 'formsg-shared/utils/multi-attachment'
import { centsToDollars, dollarsToCents } from 'formsg-shared/utils/payments'
import { hasLaterStepLogin } from 'formsg-shared/utils/step-login'

import { MONGODB_ID_REGEX } from '~constants/routes'
import { useBrowserStm } from '~hooks/payments'
import { useIndexedDb } from '~hooks/useIndexedDb'
import { useTimeout } from '~hooks/useTimeout'
import { useToast } from '~hooks/useToast'
import bufferToFile from '~utils/bufferToFile'
import { isKeypairValid } from '~utils/secretKeyValidation'
import {
  HttpError,
  SingleSubmissionValidationError,
} from '~services/ApiService'
import { FormFieldValues, TableFieldValues } from '~templates/Field'
import { createTableRow } from '~templates/Field/Table/utils/createRow'

import NotFoundErrorPage from '~pages/NotFoundError'
import {
  trackReCaptchaOnError,
  trackSubmitForm,
  trackSubmitFormFailure,
  trackTurnstileOnError,
  trackVisitPublicForm,
} from '~features/analytics/AnalyticsService'
import { useEnv } from '~features/env/queries'
import { useIsFeatureEnabled } from '~features/feature-flags/queries'
import { SAVE_DRAFT_INDEXEDDB_STORE_NAME } from '~features/form/constants'
import {
  augmentFieldWithMrfWorkflowDisabling,
  isFieldEnabledByMrfWorkflow,
} from '~features/form/utils/augmentFieldWithMrfWorkflowDisabling'
import { extractMrfPreviousStepResponseValue } from '~features/form/utils/extractMrfPreviousStepResponseValue'
import { isFormPaymentsEnabled } from '~features/form/utils/isFormPaymentsEnabled'
import { hasExistingFieldValue } from '~features/myinfo/utils'
import { augmentWithMyInfo } from '~features/myinfo/utils/augmentWithMyInfo'
import { extractPreviewValue } from '~features/myinfo/utils/extractPreviewValue'
import { getPaymentPageUrl } from '~features/public-form/utils/urls'
import {
  RecaptchaClosedError,
  useRecaptcha,
} from '~features/recaptcha/useRecaptcha'
import { useTurnstile } from '~features/turnstile/useTurnstile'
import {
  FetchNewTransactionResponse,
  useTransactionMutations,
} from '~features/verifiable-fields'

import { PrefillMap } from './components/FormFields/FormFields'
import { FormNotFound } from './components/FormNotFound'
import {
  REDIRECTED_QUERY_KEY,
  useFetchPrefillQuery,
} from './hooks/useFetchPrefillQuery'
import type { PreviousMultiAttachments } from './utils/attachmentUploads'
import { decryptAttachment, decryptSubmission } from './utils/decryptSubmission'
import { postIFrameMessage } from './utils/iframeMessaging'
import {
  getDraftToSave,
  getRestoreDraftFormValues,
  getSaveDraftKey,
} from './utils/saveDraft'
import {
  getPendingStepAuthType,
  mergeStepLoginSession,
} from './utils/stepLogin'
import {
  MrfStepAuthTarget,
  usePublicAuthMutations,
  usePublicFormMutations,
} from './mutations'
import {
  DraftSubmission,
  PublicFormContext,
  SubmissionData,
} from './PublicFormContext'
import {
  useEncryptedSubmission,
  useMrfStepAuthSession,
  usePublicFormView,
} from './queries'
import { axiosDebugFlow } from './utils'

interface PublicFormProviderProps {
  formId: string
  submissionId?: string
  startTime: number
  children: React.ReactNode
  /**
   * Tracks if the current page is the public form page for respondents to fill out.
   * Used for determining if eg, Save Draft restored toast should be shown.
   */
  isPublicFormPage?: boolean
}

const DATE_TIME_FORMAT_STRING = 'do MMM yyyy, h:mm:ss a'
const MOCK_CONSTANT_LAST_SAVED_DATETIME = '2025-11-14T12:00:00.000Z'

export function useCommonFormProvider(formId: string) {
  // For mobile section sidebar
  const {
    isOpen: isMobileDrawerOpen,
    onOpen: onMobileDrawerOpen,
    onClose: onMobileDrawerClose,
  } = useDisclosure()

  const [vfnTransaction, setVfnTransaction] =
    useState<FetchNewTransactionResponse>()
  const miniHeaderRef = useRef<HTMLDivElement>(null)
  const { createTransactionMutation } = useTransactionMutations(formId)
  const useToastProps = useMemo(() => ({ isClosable: true }), [])
  const toast = useToast(useToastProps)
  const vfnToastIdRef = useRef<string | number>()

  const getTransactionId = useCallback(async () => {
    if (!vfnTransaction || isPast(vfnTransaction.expireAt)) {
      const result = await createTransactionMutation.mutateAsync()
      setVfnTransaction(result)
      return result.transactionId
    }
    return vfnTransaction.transactionId
  }, [createTransactionMutation, vfnTransaction])

  const isNotFormId = useMemo(() => !MONGODB_ID_REGEX.test(formId), [formId])

  const expiryInMs = useMemo(() => {
    if (!vfnTransaction?.expireAt) return null
    return differenceInMilliseconds(vfnTransaction.expireAt, Date.now())
  }, [vfnTransaction])

  return {
    isNotFormId,
    toast,
    vfnToastIdRef,
    expiryInMs,
    miniHeaderRef,
    getTransactionId,
    isMobileDrawerOpen,
    onMobileDrawerOpen,
    onMobileDrawerClose,
  }
}

// Country/region data must be upper-case in backend for myinfo-countries compatibility,
// while displaying in title-case to users in the frontend.
// Hence, we need to map the frontend title-case to upper-case when submitting to backend.
const transformFormInputCountryRegionToUpperCase =
  (form_fields: Array<{ fieldType: BasicField; _id: string }>) =>
  (formInputs: Record<string, unknown>) => {
    const countryRegionFieldIds = new Set(
      form_fields
        .filter((field) => field.fieldType === BasicField.CountryRegion)
        .map((field) => field._id),
    )

    return Object.keys(formInputs).reduce(
      (newFormInputs: typeof formInputs, fieldId) => {
        const currentInput = formInputs[fieldId]
        if (
          countryRegionFieldIds.has(fieldId) &&
          typeof currentInput === 'string'
        ) {
          newFormInputs[fieldId] = currentInput.toUpperCase()
        } else {
          newFormInputs[fieldId] = currentInput
        }
        return newFormInputs
      },
      {},
    )
  }

// Trim text inputs before sending to backend to match frontend validation
const transformFormInputTrimTextInputs =
  (form_fields: Array<{ fieldType: BasicField; _id: string }>) =>
  (formInputs: Record<string, unknown>) => {
    const textFieldIds = new Set(
      form_fields
        .filter(
          (field) =>
            field.fieldType === BasicField.ShortText ||
            field.fieldType === BasicField.LongText,
        )
        .map((field) => field._id),
    )

    return Object.keys(formInputs).reduce(
      (newFormInputs: typeof formInputs, fieldId) => {
        const currentInput = formInputs[fieldId]
        if (textFieldIds.has(fieldId) && typeof currentInput === 'string') {
          newFormInputs[fieldId] = currentInput.trim()
        } else {
          newFormInputs[fieldId] = currentInput
        }
        return newFormInputs
      },
      {},
    )
  }

// The login fills these fields and the server rejects an answer that differs
// from it, so they are never editable. They are labelled as required, since
// the login always provides them.
const augmentLoginIdentityField = (field: FormFieldDto): FormFieldDto =>
  isLoginIdentityField(field)
    ? { ...field, disabled: true, required: true }
    : field

export const augmentFormFields = (
  formFields: FormFieldDto[],
  currentStepNumberWorkflowStep?: StrippedFormWorkflowStepDto,
) => {
  return formFields
    .map(augmentWithMyInfo)
    .map(augmentLoginIdentityField)
    .map((fields) =>
      augmentFieldWithMrfWorkflowDisabling(
        currentStepNumberWorkflowStep,
        fields,
      ),
    )
}

export const getFieldPrefillMap = (
  formFields: FormFieldDto[],
  searchParams: URLSearchParams,
) => {
  // Return object containing field id and query param value only if id exists in form fields.
  return formFields.reduce((acc, field) => {
    if (
      field.fieldType === BasicField.ShortText &&
      field.allowPrefill &&
      searchParams.has(field._id)
    ) {
      acc[field._id] = {
        prefillValue: searchParams.get(field._id) ?? '',
        lockPrefill: field.lockPrefill ?? false,
      }
    }
    return acc
  }, {} as PrefillMap)
}

export const getInitialFormValues = ({
  formResponseMode,
  previousSubmission,
  previousAttachments,
  previousMultiAttachments,
  currentStepNumberWorkflowStep,
  augmentedFormFields,
  fieldPrefillMap,
  draftResponsesToRestore,
  searchParams,
  isSaveDraftEnabled,
}: {
  formResponseMode: FormResponseMode
  previousSubmission?: ReturnType<typeof decryptSubmission>
  previousAttachments?: Record<string, Uint8Array<ArrayBuffer>>
  previousMultiAttachments?: PreviousMultiAttachments
  currentStepNumberWorkflowStep?: StrippedFormWorkflowStepDto
  augmentedFormFields: FormFieldDto[]
  fieldPrefillMap: PrefillMap
  draftResponsesToRestore: FormFieldValues
  searchParams: URLSearchParams
  isSaveDraftEnabled: boolean
}): FormFieldValues => {
  const defaultFormValues = augmentedFormFields.reduce<FormFieldValues>(
    (acc, field) => {
      if (formResponseMode === FormResponseMode.Multirespondent) {
        const isEditable = isFieldEnabledByMrfWorkflow(
          currentStepNumberWorkflowStep,
          field,
        )
        // Clear only correction prefills. Stored answers remain the backend's approval baseline.
        const clearPrefill =
          isEditable &&
          previousSubmission?.correctionClearFieldIds?.includes(field._id)
        if (!clearPrefill) {
          const value = extractMrfPreviousStepResponseValue(
            field,
            previousSubmission?.responses[field._id],
            previousMultiAttachments?.[field._id] ??
              previousAttachments?.[field._id],
          )
          if (value) acc[field._id] = value
          if (isEditable) {
            if (isSaveDraftEnabled && draftResponsesToRestore?.[field._id]) {
              acc[field._id] = draftResponsesToRestore[field._id]
            }
            if (fieldPrefillMap[field._id]) {
              acc[field._id] = fieldPrefillMap[field._id].prefillValue
            }
          }
        }
        // MyInfo remains authoritative, including when ordinary prefills are cleared.
        if (isEditable && hasExistingFieldValue(field)) {
          acc[field._id] = extractPreviewValue(field)
        }
      } else if (formResponseMode === FormResponseMode.Encrypt) {
        // Reinstate save draft values
        if (
          isSaveDraftEnabled &&
          draftResponsesToRestore &&
          draftResponsesToRestore[field._id]
        ) {
          acc[field._id] = draftResponsesToRestore[field._id]
        }
        // Use prefill value if exists.
        if (fieldPrefillMap[field._id]) {
          acc[field._id] = fieldPrefillMap[field._id].prefillValue
        }
        // Use myinfo server default value if it exists.
        // Myinfo overrides existing values since myinfo is seen as source of truth.
        if (hasExistingFieldValue(field)) {
          acc[field._id] = extractPreviewValue(field)
        }
      }

      // Append extra empty rows to existing value until the minimum is met.
      if (field.fieldType === BasicField.Table && acc[field._id]) {
        const currentValue = acc[field._id] as TableFieldValues
        if (currentValue.length < (field.minimumRows || 0)) {
          acc[field._id] = [
            ...currentValue,
            ...times((field.minimumRows || 0) - currentValue.length, () =>
              createTableRow(field),
            ),
          ]
        }
      }

      if (!acc[field._id]) {
        // Required so table column fields will render due to useFieldArray usage.
        // See https://react-hook-form.com/api/usefieldarray
        if (field.fieldType === BasicField.Table) {
          acc[field._id] = times(field.minimumRows || 0, () =>
            createTableRow(field),
          )
        } else {
          // Set a default value for React Hook form to use as initial SSOT for comparing if field is dirty. This is used for Save Draft.
          acc[field._id] = ''
        }
      }

      return acc
    },
    {},
  )

  // Payment prefills - only for variable payments
  if (searchParams.has(PAYMENT_VARIABLE_INPUT_AMOUNT_FIELD_ID)) {
    const paymentParamValue = Number.parseInt(
      searchParams.get(PAYMENT_VARIABLE_INPUT_AMOUNT_FIELD_ID) ?? '',
      10,
    )
    if (Number.isInteger(paymentParamValue) && paymentParamValue > 0) {
      const paymentAmount = centsToDollars(Number(paymentParamValue))
      defaultFormValues[PAYMENT_VARIABLE_INPUT_AMOUNT_FIELD_ID] = paymentAmount
    }
  }

  defaultFormValues[RESPONDENT_EMAIL_FIELD_ID] = []

  return defaultFormValues
}

export const PublicFormProvider = ({
  formId,
  submissionId: previousSubmissionId,
  children,
  startTime,
  isPublicFormPage = false,
}: PublicFormProviderProps): JSX.Element => {
  const { t, i18n } = useTranslation()
  const selectedLanguage = i18n.language as Language

  const isTest = import.meta.env.STORYBOOK_NODE_ENV === 'test'

  // Once form has been submitted, submission data will be set here.
  const [submissionData, setSubmissionData] = useState<SubmissionData>()

  const [searchParams] = useSearchParams()

  // MRF key
  let submissionSecretKey = ''
  try {
    submissionSecretKey = decodeURIComponent(searchParams.get('key') ?? '')
  } catch (e) {
    console.log(e)
  }

  let stepToken = ''
  try {
    stepToken = decodeURIComponent(searchParams.get('token') ?? '')
  } catch (e) {
    console.log(e)
  }

  const {
    /**
     * Contains the latest form definition.
     * @note The latest form definition should not be used for >= 2nd step of MRF submission which should use snapshotted form definition for consistency.
     * @see mrfConsistentFormData For form data that is safe to use for both storage mode/1st step MRF and >= 2nd step MRF
     */
    data: latestFormData,
    isLoading: isFormLoading,
    error: publicFormError,
    ...rest
  } = usePublicFormView(
    formId,
    // Stop querying once submissionData is present.
    /* enabled= */ !submissionData,
  )

  const {
    data: encryptedPreviousSubmission,
    isLoading: isSubmissionLoading,
    error: encryptedSubmissionError,
  } = useEncryptedSubmission(
    formId,
    previousSubmissionId,
    // Stop querying once submissionData is present.
    /* enabled= */ !submissionData,
    stepToken || undefined,
  )

  /**
   * Form data to render this public form submission.
   *
   * The form, logic, and workflow fields are converged by this pre-processing step.
   *
   * This makes it safe to use for both:
   * - storage mode and 1st step of MRF, which uses the latest form definition.
   * - MRF >= 2nd step, which uses the snapshotted form definition from the current submission to maintain consistency.
   *
   * @returns Form data with latest form definition if Storage mode or 1st step of MRF, otherwise snapshotted form definition for >= 2nd step of MRF.
   */
  // Whether this submission's saved workflow has a later-step login. Without
  // one, a later step behaves exactly as before step logins existed.
  const hasSavedStepLogin = hasLaterStepLogin(
    encryptedPreviousSubmission?.workflow,
  )

  // After a step login redirect, the submission key and step token come back
  // from session storage, so wait for them before using the url. Other
  // restores are left to FormFields, as before.
  const isRestoringPrefillQuery = useFetchPrefillQuery({
    enabled: hasSavedStepLogin,
  })
  const wasRestoringPrefillQueryRef = useRef(false)
  if (isRestoringPrefillQuery) wasRestoringPrefillQueryRef.current = true
  const isAwaitingPrefillQuery =
    wasRestoringPrefillQueryRef.current &&
    searchParams.has(REDIRECTED_QUERY_KEY)

  // Only a pending step saved with its own login uses the step login flow.
  const pendingStepAuthType =
    latestFormData?.form.responseMode === FormResponseMode.Multirespondent
      ? getPendingStepAuthType(encryptedPreviousSubmission)
      : undefined

  const { data: mrfStepAuth, isLoading: isMrfStepAuthLoading } =
    useMrfStepAuthSession({
      formId,
      submissionId: previousSubmissionId,
      stepToken: stepToken || undefined,
      enabled:
        !!pendingStepAuthType && !isAwaitingPrefillQuery && !submissionData,
    })

  const mrfStepAuthTarget: MrfStepAuthTarget | undefined = useMemo(
    () =>
      pendingStepAuthType && previousSubmissionId
        ? {
            submissionId: previousSubmissionId,
            stepToken: stepToken || undefined,
          }
        : undefined,
    [pendingStepAuthType, previousSubmissionId, stepToken],
  )

  const data = useMemo(() => {
    if (!latestFormData || !encryptedPreviousSubmission) return latestFormData
    const snapshotData = {
      ...latestFormData,
      form: {
        ...latestFormData.form,
        form_fields: encryptedPreviousSubmission.form_fields,
        form_logics: encryptedPreviousSubmission.form_logics,
        workflow: encryptedPreviousSubmission.workflow,
      },
    }
    if (!pendingStepAuthType && !hasSavedStepLogin) return snapshotData
    // A later step without its own login, in a workflow where another later
    // step has one, has no login at all. Step 1's login and session must not
    // carry over to it.
    if (!pendingStepAuthType) {
      return {
        ...snapshotData,
        form: {
          ...snapshotData.form,
          authType: FormAuthType.NIL,
          isSubmitterIdCollectionEnabled: false,
        },
        spcpSession: undefined,
        myInfoChildrenBirthRecords: undefined,
        errorCodes: undefined,
      }
    }

    // A later step with its own login never uses Step 1's session. If its
    // session can't be read, submission still enforces the step's login.
    const { formFields, isLoggedIn } = mrfStepAuth
      ? mergeStepLoginSession({
          formFields: snapshotData.form.form_fields,
          workflow: encryptedPreviousSubmission.workflow,
          workflowStep: encryptedPreviousSubmission.workflowStep + 1,
          session: mrfStepAuth,
        })
      : { formFields: snapshotData.form.form_fields, isLoggedIn: false }
    return {
      ...snapshotData,
      form: {
        ...snapshotData.form,
        form_fields: formFields,
        authType: pendingStepAuthType,
        isSubmitterIdCollectionEnabled: false,
      },
      spcpSession: isLoggedIn ? mrfStepAuth?.spcpSession : undefined,
      myInfoChildrenBirthRecords: mrfStepAuth?.myInfoChildrenBirthRecords,
      errorCodes: mrfStepAuth?.errorCodes,
    }
  }, [
    latestFormData,
    encryptedPreviousSubmission,
    pendingStepAuthType,
    hasSavedStepLogin,
    mrfStepAuth,
  ])

  const [numVisibleFields, setNumVisibleFields] = useState(0)

  // Respondent access error states
  const [
    hasSingleSubmissionValidationError,
    setHasSingleSubmissionValidationError,
  ] = useState(false)
  const [
    hasRespondentNotWhitelistedError,
    setHasRespondentNotWhitelistedError,
  ] = useState(false)

  const clearRespondentAccessErrors = useCallback(() => {
    setHasRespondentNotWhitelistedError(false)
    setHasSingleSubmissionValidationError(false)
  }, [])

  const [
    hasPreviousSubmissionDecryptionError,
    setHasPreviousSubmissionDecryptionError,
  ] = useState(false)

  useEffect(() => {
    if (
      data?.errorCodes?.find(
        (errorCode) =>
          errorCode === ErrorCode.respondentSingleSubmissionValidationFailure,
      )
    ) {
      setHasSingleSubmissionValidationError(true)
    }

    if (
      data?.errorCodes?.find(
        (errorCode) => errorCode === ErrorCode.respondentNotWhitelisted,
      )
    ) {
      setHasRespondentNotWhitelistedError(true)
    }
  }, [data?.errorCodes])

  const { isNotFormId, toast, vfnToastIdRef, expiryInMs, ...commonFormValues } =
    useCommonFormProvider(formId)

  const isLoading =
    isFormLoading ||
    isSubmissionLoading ||
    (!!pendingStepAuthType && !submissionData && isMrfStepAuthLoading)
  const error = publicFormError || encryptedSubmissionError

  const [previousSubmission, setPreviousSubmission] =
    useState<ReturnType<typeof decryptSubmission>>()
  const [isSubmissionSecretKeyInvalid, setIsSubmissionSecretKeyInvalid] =
    useState(false)

  const [previousAttachments, setPreviousAttachments] = useState<
    Record<string, Uint8Array<ArrayBuffer>>
  >({})
  const [previousMultiAttachments, setPreviousMultiAttachments] =
    useState<PreviousMultiAttachments>({})

  useEffect(() => {
    // Function to decrypt attachments retrieved from S3 using the submission secret key
    const decryptAttachments = async () => {
      const decryptedAttachments: Record<string, Uint8Array<ArrayBuffer>> = {}
      if (!encryptedPreviousSubmission) return
      const isValid = isKeypairValid(
        encryptedPreviousSubmission.submissionPublicKey,
        submissionSecretKey,
      )
      if (!isValid) return
      const multiAttachmentFieldIds = new Set(
        encryptedPreviousSubmission.form_fields
          .filter(isMultiAttachmentField)
          .map((field) => field._id),
      )
      const multiAttachments: PreviousMultiAttachments = {}

      if (!previousSubmission) return
      const encrypted = encryptedPreviousSubmission.encryptedAttachments
      const decryptionTasks = Object.keys(encrypted).map(async (id) => {
        if (isAttachmentFileId(id)) return
        const attachment = encrypted[id]
        let decryptedContent
        try {
          decryptedContent = await decryptAttachment(
            attachment,
            submissionSecretKey,
          )
        } catch (e) {
          console.error(e, 'failed to decrypt attachment', id)
          setHasPreviousSubmissionDecryptionError(true)
        }
        if (!decryptedContent) return

        decryptedAttachments[id] = decryptedContent
      })
      const decryptMultiAttachment = async (id: string) => {
        const filenames = getAttachmentFilenames(
          previousSubmission.responses[id]?.answer,
        )
        if (!filenames?.length) throw new Error('Missing attachment names')
        return Promise.all(
          filenames.map(async (name, i) => {
            const bytes = await decryptAttachment(
              encrypted[attachmentFileId(id, i)],
              submissionSecretKey,
            )
            if (!bytes) throw new Error('Unable to decrypt attachment')
            return bufferToFile(bytes, name)
          }),
        )
      }
      const multiAttachmentTasks = Array.from(multiAttachmentFieldIds)
        .filter((id) => hasAttachmentFiles(encrypted, id))
        .map(async (id) => {
          try {
            multiAttachments[id] = await decryptMultiAttachment(id)
          } catch (error) {
            datadogLogs.logger.error(
              'Could not decrypt earlier multi-file answer',
              {
                meta: {
                  action: 'decryptAttachments',
                  formId,
                  submissionId: previousSubmissionId,
                  fieldId: id,
                  error: error instanceof Error ? error.message : String(error),
                },
              },
            )
            setHasPreviousSubmissionDecryptionError(true)
          }
        })
      await Promise.all([...decryptionTasks, ...multiAttachmentTasks])
      setPreviousAttachments(decryptedAttachments)
      setPreviousMultiAttachments(multiAttachments)
    }

    if (encryptedPreviousSubmission?.mrfVersion != null) {
      if (submissionSecretKey) decryptAttachments()
    } else {
      // Backward compatibility to retrieve attachments embedded in the
      // encrypted blob itself (legacy submissions predating mrfVersion).
      // These are harvested pre-adaptation by decryptSubmission, since the
      // embedded content is dropped when responses are adapted to V4.
      if (previousSubmission?.legacyAttachmentContents) {
        setPreviousAttachments(previousSubmission.legacyAttachmentContents)
      }
    }
  }, [
    encryptedPreviousSubmission,
    previousSubmission,
    submissionSecretKey,
    formId,
    previousSubmissionId,
  ])

  if (
    previousSubmissionId &&
    encryptedPreviousSubmission &&
    !previousSubmission &&
    !isSubmissionSecretKeyInvalid &&
    !isAwaitingPrefillQuery
  ) {
    // During test, we want to bypass the secret key validation
    const isValid =
      isKeypairValid(
        encryptedPreviousSubmission.submissionPublicKey,
        submissionSecretKey,
      ) || isTest

    if (isValid) {
      setPreviousSubmission(
        decryptSubmission({
          submission: encryptedPreviousSubmission,
          secretKey: submissionSecretKey,
        }),
      )
    } else {
      setIsSubmissionSecretKeyInvalid(true)
    }
  }

  const growthbook = useGrowthBook()

  useEffect(() => {
    if (growthbook) {
      growthbook.setAttributes({
        // Only update the `formId` attribute, keep the rest the same
        ...growthbook.getAttributes(),
        formId,
        adminAgency: data?.form.admin.agency.shortName,
      })
    }
  }, [growthbook, formId, data?.form.admin.agency.shortName])

  // Scroll to top of page when user has finished their submission.
  useLayoutEffect(() => {
    if (submissionData) {
      window.scrollTo(0, 0)
    }
  }, [submissionData])

  // Only load catpcha if enabled on form and the user is not on GSIB
  const enableCaptcha = data && data.form.hasCaptcha && !data.isIntranetUser

  const {
    data: { captchaPublicKey, turnstileSiteKey, useFetchForSubmissions } = {},
  } = useEnv(/* enabled= */ enableCaptcha)

  // Feature flag to control turnstile captcha rollout
  // defaults to false
  // todo: remove after full rollout
  const enableTurnstileFeatureFlag = useIsFeatureEnabled(
    featureFlags.turnstile,
    false,
  )

  let hasLoaded: boolean
  let containerID: string
  let captchaType: CaptchaTypes

  const {
    hasLoaded: hasTurnstileLoaded,
    getTurnstileResponse,
    containerID: turnstileContainerID,
  } = useTurnstile({
    sitekey: enableCaptcha ? turnstileSiteKey : undefined,
    enableUsage: enableTurnstileFeatureFlag,
  })

  const {
    hasLoaded: hasRecaptchaLoaded,
    getCaptchaResponse,
    containerId: recaptchaContainerID,
  } = useRecaptcha({
    sitekey: enableCaptcha ? captchaPublicKey : undefined,
    enableUsage: !enableTurnstileFeatureFlag,
  })

  if (enableTurnstileFeatureFlag) {
    hasLoaded = hasTurnstileLoaded
    containerID = turnstileContainerID
    captchaType = CaptchaTypes.Turnstile
  } else {
    hasLoaded = hasRecaptchaLoaded
    containerID = recaptchaContainerID
    captchaType = CaptchaTypes.Recaptcha
  }

  const isPaymentEnabled = isFormPaymentsEnabled(data?.form)

  const hasMyInfoError = !!data?.errorCodes?.find(
    (errorCode) => errorCode === ErrorCode.myInfo,
  )

  useEffect(() => {
    if (hasMyInfoError) {
      toast({
        status: 'danger',
        description: t('features.publicForm.errors.myinfo'),
      })
    }
    if (hasPreviousSubmissionDecryptionError) {
      toast({
        status: 'danger',
        description: t('features.publicForm.errors.attachmentDecryption'),
      })
    }
  }, [hasMyInfoError, hasPreviousSubmissionDecryptionError, toast, t])

  const showErrorToast = useCallback(
    (error: unknown, form: PublicFormDto) => {
      toast({
        status: 'danger',
        description:
          error instanceof Error
            ? error.message
            : t('features.publicForm.errors.submitFailure'),
      })
      trackSubmitFormFailure(form)
    },
    [toast, t],
  )

  useEffect(() => {
    if (data) trackVisitPublicForm(data.form)
  }, [data])

  const formNotFoundMessage = useMemo(() => {
    // Server response 404 or 410
    const isFormNotFound =
      error instanceof HttpError && (error.code === 404 || error.code === 410)

    // Non MRFs should not use the :formId/edit/:submissionId path
    const isNonMultirespondentFormWithPreviousSubmissionId =
      !!data &&
      data.form.responseMode !== FormResponseMode.Multirespondent &&
      !!previousSubmissionId

    if (isFormNotFound || isNonMultirespondentFormWithPreviousSubmissionId) {
      const title = t('features.publicForm.errors.notFound')
      return {
        title,
        header: t('features.publicForm.errors.notAvailable'),
        message: error?.message ?? title,
      }
    }

    if (previousSubmissionId && encryptedSubmissionError) {
      return {
        title: data?.form.title ?? t('features.publicForm.errors.notFound'),
        header: t('features.publicForm.errors.notAvailable'),
        message: encryptedSubmissionError.message,
      }
    }

    // Decryption failed for previous submission
    if (isSubmissionSecretKeyInvalid) {
      return t('features.publicForm.errors.submissionSecretKeyInvalid')
    }
  }, [
    error,
    encryptedSubmissionError,
    data,
    previousSubmissionId,
    isSubmissionSecretKeyInvalid,
    t,
  ])

  const generateVfnExpiryToast = useCallback(() => {
    if (vfnToastIdRef.current) {
      toast.close(vfnToastIdRef.current)
    }
    const numVerifiable = data?.form.form_fields.filter((ff) =>
      get(ff, 'isVerifiable'),
    ).length

    if (numVerifiable) {
      vfnToastIdRef.current = toast({
        duration: null,
        status: 'warning',
        isClosable: true,
        description: t('features.publicForm.errors.verifiedFieldExpired'),
      })
    }
  }, [data?.form.form_fields, toast, vfnToastIdRef, t])

  const {
    submitEmailModeFormMutation,
    submitEmailModeFormFetchMutation,
    submitStorageModeFormMutation,
    submitStorageModeFormFetchMutation,
    submitMultirespondentFormMutation,
    updateMultirespondentSubmissionMutation,
  } = usePublicFormMutations(
    formId,
    previousSubmissionId,
    previousSubmission?.submissionSecretKey,
    // Empty (tokenless / flag-off link) → undefined so JSON.stringify drops
    // `stepToken` from the PUT body, keeping it byte-identical to today.
    stepToken || undefined,
    previousMultiAttachments,
  )

  const form = data?.form
  const formFields = useMemo(() => {
    if (!form) return []
    return form.form_fields
  }, [form])
  const previousWorkflowStepNumber = encryptedPreviousSubmission?.workflowStep
  const currentWorkflowStepNumber =
    previousWorkflowStepNumber !== undefined
      ? previousWorkflowStepNumber + 1
      : 0
  const formWorkflow =
    form?.responseMode === FormResponseMode.Multirespondent
      ? form.workflow
      : undefined
  const currentStepNumberWorkflowStep =
    formWorkflow && formWorkflow.length > currentWorkflowStepNumber
      ? formWorkflow[currentWorkflowStepNumber]
      : undefined

  const isAuthRequired: boolean = useMemo(
    () => !!form && form.authType !== FormAuthType.NIL && !data.spcpSession,
    [form, data?.spcpSession],
  )

  const fieldPrefillMap = useMemo(
    () => (formFields ? getFieldPrefillMap(formFields, searchParams) : {}),
    [formFields, searchParams],
  )
  const augmentedFormFields = useMemo(
    () =>
      formFields
        ? augmentFormFields(formFields, currentStepNumberWorkflowStep)
        : [],
    [formFields, currentStepNumberWorkflowStep],
  )

  const saveDraftKeyParams = {
    formId,
    formSubmissionId: previousSubmissionId,
    isMrf: form?.responseMode === FormResponseMode.Multirespondent,
    currentMrfWorkflowStepNumber: currentWorkflowStepNumber,
  }
  const formDraftSubmissionKey = getSaveDraftKey({
    ...saveDraftKeyParams,
    stepToken: stepToken || undefined,
  })

  const memoizedInitialValue = useMemo(
    () => ({
      lastUpdated: null,
      draftResponses: null,
      fieldDefinitionsChecksum: null,
    }),
    [],
  )
  const [draftSubmission, setDraftSubmission, clearDraftSubmission] =
    useIndexedDb<DraftSubmission>({
      key: formDraftSubmissionKey,
      legacyKey: getSaveDraftKey(saveDraftKeyParams),
      initialValue: memoizedInitialValue,
      storeName: SAVE_DRAFT_INDEXEDDB_STORE_NAME,
    })

  const isSaveDraftEnabled = Boolean(form?.isSaveDraftEnabled)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  // RATIONALE: draftSubmission.lastUpdated is used as a source of truth to see if the draftSubmission has changed.
  const { draftResponsesToRestore, changedFieldIds } = useMemo(() => {
    return getRestoreDraftFormValues({
      currentFormFields: formFields,
      savedDraftSubmission: draftSubmission,
    })
  }, [draftSubmission?.lastUpdated, formFields])

  const hasDraft = Boolean(draftSubmission?.lastUpdated)
  const hasShownRestoredDraftToast = useRef<boolean>(false)
  const showRestoredDraftToast = useCallback(
    ({ hasChangedDraftFields }: { hasChangedDraftFields: boolean }) => {
      const restoreDraftMessage = hasChangedDraftFields
        ? t(
            'features.publicForm.components.saveDraft.toast.restoredOnlyUnchangedFields',
          )
        : t('features.publicForm.components.saveDraft.toast.restoredAllFields')
      datadogLogs.logger.log(restoreDraftMessage, {
        meta: {
          action: 'restoreDraft',
          formId,
          hasChangedDraftFields,
        },
      })
      toast({
        description: restoreDraftMessage,
      })
    },
    [t, toast, formId],
  )
  const hasUnrestorableFields = Boolean(changedFieldIds?.length > 0)

  useEffect(() => {
    if (
      !hasShownRestoredDraftToast.current &&
      isSaveDraftEnabled &&
      !isAuthRequired &&
      hasDraft &&
      isPublicFormPage
    ) {
      showRestoredDraftToast({
        hasChangedDraftFields: hasUnrestorableFields,
      })
      hasShownRestoredDraftToast.current = true
    }
  }, [
    isSaveDraftEnabled,
    hasDraft,
    hasUnrestorableFields,
    hasShownRestoredDraftToast.current,
    showRestoredDraftToast,
    isPublicFormPage,
  ])

  const defaultFormValues = useMemo(() => {
    if (!form?.responseMode) return {}
    return getInitialFormValues({
      formResponseMode: form?.responseMode,
      previousSubmission,
      previousAttachments,
      previousMultiAttachments,
      augmentedFormFields,
      currentStepNumberWorkflowStep,
      fieldPrefillMap,
      draftResponsesToRestore,
      searchParams,
      isSaveDraftEnabled,
    })
  }, [
    form?.responseMode,
    previousSubmission,
    previousAttachments,
    previousMultiAttachments,
    augmentedFormFields,
    currentStepNumberWorkflowStep,
    fieldPrefillMap,
    draftResponsesToRestore,
    searchParams,
    isSaveDraftEnabled,
  ])

  const formMethods = useForm<FormFieldValues>({
    defaultValues: defaultFormValues,
    mode: 'onTouched',
  })

  const onSaveDraft = () => {
    // Used to track save draft usage
    datadogLogs.logger.info('Save draft used', {
      meta: {
        action: 'save-draft-used',
        formId,
      },
    })

    const {
      formState: { dirtyFields },
    } = formMethods

    const draftToSave = getDraftToSave({
      previousRestoredDraftResponses: draftResponsesToRestore,
      currentFormFieldValues: formMethods.getValues(),
      dirtyFieldIds: Object.keys(dirtyFields),
      prefilledFieldIds: Object.keys(fieldPrefillMap),
      currentStepNumberWorkflowStep,
      formFields,
    })

    setDraftSubmission(draftToSave)

    // Prevent restore toast from showing if the draft is created in the same session.
    hasShownRestoredDraftToast.current = true

    toast({
      description: t('features.publicForm.components.saveDraft.toast.success'),
    })
  }

  const { handleLogoutMutation } = usePublicAuthMutations({
    formId,
    mrfStep: mrfStepAuthTarget,
  })

  const handleLogout = useCallback(() => {
    if (!data?.form || data.form.authType === FormAuthType.NIL) return
    return handleLogoutMutation.mutate(data.form.authType)
  }, [data?.form, handleLogoutMutation])

  const navigate = useNavigate()
  const [, storePaymentMemory] = useBrowserStm(formId)
  const handleSubmitForm: SubmitHandler<FormFieldValues> = useCallback(
    async ({
      [PAYMENT_CONTACT_FIELD_ID]: paymentReceiptEmailField,
      [PAYMENT_VARIABLE_INPUT_AMOUNT_FIELD_ID]: paymentVariableInputAmountField,
      [PAYMENT_PRODUCT_FIELD_ID]: paymentProducts,
      [RESPONDENT_EMAIL_FIELD_ID]: respondentEmails,
      ...formInputs
    }) => {
      const { form } = data ?? {}
      if (!form) return

      let captchaResponse: string | null

      if (enableTurnstileFeatureFlag) {
        try {
          captchaResponse = await getTurnstileResponse()
        } catch (error) {
          trackTurnstileOnError(form)
          return showErrorToast(error, form)
        }
      } else {
        try {
          captchaResponse = await getCaptchaResponse()
        } catch (error) {
          if (error instanceof RecaptchaClosedError) {
            // Do nothing if recaptcha is closed.
            return
          }
          trackReCaptchaOnError(form)
          return showErrorToast(error, form)
        }
      }

      const transformedFormInputs = flow([
        transformFormInputCountryRegionToUpperCase(form.form_fields),
        transformFormInputTrimTextInputs(form.form_fields),
      ])(formInputs) as typeof formInputs

      const formData = {
        formFields: form.form_fields,
        formLogics: form.form_logics,
        formInputs: transformedFormInputs,
        captchaResponse,
        captchaType,
        responseMetadata: {
          responseTimeMs: differenceInMilliseconds(Date.now(), startTime),
          numVisibleFields: isPaymentEnabled
            ? numVisibleFields + 1
            : numVisibleFields,
        },
        respondentEmails: respondentEmails,
        selectedFormLanguage: selectedLanguage,
      }

      const logMeta = {
        action: 'handleSubmitForm',
        useFetchForSubmissions,
      }

      const onSuccess = ({
        submissionId,
        timestamp,
      }: {
        submissionId: string
        timestamp: number
      }) => {
        if (
          data &&
          form.isSingleSubmission &&
          form.authType !== FormAuthType.NIL
        ) {
          data.spcpSession = undefined
        }
        setSubmissionData({
          id: submissionId,
          timestamp,
        })
        trackSubmitForm(form)
      }

      const handleError = (error: Error, form: PublicFormDto) => {
        if (error instanceof SingleSubmissionValidationError) {
          setHasSingleSubmissionValidationError(true)
        } else {
          showErrorToast(error, form)
        }
      }

      postIFrameMessage({ state: 'submitting' })

      switch (form.responseMode) {
        case FormResponseMode.Email: {
          // Using mutateAsync so react-hook-form goes into loading state.

          const submitEmailFormWithFetch = function () {
            datadogLogs.logger.info(`handleSubmitForm: submitting via fetch`, {
              meta: {
                ...logMeta,
                responseMode: 'email',
                method: 'fetch',
              },
            })

            return submitEmailModeFormFetchMutation
              .mutateAsync(
                {
                  ...formData,
                  formInputs: transformedFormInputs,
                },
                { onSuccess },
              )
              .catch(async (error) => {
                datadogLogs.logger.warn(`handleSubmitForm: ${error.message}`, {
                  meta: {
                    ...logMeta,
                    responseMode: 'email',
                    method: 'fetch',
                    error: {
                      message: error.message,
                      name: error.name,
                      stack: error.stack,
                    },
                  },
                })
                handleError(error, form)
              })
          }

          // TODO (#5826): Toggle to use fetch for submissions instead of axios. If enabled, this is used for testing and to use fetch instead of axios by default if testing shows fetch is more  stable. Remove once network error is resolved
          if (useFetchForSubmissions) {
            return submitEmailFormWithFetch().then(() => clearDraftSubmission())
          } else {
            datadogLogs.logger.info(`handleSubmitForm: submitting via axios`, {
              meta: {
                ...logMeta,
                responseMode: 'email',
                method: 'axios',
              },
            })

            return (
              submitEmailModeFormMutation
                .mutateAsync(
                  {
                    ...formData,
                    formInputs: transformedFormInputs,
                  },
                  { onSuccess },
                )
                .then(() => clearDraftSubmission())
                // Using catch since we are using mutateAsync and react-hook-form will continue bubbling this up.
                .catch(async (error) => {
                  // TODO(#5826): Remove when we have resolved the Network Error
                  datadogLogs.logger.warn(
                    `handleSubmitForm: ${error.message}`,
                    {
                      meta: {
                        ...logMeta,
                        responseMode: 'email',
                        method: 'axios',
                        error: {
                          message: error.message,
                          stack: error.stack,
                        },
                      },
                    },
                  )
                  if (/Network Error/i.test(error.message)) {
                    axiosDebugFlow()
                    return submitEmailFormWithFetch()
                  } else {
                    handleError(error, form)
                  }
                })
            )
          }
        }
        case FormResponseMode.Encrypt: {
          // Using mutateAsync so react-hook-form goes into loading state.

          const formPaymentData: {
            paymentReceiptEmail: string | undefined
            paymentProducts: Array<ProductItem> | undefined
            payments?: { amount_cents: number } | undefined
          } = {
            paymentReceiptEmail: paymentReceiptEmailField?.value,
            paymentProducts: paymentProducts?.filter<ProductItem>(
              (product): product is ProductItem =>
                product.selected && product.quantity > 0,
            ),
            ...(form.payments_field.payment_type === PaymentType.Variable
              ? {
                  payments: {
                    amount_cents: dollarsToCents(
                      paymentVariableInputAmountField ?? '0',
                    ),
                  },
                }
              : {}),
          }

          const submitStorageFormWithFetch = function () {
            datadogLogs.logger.info(`handleSubmitForm: submitting via fetch`, {
              meta: {
                ...logMeta,
                responseMode: 'storage',
                method: 'fetch',
              },
            })

            return submitStorageModeFormFetchMutation
              .mutateAsync(
                {
                  ...formData,
                  ...formPaymentData,
                },
                {
                  onSuccess: ({
                    submissionId,
                    timestamp,
                    // payment forms will have non-empty paymentData field
                    paymentData,
                  }) => {
                    trackSubmitForm(form)
                    postIFrameMessage({ state: 'submitted', submissionId })

                    if (paymentData) {
                      navigate(getPaymentPageUrl(formId, paymentData.paymentId))
                      storePaymentMemory(paymentData.paymentId)
                      return
                    }
                    if (
                      data &&
                      form.isSingleSubmission &&
                      form.authType !== FormAuthType.NIL
                    ) {
                      data.spcpSession = undefined
                    }
                    clearRespondentAccessErrors()
                    setSubmissionData({
                      id: submissionId,
                      timestamp,
                    })
                  },
                },
              )
              .catch(async (error) => {
                postIFrameMessage({ state: 'submitError' })
                datadogLogs.logger.warn(`handleSubmitForm: ${error.message}`, {
                  meta: {
                    ...logMeta,
                    responseMode: 'storage',
                    method: 'fetch',
                    error: {
                      message: error.message,
                      name: error.name,
                      stack: error.stack,
                    },
                  },
                })
                handleError(error, form)
              })
          }

          // TODO (#5826): Toggle to use fetch for submissions instead of axios. If enabled, this is used for testing and to use fetch instead of axios by default if testing shows fetch is more  stable. Remove once network error is resolved
          if (useFetchForSubmissions) {
            return submitStorageFormWithFetch().then(() =>
              clearDraftSubmission(),
            )
          }
          datadogLogs.logger.info(`handleSubmitForm: submitting via axios`, {
            meta: {
              ...logMeta,
              responseMode: 'storage',
              method: 'axios',
            },
          })

          return submitStorageModeFormMutation
            .mutateAsync(
              {
                ...formData,
                ...formPaymentData,
              },
              {
                onSuccess: ({
                  submissionId,
                  timestamp,
                  // payment forms will have non-empty paymentData field
                  paymentData,
                }) => {
                  trackSubmitForm(form)
                  postIFrameMessage({ state: 'submitted', submissionId })
                  if (paymentData) {
                    navigate(getPaymentPageUrl(formId, paymentData.paymentId))
                    storePaymentMemory(paymentData.paymentId)
                    return
                  }
                  if (
                    data &&
                    form.isSingleSubmission &&
                    form.authType !== FormAuthType.NIL
                  ) {
                    data.spcpSession = undefined
                  }
                  clearRespondentAccessErrors()
                  setSubmissionData({
                    id: submissionId,
                    timestamp,
                  })
                },
              },
            )
            .then(() => clearDraftSubmission())
            .catch(async (error) => {
              postIFrameMessage({ state: 'submitError' })
              // TODO(#5826): Remove when we have resolved the Network Error
              datadogLogs.logger.warn(
                `handleSubmitForm: submit with virus scan`,
                {
                  meta: {
                    ...logMeta,
                    responseMode: 'storage',
                    method: 'axios',
                    error,
                  },
                },
              )

              if (/Network Error/i.test(error.message)) {
                axiosDebugFlow()
                // defaults to the safest option of storage submission without virus scanning
                return submitStorageFormWithFetch()
              } else {
                handleError(error, form)
              }
            })
        }
        case FormResponseMode.Multirespondent: {
          // Payment fields only apply on creation: a payment-enabled form is
          // necessarily zero-step, so the update path never carries them.
          const mrfPaymentData =
            !previousSubmissionId && form.payments_field?.enabled
              ? {
                  paymentReceiptEmail: paymentReceiptEmailField?.value,
                  paymentProducts: paymentProducts?.filter<ProductItem>(
                    (product): product is ProductItem =>
                      product.selected && product.quantity > 0,
                  ),
                  ...(form.payments_field.payment_type === PaymentType.Variable
                    ? {
                        payments: {
                          amount_cents: dollarsToCents(
                            paymentVariableInputAmountField ?? '0',
                          ),
                        },
                      }
                    : {}),
                }
              : {}

          return (
            previousSubmissionId
              ? updateMultirespondentSubmissionMutation
              : submitMultirespondentFormMutation
          )
            .mutateAsync(
              { ...formData, ...mrfPaymentData },
              {
                onSuccess: ({
                  submissionId,
                  timestamp,
                  mrfStep,
                  // payment forms will have non-empty paymentData field
                  paymentData,
                }) => {
                  trackSubmitForm(form)
                  postIFrameMessage({ state: 'submitted', submissionId })
                  if (paymentData) {
                    navigate(getPaymentPageUrl(formId, paymentData.paymentId))
                    storePaymentMemory(paymentData.paymentId)
                    return
                  }
                  setSubmissionData({
                    id: submissionId,
                    timestamp,
                    mrfStep,
                  })
                },
              },
            )
            .then(() => clearDraftSubmission())
            .catch(async (error) => {
              postIFrameMessage({ state: 'submitError' })
              showErrorToast(error, form)
            })
        }
      }
    },
    [
      data,
      enableTurnstileFeatureFlag,
      captchaType,
      startTime,
      isPaymentEnabled,
      numVisibleFields,
      useFetchForSubmissions,
      getTurnstileResponse,
      showErrorToast,
      getCaptchaResponse,
      previousSubmissionId,
      updateMultirespondentSubmissionMutation,
      submitMultirespondentFormMutation,
      submitEmailModeFormFetchMutation,
      submitEmailModeFormMutation,
      submitStorageModeFormMutation,
      submitStorageModeFormFetchMutation,
      navigate,
      formId,
      storePaymentMemory,
      clearRespondentAccessErrors,
      selectedLanguage,
      clearDraftSubmission,
    ],
  )

  useTimeout(generateVfnExpiryToast, expiryInMs)

  if (isNotFormId) {
    return <NotFoundErrorPage />
  }

  // RATIONALE: Prevent noisy diffs from being detected during storybook snapshot comparisons due to dynamic date time.
  const draftLastSavedDateTime =
    draftSubmission?.lastUpdated && isTest
      ? MOCK_CONSTANT_LAST_SAVED_DATETIME
      : draftSubmission?.lastUpdated

  const draftLastSavedDateTimeString = draftLastSavedDateTime
    ? format(new Date(draftLastSavedDateTime), DATE_TIME_FORMAT_STRING)
    : undefined

  return (
    <PublicFormContext.Provider
      value={{
        handleSubmitForm,
        handleLogout,
        formId,
        previousSubmissionId,
        mrfStepAuthTarget,
        error,
        submissionData,
        isAuthRequired,
        captchaContainerId: containerID,
        expiryInMs,
        isLoading: isLoading || (!!enableCaptcha && !hasLoaded),
        isPaymentEnabled,
        isPreview: false,
        setNumVisibleFields,
        hasSingleSubmissionValidationError,
        setHasSingleSubmissionValidationError,
        hasRespondentNotWhitelistedError,
        encryptedPreviousSubmission,
        previousSubmission,
        previousAttachments,
        setPreviousSubmission,
        isSaveDraftEnabled,
        draftLastSavedDateTimeString,
        onSaveDraft,
        defaultFormValues,
        augmentedFormFields,
        fieldPrefillMap,
        currentWorkflowStep: currentStepNumberWorkflowStep,
        ...commonFormValues,
        ...data,
        ...rest,
      }}
    >
      <Helmet
        title={
          formNotFoundMessage ? formNotFoundMessage.title : data?.form.title
        }
      />
      {formNotFoundMessage ? (
        <FormNotFound {...formNotFoundMessage} />
      ) : (
        <FormProvider {...formMethods}>{children}</FormProvider>
      )}
    </PublicFormContext.Provider>
  )
}
