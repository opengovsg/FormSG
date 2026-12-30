import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQueryClient } from 'react-query'
import { useNavigate } from 'react-router'

import {
  AdminFeedbackRatingValue,
  AdminUseEmailModeFeedbackDto,
} from 'formsg-shared/types'
import {
  CreateEmailFormBodyDto,
  CreateMultirespondentFormBodyDto,
  CreateStorageFormBodyDto,
  DuplicateFormBodyDto,
  FormDto,
  FormId,
  PublicFormViewDto,
} from 'formsg-shared/types/form/form'

import { ApiError } from '~typings/core'

import { ADMINFORM_ROUTE } from '~constants/routes'
import { useToast } from '~hooks/useToast'

import { adminFormKeys } from '~features/admin-form/common/queries'
import { trackCreateFormFailed } from '~features/analytics/AnalyticsService'

import { workspaceKeys } from './queries'
import {
  createAdminFeedback,
  createEmailModeForm,
  createMultirespondentModeForm,
  createStorageModeForm,
  createWorkspace,
  deleteAdminForm,
  deleteWorkspace,
  dupeEmailModeForm,
  dupeMultirespondentModeForm,
  dupeStorageModeForm,
  moveFormsToWorkspace,
  removeFormsFromWorkspaces,
  submitUseEmailFormFeedback,
  updateAdminFeedback,
  updateWorkspaceTitle,
} from './WorkspaceService'

const useCommonHooks = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const toast = useToast({ status: 'danger', isClosable: true })

  const handleSuccess = useCallback(
    (data: Pick<FormDto, '_id'>) => {
      queryClient.invalidateQueries(workspaceKeys.dashboard)
      queryClient.invalidateQueries(workspaceKeys.workspaces)
      navigate(`${ADMINFORM_ROUTE}/${data._id}`)
    },
    [navigate, queryClient],
  )

  const handleSuccessWithoutRedirect = useCallback(
    (data: FormDto) => {
      queryClient.invalidateQueries(workspaceKeys.dashboard)
      queryClient.invalidateQueries(workspaceKeys.workspaces)
      return data
    },
    [queryClient],
  )

  const handleError = useCallback(
    (error: ApiError) => {
      toast({
        description: error.message,
      })
      trackCreateFormFailed()
    },
    [toast],
  )

  return {
    handleSuccess,
    handleSuccessWithoutRedirect,
    handleError,
  }
}

export const useCreateFormMutations = () => {
  const { handleError, handleSuccess, handleSuccessWithoutRedirect } =
    useCommonHooks()

  const queryClient = useQueryClient()

  const createEmailModeFormMutation = useMutation<
    FormDto,
    ApiError,
    CreateEmailFormBodyDto
  >((params) => createEmailModeForm(params), {
    onSuccess: handleSuccess,
    onError: handleError,
  })

  const createStorageModeFormMutation = useMutation<
    FormDto,
    ApiError,
    CreateStorageFormBodyDto
  >((params) => createStorageModeForm(params), {
    onSuccess: (data) => {
      handleSuccessWithoutRedirect(data)
      queryClient.setQueryData(workspaceKeys.lastCreatedForm, data._id)
    },
    onError: handleError,
  })

  const createMultirespondentModeFormMutation = useMutation<
    FormDto,
    ApiError,
    CreateMultirespondentFormBodyDto
  >((params) => createMultirespondentModeForm(params), {
    onSuccess: (data) => {
      handleSuccessWithoutRedirect(data)
      queryClient.setQueryData(workspaceKeys.lastCreatedForm, data._id)
    },
    onError: handleError,
  })

  return {
    createEmailModeFormMutation,
    createStorageModeFormMutation,
    createMultirespondentModeFormMutation,
  }
}

export const useDuplicateFormMutations = () => {
  const { handleSuccess, handleSuccessWithoutRedirect, handleError } =
    useCommonHooks()

  const queryClient = useQueryClient()

  const dupeEmailModeFormMutation = useMutation<
    FormDto,
    ApiError,
    DuplicateFormBodyDto & { formIdToDuplicate: FormId }
  >(
    ({ formIdToDuplicate, ...params }) =>
      dupeEmailModeForm(formIdToDuplicate, params),
    {
      onSuccess: handleSuccess,
      onError: handleError,
    },
  )

  const dupeStorageModeFormMutation = useMutation<
    FormDto,
    ApiError,
    DuplicateFormBodyDto & { formIdToDuplicate: FormId }
  >(
    ({ formIdToDuplicate, ...params }) =>
      dupeStorageModeForm(formIdToDuplicate, params),
    {
      onSuccess: (data) => {
        handleSuccessWithoutRedirect(data)
        queryClient.setQueryData(workspaceKeys.lastCreatedForm, data._id)
      },
      onError: handleError,
    },
  )

  const dupeMultirespondentModeFormMutation = useMutation<
    FormDto,
    ApiError,
    DuplicateFormBodyDto & { formIdToDuplicate: FormId }
  >(
    ({ formIdToDuplicate, ...params }) =>
      dupeMultirespondentModeForm(formIdToDuplicate, params),
    {
      onSuccess: (data) => {
        handleSuccessWithoutRedirect(data)
        queryClient.setQueryData(workspaceKeys.lastCreatedForm, data._id)
      },
      onError: handleError,
    },
  )

  return {
    dupeEmailModeFormMutation,
    dupeStorageModeFormMutation,
    dupeMultirespondentModeFormMutation,
  }
}

