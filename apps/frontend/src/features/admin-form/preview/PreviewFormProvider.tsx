import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { datadogLogs } from '@datadog/browser-logs'
import get from 'lodash/get'
import simplur from 'simplur'

import { FormAuthType, FormResponseMode } from 'formsg-shared/types/form'
import {
  getStepAuthType,
  usesStepLoginRules,
} from 'formsg-shared/utils/step-login'

import { usePreviewForm } from '~/features/admin-form/common/queries'
import { FormNotFound } from '~/features/public-form/components/FormNotFound'
import {
  PublicFormContext,
  SubmissionData,
} from '~/features/public-form/PublicFormContext'
import {
  augmentFormFields,
  getFieldPrefillMap,
  getInitialFormValues,
  useCommonFormProvider,
} from '~/features/public-form/PublicFormProvider'

import { useTimeout } from '~hooks/useTimeout'
import { HttpError } from '~services/ApiService'
import { FormFieldValues } from '~templates/Field'

import NotFoundErrorPage from '~pages/NotFoundError'
import { useIsMrfStepLoginEnabled } from '~features/admin-form/create/workflow/hooks/useIsMrfStepLoginEnabled'
import { isFormPaymentsEnabled } from '~features/form/utils/isFormPaymentsEnabled'
import { applyMyInfoVerifiedView } from '~features/myinfo/utils'
import { SubmitEmailFormArgs } from '~features/public-form/PublicFormService'
import { createAttachmentWork } from '~features/public-form/utils/attachmentWork'

import { useEnv } from '../../env/queries'
import { axiosDebugFlow } from '../../public-form/utils'
import { usePreviewFormMutations } from '../common/mutations'

import { getPreviewMockLoginId } from './constants'
import { pickPrecedingStepValues } from './pickPrecedingStepValues'
import {
  getPreviewStepLabel,
  usePreviewStep,
  withPreviewStep,
} from './usePreviewStep'

interface PreviewFormProviderProps {
  formId: string
  children: React.ReactNode
}

