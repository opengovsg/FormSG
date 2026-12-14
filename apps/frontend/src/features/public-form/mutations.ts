import { useMutation } from 'react-query'

import { SubmissionResponseDto } from 'formsg-shared/types'
import {
  FormAuthType,
  SubmitFormFeedbackBodyDto,
  SubmitFormIssueBodyDto,
} from 'formsg-shared/types/form'

import { useToast } from '~hooks/useToast'

import { useStorePrefillQuery } from './hooks/useStorePrefillQuery'
import {
  prepareAttachmentUploads,
  type PreviousMultiAttachments,
} from './utils/attachmentUploads'
import { setExpectedAuthFormId } from './utils/authRedirectStorage'
import {
  FieldIdToQuarantineKeyType,
  getAttachmentPresignedPostData,
  getMrfStepAuthRedirectUrl,
  getPublicFormAuthRedirectUrl,
  logoutMrfStep,
  logoutPublicForm,
  SubmitEmailFormArgs,
  submitEmailModeForm,
  submitEmailModeFormWithFetch,
  submitFormFeedback,
  submitFormIssue,
  submitMultirespondentForm,
  SubmitStorageFormClearArgs,
  submitStorageModeForm,
  submitStorageModeFormWithFetch,
  updateMultirespondentSubmission,
  uploadAttachmentToQuarantine,
} from './PublicFormService'

/** The pending step of an MRF submission, whose login replaces Step 1's. */
export type MrfStepAuthTarget = {
  submissionId: string
  stepToken?: string
}

export const usePublicAuthMutations = ({
  formId,
  authType,
  mrfStep,
}: {
  formId: string
  authType?: Exclude<FormAuthType, FormAuthType.NIL>
  mrfStep?: MrfStepAuthTarget
}) => {
  const { storePrefillQuery } = useStorePrefillQuery()

  const toast = useToast({ status: 'success', isClosable: true })

  const handleLoginMutation = useMutation(
    () => {
      // Also keeps the submission key and step token for the return trip.
      const encodedQuery = storePrefillQuery()
      return mrfStep
        ? getMrfStepAuthRedirectUrl({ formId, ...mrfStep, encodedQuery })
        : getPublicFormAuthRedirectUrl(formId, false, encodedQuery)
    },
    {
      onSuccess: (redirectUrl) => {
        // Only MyInfo carries the origin-wide FAPI session cookie that can be
        // claimed by another form, so only MyInfo needs the tab-scoped guard.
        if (authType === FormAuthType.MyInfo) {
          setExpectedAuthFormId(formId)
        }
        window.location.assign(redirectUrl)
      },
      onError: (error: Error) => {
        toast({
          description: error.message,
          status: 'danger',
        })
      },
    },
  )

  const handleLogoutMutation = useMutation(
    (authType: Exclude<FormAuthType, FormAuthType.NIL>) =>
      mrfStep
        ? logoutMrfStep(formId, mrfStep.submissionId)
        : logoutPublicForm(authType),
    {
      onSuccess: () => {
        // Refresh browser to reset form state.
        window.location.reload()
      },
    },
  )

  return {
    handleLoginMutation,
    handleLogoutMutation,
  }
}

export const usePublicFormMutations = (
  formId: string,
  submissionId?: string,
  submissionSecretKey?: string,
  stepToken?: string,
  previousFiles?: PreviousMultiAttachments,
) => {
  const submitEmailModeFormMutation = useMutation(
    (args: Omit<SubmitEmailFormArgs, 'formId'>) => {
      return submitEmailModeForm({ ...args, formId })
    },
  )

  // TODO (#5826): Fallback mutation using Fetch. Remove once network error is resolved
  const submitEmailModeFormFetchMutation = useMutation(
    (args: Omit<SubmitEmailFormArgs, 'formId'>) => {
      return submitEmailModeFormWithFetch({ ...args, formId })
    },
  )

  const useSubmitMutationWithAttachmentVirusScanning = (
    f: (
      args: SubmitStorageFormClearArgs & {
        fieldIdToQuarantineKeyMap: FieldIdToQuarantineKeyType[]
        submissionId: typeof submissionId
      },
    ) => Promise<SubmissionResponseDto>,
  ) =>
    useMutation(async (args: Omit<SubmitStorageFormClearArgs, 'formId'>) => {
      const { formInputs, uploads, answers } = prepareAttachmentUploads(
        args.formFields,
        args.formInputs,
        submissionId ? previousFiles : undefined,
      )
      const keys = new Map<string, string>()
      if (uploads.size) {
        const posts = await getAttachmentPresignedPostData({
          formId,
          attachmentSizes: Array.from(uploads, ([id, file]) => ({
            id,
            size: file.size,
          })),
        })
        await Promise.all(
          posts.map(async ({ id, presignedPostData }) => {
            const file = uploads.get(id)
            if (!file) throw new Error('Field is not attachment')
            const result = await uploadAttachmentToQuarantine(
              presignedPostData,
              file,
            )
            if (result.status < 200 || result.status > 299)
              throw new Error(`Attachment upload failed - ${result.statusText}`)
            const key = presignedPostData.fields.key
            if (!key)
              throw new Error('key is not defined in presigned post data')
            keys.set(id, key)
          }),
        )
      }
      return f({
        ...args,
        formInputs,
        formId,
        submissionId,
        fieldIdToQuarantineKeyMap: answers(keys),
      })
    })

  const submitStorageModeFormMutation =
    useSubmitMutationWithAttachmentVirusScanning(submitStorageModeForm)

  const submitStorageModeFormFetchMutation =
    useSubmitMutationWithAttachmentVirusScanning(submitStorageModeFormWithFetch)

  const submitMultirespondentFormMutation =
    useSubmitMutationWithAttachmentVirusScanning(submitMultirespondentForm)

  const updateMultirespondentSubmissionMutation =
    useSubmitMutationWithAttachmentVirusScanning((args) =>
      updateMultirespondentSubmission({
        ...args,
        submissionSecretKey,
        stepToken,
      }),
    )

  return {
    submitEmailModeFormMutation,
    submitEmailModeFormFetchMutation,
    submitStorageModeFormMutation,
    submitStorageModeFormFetchMutation,
    submitMultirespondentFormMutation,
    updateMultirespondentSubmissionMutation,
  }
}

export const useSubmitFormFeedbackMutation = (
  formId: string,
  submissionId: string,
) => {
  const toast = useToast({ isClosable: true })

  const submitFormFeedbackMutation = useMutation(
    (args: SubmitFormFeedbackBodyDto) =>
      submitFormFeedback(formId, submissionId, args),
    {
      onError: (error: Error) => {
        toast({ status: 'danger', description: error.message })
      },
    },
  )

  return { submitFormFeedbackMutation }
}

export const useSubmitFormIssueMutations = (formId: string) => {
  const toast = useToast({ isClosable: true })

  const submitFormIssueMutation = useMutation(
    (args: SubmitFormIssueBodyDto) => submitFormIssue(formId, args),
    {
      onError: (error: Error) => {
        toast({ status: 'danger', description: error.message })
      },
    },
  )
  return { submitFormIssueMutation }
}
