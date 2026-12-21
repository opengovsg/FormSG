import { useCallback, useEffect, useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { FormProvider, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import get from 'lodash/get'
import simplur from 'simplur'

import { FormAuthType, FormResponseMode } from 'formsg-shared/types/form'

import { useFormTemplate } from '~/features/admin-form/common/queries'
import { FormNotFound } from '~/features/public-form/components/FormNotFound'
import { PublicFormContext } from '~/features/public-form/PublicFormContext'
import {
  augmentFormFields,
  getFieldPrefillMap,
  getInitialFormValues,
  useCommonFormProvider,
} from '~/features/public-form/PublicFormProvider'
import { createAttachmentWork } from '~/features/public-form/utils/attachmentWork'

import { useTimeout } from '~hooks/useTimeout'
import { HttpError } from '~services/ApiService'
import { FormFieldValues } from '~templates/Field'

import NotFoundErrorPage from '~pages/NotFoundError'
import { applyMyInfoVerifiedView } from '~features/myinfo/utils'

interface PreviewFormProviderProps {
  formId: string
  children: React.ReactNode
  onTemplatePreviewSubmitClick?: () => void
}

export const TemplateFormProvider = ({
  formId,
  children,
  onTemplatePreviewSubmitClick,
}: PreviewFormProviderProps): JSX.Element => {
  const { t } = useTranslation()
  const { data, isLoading, error, ...rest } = useFormTemplate(formId)

  const { isNotFormId, toast, vfnToastIdRef, expiryInMs, ...commonFormValues } =
    useCommonFormProvider(formId)

  useEffect(() => {
    return () => {
      document.title = 'FormSG'
    }
  }, [])

  const isFormNotFound = useMemo(() => {
    return (
      error instanceof HttpError &&
      (error.code === 404 || error.code === 410 || error.code === 403)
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

  const isAuthRequired = useMemo(
    () =>
      !!data?.form &&
      data.form.authType !== FormAuthType.NIL &&
      !data.spcpSession,
    [data?.form, data?.spcpSession],
  )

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
  const formFields = useMemo(() => {
    if (!form) return []
    return form.form_fields
  }, [form])
  const currentWorkflowStepNumber = 0
  const formWorkflow =
    form?.responseMode === FormResponseMode.Multirespondent
      ? form.workflow
      : undefined
  const currentStepNumberWorkflowStep =
    formWorkflow && formWorkflow.length > currentWorkflowStepNumber
      ? formWorkflow[currentWorkflowStepNumber]
      : undefined

  const fieldPrefillMap = useMemo(
    () => (formFields ? getFieldPrefillMap(formFields, searchParams) : {}),
    [formFields, searchParams],
  )
  const seedsMyInfoValues = form?.responseMode !== FormResponseMode.Email
  const showsMyInfoVerifiedView =
    form?.authType === FormAuthType.MyInfo && seedsMyInfoValues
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

  const defaultFormValues = useMemo(() => {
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

  const formMethods = useForm<FormFieldValues>({
    defaultValues: defaultFormValues,
  })

  if (isNotFormId) {
    return <NotFoundErrorPage />
  }

  return (
    <PublicFormContext.Provider
      value={{
        handleSubmitForm: undefined,
        formId,
        error,
        isAuthRequired,
        expiryInMs,
        isLoading,
        handleLogout: undefined,
        isPreview: true,
        onTemplatePreviewSubmitClick,
        isPaymentEnabled: false,
        onSaveDraft,
        attachmentWork,
        isSaveDraftEnabled,
        defaultFormValues,
        augmentedFormFields,
        fieldPrefillMap,
        hasSingleSubmissionValidationError: false,
        hasRespondentNotWhitelistedError: false,
        currentWorkflowStep: currentStepNumberWorkflowStep,
        ...commonFormValues,
        ...data,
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