export const PreviewFormProvider = ({
  formId,
  children,
}: PreviewFormProviderProps): JSX.Element => {
  const { t } = useTranslation()
  // Once form has been submitted, submission data will be set here.
  const [submissionData, setSubmissionData] = useState<SubmissionData>()

  const { data, isLoading, error, ...rest } = usePreviewForm(
    formId,
    // Stop querying once submissionData is present.
    /* enabled= */ !submissionData,
  )

  const { data: { useFetchForSubmissions } = {} } = useEnv()

  const { isNotFormId, toast, vfnToastIdRef, expiryInMs, ...commonFormValues } =
    useCommonFormProvider(formId)

  const showErrorToast = useCallback(
    (error: unknown) => {
      toast({
        status: 'danger',
        description:
          error instanceof Error
            ? error.message
            : 'An error occurred whilst processing your submission. Please refresh and try again.',
      })
    },
    [toast],
  )

  useEffect(() => {
    return () => {
      document.title = 'FormSG'
    }
  }, [])

  const isFormNotFound = useMemo(() => {
    return (
      error instanceof HttpError && (error.code === 404 || error.code === 410)
    )
  }, [error])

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
        description: simplur`Your verified field[|s] ${[
          numVerifiable,
        ]} [has|have] expired. Please verify [the|those] ${[
          numVerifiable,
        ]} field[|s] again.`,
      })
    }
  }, [data?.form.form_fields, toast, vfnToastIdRef])

  useTimeout(generateVfnExpiryToast, expiryInMs)

  const {
    submitEmailModeFormMutation,
    submitStorageModeFormMutation,
    // TODO (#5826): Fallback mutation using Fetch. Remove once network error is resolved
    submitEmailModeFormFetchMutation,
    submitStorageModeFormFetchMutation,
  } = usePreviewFormMutations(formId)

  const handleSubmitForm: SubmitHandler<FormFieldValues> = useCallback(
    async (formInputs) => {
      const { form } = data ?? {}
      if (!form) return
      const formData: Omit<SubmitEmailFormArgs, 'formId'> = {
        formFields: form.form_fields,
        formLogics: form.form_logics,
        formInputs: formInputs,
      }

      const logMeta = {
        action: 'handleSubmitForm',
        isPreview: true,
        useFetchForSubmissions,
      }

      const onSuccess = ({ submissionId }: { submissionId: string }) =>
        setSubmissionData({
          id: submissionId,
          timestamp: Date.now(),
        })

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
              .mutateAsync(formData, { onSuccess })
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
                showErrorToast(error)
              })
          }

          // TODO (#5826): Toggle to use fetch for submissions instead of axios. If enabled, this is used for testing and to use fetch instead of axios by default if testing shows fetch is more  stable. Remove once network error is resolved
          if (useFetchForSubmissions) {
            return submitEmailFormWithFetch()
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
                .mutateAsync(formData, { onSuccess })
                // Using catch since we are using mutateAsync and react-hook-form will continue bubbling this up.
                .catch((error) => {
                  // TODO (#5826): Fallback mutation using Fetch. Remove once network error is resolved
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
                    // Show error toast from axios mutation if not network error
                    showErrorToast(error)
                  }
                })
            )
          }
        }
        case FormResponseMode.Encrypt: {
          // Using mutateAsync so react-hook-form goes into loading state.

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
                  publicKey: form.publicKey,
                },
                {
                  onSuccess,
                },
              )
              .catch(async (error) => {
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
                showErrorToast(error)
              })
          }

          // TODO (#5826): Toggle to use fetch for submissions instead of axios. If enabled, this is used for testing and to use fetch instead of axios by default if testing shows fetch is more  stable. Remove once network error is resolved
          if (useFetchForSubmissions) {
            return submitStorageFormWithFetch()
          } else {
            datadogLogs.logger.info(`handleSubmitForm: submitting via axios`, {
              meta: {
                ...logMeta,
                responseMode: 'storage',
                method: 'axios',
              },
            })

            return (
              submitStorageModeFormMutation
                .mutateAsync(
                  {
                    ...formData,
                    publicKey: form.publicKey,
                  },
                  {
                    onSuccess,
                  },
                )
                // Using catch since we are using mutateAsync and react-hook-form will continue bubbling this up.
                .catch((error) => {
                  // TODO (#5826): Fallback mutation using Fetch. Remove once network error is resolved
                  datadogLogs.logger.warn(
                    `handleSubmitForm: ${error.message}`,
                    {
                      meta: {
                        ...logMeta,
                        responseMode: 'storage',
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
                    return submitStorageFormWithFetch()
                  } else {
                    // Show error toast from axios mutation if not network error
                    showErrorToast(error)
                  }
                })
            )
          }
        }
      }
    },
    [
      data,
      showErrorToast,
      submitEmailModeFormMutation,
      submitStorageModeFormMutation,
      submitEmailModeFormFetchMutation,
      submitStorageModeFormFetchMutation,
      useFetchForSubmissions,
    ],
  )

  const isPaymentEnabled = isFormPaymentsEnabled(data?.form)

  const onSaveDraft = () => {
    toast({
      description: t(
        'features.publicForm.components.saveDraft.toast.previewNoDraftSaved',
      ),
    })
  }

  const [attachmentWork] = useState(createAttachmentWork)

  const [searchParams] = useSearchParams()

  const form = data?.form
  const formFields = form?.form_fields
  const formWorkflow =
    form?.responseMode === FormResponseMode.Multirespondent
      ? form.workflow
      : undefined
  const [currentWorkflowStepNumber, setCurrentWorkflowStepNumber] =
    usePreviewStep(formWorkflow?.length ?? 0)
  const currentStepNumberWorkflowStep =
    formWorkflow && formWorkflow.length > currentWorkflowStepNumber
      ? formWorkflow[currentWorkflowStepNumber]
      : undefined

  // A previewed later step shows its own login, mocked as logged in, never
  // Step 1's. Step 1 keeps the form-level login. Without step logins, every
  // step previews with Step 1's login, as before.
  const isStepLoginEnabled = useIsMrfStepLoginEnabled()
  const stepData = useMemo(() => {
    if (
      !data ||
      !formWorkflow ||
      currentWorkflowStepNumber === 0 ||
      !usesStepLoginRules(formWorkflow, isStepLoginEnabled)
    ) {
      return data
    }
    const authType = getStepAuthType(
      data.form,
      formWorkflow,
      currentWorkflowStepNumber,
    )
    return {
      ...data,
      form: { ...data.form, authType },
      // Step 1's mock session may be the other provider's, so never reuse it.
      spcpSession:
        authType === FormAuthType.NIL
          ? undefined
          : { userName: getPreviewMockLoginId(authType) },
    }
  }, [data, formWorkflow, currentWorkflowStepNumber, isStepLoginEnabled])

  const isAuthRequired =
    !!stepData?.form &&
    stepData.form.authType !== FormAuthType.NIL &&
    !stepData.spcpSession

  useEffect(() => {
    if (!formWorkflow) return
    const canonicalSearchParams = withPreviewStep(
      searchParams,
      currentWorkflowStepNumber,
    )
    if (canonicalSearchParams.toString() !== searchParams.toString()) {
      setCurrentWorkflowStepNumber(currentWorkflowStepNumber)
    }
  }, [
    formWorkflow,
    searchParams,
    currentWorkflowStepNumber,
    setCurrentWorkflowStepNumber,
  ])

  const fieldPrefillMap = useMemo(
    () => (formFields ? getFieldPrefillMap(formFields, searchParams) : {}),
    [formFields, searchParams],
  )
  const seedsMyInfoValues = form?.responseMode !== FormResponseMode.Email
  const showsMyInfoVerifiedView =
    !!form &&
    getStepAuthType(form, formWorkflow, currentWorkflowStepNumber) ===
      FormAuthType.MyInfo &&
    seedsMyInfoValues
  const augmentedFormFields = useMemo(
    () =>
      formFields
        ? augmentFormFields(
            showsMyInfoVerifiedView
              ? formFields.map(applyMyInfoVerifiedView('SG'))
              : formFields,
            currentStepNumberWorkflowStep,
          )
        : [],
    [formFields, showsMyInfoVerifiedView, currentStepNumberWorkflowStep],
  )

  const isSaveDraftEnabled = Boolean(form?.isSaveDraftEnabled)

  const [precedingStepValues, setPrecedingStepValues] =
    useState<FormFieldValues>({})

  const stepDefaultFormValues = useMemo(() => {
    if (!form?.responseMode) return {}
    return getInitialFormValues({
      formResponseMode: form?.responseMode,
      currentStepNumberWorkflowStep,
      augmentedFormFields,
      fieldPrefillMap,
      draftResponsesToRestore: {},
      searchParams,
      isSaveDraftEnabled,
    })
  }, [
    form?.responseMode,
    currentStepNumberWorkflowStep,
    augmentedFormFields,
    fieldPrefillMap,
    isSaveDraftEnabled,
    searchParams,
  ])

  const defaultFormValues = useMemo(
    () => ({ ...stepDefaultFormValues, ...precedingStepValues }),
    [stepDefaultFormValues, precedingStepValues],
  )

  const formMethods = useForm<FormFieldValues>({
    defaultValues: defaultFormValues,
  })

  const handlePreviewWorkflowStepChange = useCallback(
    (stepNumber: number) => {
      setPrecedingStepValues(
        pickPrecedingStepValues(
          formWorkflow?.slice(0, stepNumber) ?? [],
          formMethods.getValues(),
        ),
      )
      setCurrentWorkflowStepNumber(stepNumber)
    },
    [formWorkflow, formMethods, setCurrentWorkflowStepNumber],
  )

  const previousWorkflowStepNumberRef = useRef<number>()
  const stepToastIdRef = useRef<string | number>()
  useEffect(() => {
    if (!formWorkflow) {
      previousWorkflowStepNumberRef.current = undefined
      return
    }
    const previousWorkflowStepNumber = previousWorkflowStepNumberRef.current
    previousWorkflowStepNumberRef.current = currentWorkflowStepNumber
    if (
      previousWorkflowStepNumber === undefined ||
      previousWorkflowStepNumber === currentWorkflowStepNumber
    ) {
      return
    }
    formMethods.reset(defaultFormValues)

    if (stepToastIdRef.current) {
      toast.close(stepToastIdRef.current)
    }
    stepToastIdRef.current = toast({
      description: `You're previewing ${getPreviewStepLabel(
        formWorkflow[currentWorkflowStepNumber],
        currentWorkflowStepNumber,
      )}.`,
    })
  }, [
    formWorkflow,
    currentWorkflowStepNumber,
    defaultFormValues,
    formMethods,
    toast,
  ])

  if (isNotFormId) {
    return <NotFoundErrorPage />
  }

  return (
    <PublicFormContext.Provider
      value={{
        handleSubmitForm,
        formId,
        error,
        submissionData,
        isAuthRequired,
        expiryInMs,
        isLoading,
        handleLogout: undefined,
        isPaymentEnabled,
        isPreview: true,
        onSaveDraft,
        attachmentWork,
        isSaveDraftEnabled,
        draftLastSavedDateTimeString: undefined,
        augmentedFormFields,
        defaultFormValues,
        fieldPrefillMap,
        hasSingleSubmissionValidationError: false,
        hasRespondentNotWhitelistedError: false,
        currentWorkflowStep: currentStepNumberWorkflowStep,
        previewWorkflowStepNumber: formWorkflow
          ? currentWorkflowStepNumber
          : undefined,
        onPreviewWorkflowStepChange: formWorkflow
          ? handlePreviewWorkflowStepChange
          : undefined,
        ...commonFormValues,
        ...stepData,
        ...rest,
      }}
    >
      <Helmet
        title={
          isFormNotFound
            ? t('features.publicForm.errors.notFound')
            : data?.form.title
        }
      />
      {isFormNotFound ? (
        <FormNotFound message={error?.message} />
      ) : (
        <FormProvider {...formMethods}>{children}</FormProvider>
      )}
    </PublicFormContext.Provider>
  )
}