export const useDeleteFormMutation = () => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.workspace.toasts',
  })
  const queryClient = useQueryClient()
  const toast = useToast({ status: 'danger', isClosable: true })

  const handleSuccess = useCallback(
    (formId: string) => {
      queryClient.invalidateQueries(adminFormKeys.id(formId))
      queryClient.invalidateQueries(workspaceKeys.dashboard)
      queryClient.invalidateQueries(workspaceKeys.workspaces)
      toast({
        status: 'success',
        description: t('formDeleted'),
      })
    },
    [queryClient, toast, t],
  )

  const handleError = useCallback(
    (error: ApiError) => {
      toast({
        description: error.message,
      })
    },
    [toast],
  )

  const deleteFormMutation = useMutation(
    (formId: FormId) => deleteAdminForm(formId),
    {
      onSuccess: (_, formId) => handleSuccess(formId),
      onError: handleError,
    },
  )

  return { deleteFormMutation }
}
export const useAdminFeedbackMutation = () => {
  const createAdminFeedbackMutation = useMutation(createAdminFeedback)
  const updateAdminFeedbackMutation = useMutation(
    ({
      feedbackId,
      comment,
      csat,
      easeOfUse,
    }: {
      feedbackId: string
      comment?: string
      easeOfUse?: AdminFeedbackRatingValue
      csat?: AdminFeedbackRatingValue
    }) => updateAdminFeedback(feedbackId, { comment, csat, easeOfUse }),
  )

  return { createAdminFeedbackMutation, updateAdminFeedbackMutation }
}

export const useWorkspaceMutations = () => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.workspace.toasts',
  })
  const queryClient = useQueryClient()

  const toast = useToast({ isClosable: true })

  const handleSuccess = useCallback(
    (description: string) => {
      queryClient.invalidateQueries(workspaceKeys.workspaces)
      toast({
        description: description,
      })
    },
    [toast, queryClient],
  )

  const handleError = useCallback(
    (error: ApiError) => {
      toast({
        description: error.message,
      })
    },
    [toast],
  )
  const createWorkspaceMutation = useMutation(
    (params: { title: string }) => createWorkspace(params),
    {
      onSuccess: () => handleSuccess(t('folderCreated')),
      onError: handleError,
    },
  )

  const moveWorkspaceMutation = useMutation(
    (params: {
      formIds: FormId[]
      destWorkspaceId: string
      destWorkspaceTitle: string
    }) => moveFormsToWorkspace(params),
    {
      onSuccess: (_, { destWorkspaceTitle }) =>
        handleSuccess(t('formMoved', { folderName: destWorkspaceTitle })),
      onError: handleError,
    },
  )

  const updateWorkspaceTitleMutation = useMutation(
    (params: { title: string; destWorkspaceId: string }) =>
      updateWorkspaceTitle(params),
    {
      onSuccess: () => handleSuccess(t('folderRenamed')),
      onError: handleError,
    },
  )

  const deleteWorkspaceMutation = useMutation(
    (params: { destWorkspaceId: string }) => deleteWorkspace(params),
    {
      onSuccess: () => handleSuccess(t('folderDeleted')),
      onError: handleError,
    },
  )

  // to remove a singular form mutation
  // can be extended to remove multiple forms from workspaces
  const removeFormFromWorkspacesMutation = useMutation(
    (params: { formId: FormId }) =>
      removeFormsFromWorkspaces({ formIds: [params.formId] }),
    {
      onSuccess: () => handleSuccess(t('formRemovedFromFolder')),
      onError: handleError,
    },
  )

  return {
    createWorkspaceMutation,
    moveWorkspaceMutation,
    updateWorkspaceTitleMutation,
    deleteWorkspaceMutation,
    removeFormFromWorkspacesMutation,
  }
}

// TODO: (Kill Email Mode) Remove this route after kill email mode is fully implemented.
export const useEmailModeFeedbackMutation = () => {
  const emailModeFeedbackMutation = useMutation(
    (params: {
      body: AdminUseEmailModeFeedbackDto
      feedbackForm: PublicFormViewDto
    }) => submitUseEmailFormFeedback(params),
  )

  return { emailModeFeedbackMutation }
}
