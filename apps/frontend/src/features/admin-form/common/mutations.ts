import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQueryClient } from 'react-query'
import { useNavigate, useParams } from 'react-router'

import {
  AdminFormDto,
  AdminStorageFormDto,
  EndPageUpdateDto,
  FormPermission,
  FormPermissionsDto,
  FormSettings,
  PaymentsProductUpdateDto,
  PaymentsUpdateDto,
  StartPageUpdateDto,
} from 'formsg-shared/types/form/form'

import { DASHBOARD_ROUTE } from '~constants/routes'
import { useToast } from '~hooks/useToast'
import { HttpError } from '~services/ApiService'

import { updateFormTitle } from '~features/admin-form/settings/SettingsService'
import {
  SubmitEmailFormArgs,
  SubmitStorageFormArgs,
} from '~features/public-form/PublicFormService'
import { workspaceKeys } from '~features/workspace/queries'

import {
  submitEmailModeFormPreview,
  submitEmailModeFormPreviewWithFetch,
  submitStorageModeFormPreview,
  submitStorageModeFormPreviewWithFetch,
} from '../common/AdminViewFormService'
import { downloadFormIssue } from '../responses/FeedbackPage/issue/IssueService'
import { downloadFormReview } from '../responses/FeedbackPage/review/ReviewService'
import { sendReminderForPendingMrfResponse } from '../responses/ResponsesPage/storage/UnlockedResponses/ResponsesTable/reminders/ReminderService'

import { useCollaboratorWizard } from './components/CollaboratorModal/CollaboratorWizardContext'
import { permissionsToRole } from './components/CollaboratorModal/utils'
import {
  updateFormEndPage,
  updateFormPaymentProducts,
  updateFormPayments,
  updateFormStartPage,
} from './AdminFormPageService'
import {
  removeSelfFromFormCollaborators,
  transferFormOwner,
  updateFormCollaborators,
} from './AdminViewFormService'
import { adminFormKeys } from './queries'

export type MutateAddCollaboratorArgs = {
  newPermission: FormPermission
  currentPermissions: FormPermissionsDto
}

export type MutateRemoveCollaboratorArgs = {
  permissionToRemove: FormPermission
  currentPermissions: FormPermissionsDto
}

export type DownloadFormFeedbackMutationArgs = {
  formId: string
  formTitle: string
}

export type DownloadFormIssuesMutationArgs = {
  formId: string
  formTitle: string
  count: number | undefined
}

enum FormCollaboratorAction {
  UPDATE,
  ADD,
  REMOVE,
  TRANSFER_OWNERSHIP,
  REMOVE_SELF,
}

export const useMutateCollaborators = () => {
  const { formId } = useCollaboratorWizard()
  if (!formId) throw new Error('No formId provided to useMutateCollaborators')

  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const toast = useToast({ status: 'success', isClosable: true })

  const updateFormData = useCallback(
    (newData: FormPermissionsDto) => {
      queryClient.setQueryData(adminFormKeys.collaborators(formId), newData)
      // Only update adminForm if it already has prior data.
      queryClient.setQueryData<AdminFormDto | undefined>(
        adminFormKeys.id(formId),
        (oldData) =>
          oldData
            ? {
                ...oldData,
                permissionList: newData,
              }
            : undefined,
      )
    },
    [formId, queryClient],
  )

  const getMappedBadRequestErrorMessage = useCallback(
    (
      formCollaboratorAction: FormCollaboratorAction,
      originalErrorMessage: string,
    ): string => {
      let badRequestErrorMessage
      switch (formCollaboratorAction) {
        case FormCollaboratorAction.ADD:
          badRequestErrorMessage = t(
            'features.adminForm.commonMutations.collaborator.unableToAddOrEdit',
          )
          break
        case FormCollaboratorAction.TRANSFER_OWNERSHIP:
          badRequestErrorMessage = originalErrorMessage
          break
        default:
          badRequestErrorMessage = t(
            'features.adminForm.commonMutations.collaborator.sorryErrorOccurred',
          )
      }

      return badRequestErrorMessage
    },
    [t],
  )

  const getMappedDefaultErrorMessage = useCallback(
    (formCollaboratorAction: FormCollaboratorAction): string => {
      let defaultErrorMessage
      switch (formCollaboratorAction) {
        case FormCollaboratorAction.ADD:
          defaultErrorMessage = t(
            'features.adminForm.commonMutations.collaborator.errorAdding',
          )
          break
        case FormCollaboratorAction.UPDATE:
          defaultErrorMessage = t(
            'features.adminForm.commonMutations.collaborator.errorUpdating',
          )
          break
        case FormCollaboratorAction.REMOVE:
          defaultErrorMessage = t(
            'features.adminForm.commonMutations.collaborator.errorRemoving',
          )
          break
        case FormCollaboratorAction.REMOVE_SELF:
          defaultErrorMessage = t(
            'features.adminForm.commonMutations.collaborator.errorRemovingSelf',
          )
          break
        case FormCollaboratorAction.TRANSFER_OWNERSHIP:
          defaultErrorMessage = t(
            'features.adminForm.commonMutations.collaborator.errorTransferringOwnership',
          )
          break
        //should not reach
        default:
          defaultErrorMessage = t(
            'features.adminForm.commonMutations.collaborator.errorGeneric',
          )
      }
      return defaultErrorMessage
    },
    [t],
  )

  const getMappedErrorMessage = useCallback(
    (
      error: Error,
      formCollaboratorAction: FormCollaboratorAction,
      requestEmail?: string,
    ): string => {
      // check if error is an instance of HttpError to be able to access status code of error
      if (error instanceof HttpError) {
        let errorMessage
        switch (error.code) {
          case 422:
            errorMessage = requestEmail
              ? t(
                  'features.adminForm.commonMutations.collaborator.notWhitelisted',
                  { email: requestEmail },
                )
              : t(
                  'features.adminForm.commonMutations.collaborator.unexpectedError422',
                )
            break
          case 400:
            errorMessage = getMappedBadRequestErrorMessage(
              formCollaboratorAction,
              error.message,
            )
            break
          default:
            errorMessage = getMappedDefaultErrorMessage(formCollaboratorAction)
        }
        return errorMessage
      }
      // if error is not of type HttpError return the error message encapsulated in Error object
      return error.message
    },
    [getMappedBadRequestErrorMessage, getMappedDefaultErrorMessage, t],
  )

  const handleSuccess = useCallback(
    ({
      newData,
      toastDescription,
    }: {
      newData: FormPermissionsDto
      toastDescription: React.ReactNode
    }) => {
      toast.closeAll()
      updateFormData(newData)

      // Show toast on success.
      toast({
        description: toastDescription,
      })
    },
    [toast, updateFormData],
  )

  const handleError = useCallback(
    (
      error: Error,
      formCollaboratorAction: FormCollaboratorAction,
      requestEmail?: string,
    ) => {
      toast.closeAll()
      toast({
        description: getMappedErrorMessage(
          error,
          formCollaboratorAction,
          requestEmail,
        ),
        status: 'danger',
      })
    },
    [getMappedErrorMessage, toast],
  )

  const mutateUpdateCollaborator = useMutation(
    ({
      permissionToUpdate,
      currentPermissions,
    }: {
      permissionToUpdate: FormPermission
      currentPermissions: FormPermissionsDto
    }) => {
      const index = currentPermissions.findIndex(
        (c) => c.email === permissionToUpdate.email,
      )
      if (index === -1)
        throw new Error(
          t(
            'features.adminForm.commonMutations.collaborator.collaboratorNotFound',
          ),
        )
      const permissionListToUpdate = currentPermissions.slice()
      // Replace old permissions with new permission.
      permissionListToUpdate[index] = permissionToUpdate

      return updateFormCollaborators(formId, permissionListToUpdate)
    },
    {
      onSuccess: (newData, { permissionToUpdate }) => {
        const toastDescription = t(
          'features.adminForm.commonMutations.collaborator.updated',
          {
            email: permissionToUpdate.email,
            role: permissionsToRole(permissionToUpdate),
          },
        )
        handleSuccess({ newData, toastDescription })
      },
      onError: (error: Error, { permissionToUpdate }) => {
        handleError(
          error,
          FormCollaboratorAction.UPDATE,
          permissionToUpdate.email,
        )
      },
    },
  )

  const mutateAddCollaborator = useMutation(
    ({ newPermission, currentPermissions }: MutateAddCollaboratorArgs) => {
      const rebuiltPermissions = [newPermission].concat(currentPermissions)
      return updateFormCollaborators(formId, rebuiltPermissions)
    },
    {
      onSuccess: (newData, { newPermission }) => {
        const toastDescription = t(
          'features.adminForm.commonMutations.collaborator.added',
          {
            email: newPermission.email,
            role: permissionsToRole(newPermission),
          },
        )
        handleSuccess({ newData, toastDescription })
      },
      onError: (error: Error, { newPermission }) => {
        handleError(error, FormCollaboratorAction.ADD, newPermission.email)
      },
    },
  )

  const mutateRemoveCollaborator = useMutation(
    ({
      permissionToRemove,
      currentPermissions,
    }: MutateRemoveCollaboratorArgs) => {
      const filteredList = currentPermissions.filter(
        (c) => c.email !== permissionToRemove.email,
      )
      return updateFormCollaborators(formId, filteredList)
    },
    {
      onSuccess: (newData, { permissionToRemove }) => {
        // TODO: Decide if we want to allow redo (via readding permission)
        const toastDescription = t(
          'features.adminForm.commonMutations.collaborator.removed',
          { email: permissionToRemove.email },
        )
        handleSuccess({ newData, toastDescription })
      },
      onError: (error: Error) => {
        handleError(error, FormCollaboratorAction.REMOVE)
      },
    },
  )

  const mutateTransferFormOwnership = useMutation(
    (newOwnerEmail: string) => transferFormOwner(formId, newOwnerEmail),
    {
      onSuccess: (newData) => {
        toast.closeAll()
        // Show toast on success.
        toast({
          description: t(
            'features.adminForm.commonMutations.collaborator.newOwner',
            { email: newData.form.admin.email },
          ),
        })

        // Update cached data.
        queryClient.setQueryData(
          adminFormKeys.collaborators(formId),
          newData.form.permissionList,
        )
        queryClient.setQueryData<AdminFormDto | undefined>(
          adminFormKeys.id(formId),
          newData.form,
        )
      },
      onError: (error: Error) => {
        handleError(error, FormCollaboratorAction.TRANSFER_OWNERSHIP)
      },
    },
  )

  const mutateRemoveSelf = useMutation(
    () => removeSelfFromFormCollaborators(formId),
    {
      onSuccess: () => {
        toast({
          description: t(
            'features.adminForm.commonMutations.collaborator.removedSelf',
          ),
        })

        // Remove all related queries from cache.
        queryClient.removeQueries(adminFormKeys.id(formId))
        queryClient.invalidateQueries(workspaceKeys.dashboard)
        queryClient.invalidateQueries(workspaceKeys.workspaces)

        navigate(DASHBOARD_ROUTE)
      },
      onError: (error: Error) => {
        handleError(error, FormCollaboratorAction.REMOVE_SELF)
      },
    },
  )

  return {
    mutateAddCollaborator,
    mutateUpdateCollaborator,
    mutateRemoveCollaborator,
    mutateTransferFormOwnership,
    mutateRemoveSelf,
  }
}

export const useMutateFormPage = () => {
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')

  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const toast = useToast({ status: 'success', isClosable: true })

  const handleError = useCallback(
    (error: Error) => {
      toast.closeAll()
      toast({
        description: error.message,
        status: 'danger',
      })
    },
    [toast],
  )

  const startPageMutation = useMutation(
    (startPage: StartPageUpdateDto) => updateFormStartPage(formId, startPage),
    {
      onSuccess: (newData) => {
        toast.closeAll()
        queryClient.setQueryData<AdminFormDto | undefined>(
          adminFormKeys.id(formId),
          (oldData) =>
            oldData ? { ...oldData, startPage: newData } : undefined,
        )
        toast({
          description: t(
            'features.adminForm.commonMutations.formPage.headerAndInstructionsUpdated',
          ),
        })
      },
      onError: handleError,
    },
  )

  const titleMutation = useMutation<FormSettings, Error, string>(
    (nextTitle: string) => updateFormTitle(formId, nextTitle),
    {
      onSuccess: (newData) => {
        queryClient.setQueryData<AdminFormDto | undefined>(
          adminFormKeys.id(formId),
          (oldData) =>
            oldData ? { ...oldData, title: newData.title } : undefined,
        )
      },
    },
  )

  const endPageMutation = useMutation(
    (endPage: EndPageUpdateDto) => updateFormEndPage(formId, endPage),
    {
      onSuccess: (newData) => {
        toast.closeAll()
        queryClient.setQueryData<AdminFormDto | undefined>(
          adminFormKeys.id(formId),
          (oldData) => (oldData ? { ...oldData, endPage: newData } : undefined),
        )
        toast({
          description: t('features.adminForm.commonMutations.endPage.updated'),
        })
      },
      onError: handleError,
    },
  )

  const paymentsMutation = useMutation(
    (payments_field: PaymentsUpdateDto) =>
      updateFormPayments(formId, payments_field),
    {
      onSuccess: (newData) => {
        toast.closeAll()
        queryClient.setQueryData<AdminStorageFormDto | undefined>(
          adminFormKeys.id(formId),
          (oldData) =>
            oldData ? { ...oldData, payments_field: newData } : undefined,
        )
        toast({
          description: t('features.adminForm.commonMutations.payments.updated'),
        })
      },
      onError: handleError,
    },
  )

  const paymentsProductMutation = useMutation(
    (products: PaymentsProductUpdateDto) =>
      updateFormPaymentProducts(formId, products),
    {
      onSuccess: (newData) => {
        toast.closeAll()
        queryClient.setQueryData<AdminStorageFormDto | undefined>(
          adminFormKeys.products(formId, newData),
          (oldData) =>
            oldData
              ? {
                  ...oldData,
                  payments_field: {
                    ...oldData.payments_field,
                    products: newData,
                  },
                }
              : undefined,
        )
        toast({
          description: t(
            'features.adminForm.commonMutations.paymentsProduct.updated',
          ),
        })
      },
      onError: handleError,
    },
  )

  return {
    startPageMutation,
    titleMutation,
    endPageMutation,
    paymentsMutation,
    paymentsProductMutation,
  }
}

export const usePreviewFormMutations = (formId: string) => {
  const submitEmailModeFormMutation = useMutation(
    (args: Omit<SubmitEmailFormArgs, 'formId'>) => {
      return submitEmailModeFormPreview({ ...args, formId })
    },
  )

  const submitStorageModeFormMutation = useMutation(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    (args: Omit<SubmitStorageFormArgs, 'formId'>) => {
      return submitStorageModeFormPreview({ formId })
    },
  )

  // TODO (#5826): Fallback mutation using Fetch. Remove once network error is resolved
  const submitEmailModeFormFetchMutation = useMutation(
    (args: Omit<SubmitEmailFormArgs, 'formId'>) => {
      return submitEmailModeFormPreviewWithFetch({ ...args, formId })
    },
  )

  const submitStorageModeFormFetchMutation = useMutation(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    (args: Omit<SubmitStorageFormArgs, 'formId'>) => {
      return submitStorageModeFormPreviewWithFetch({ formId })
    },
  )

  return {
    submitEmailModeFormMutation,
    submitStorageModeFormMutation,
    submitEmailModeFormFetchMutation,
    submitStorageModeFormFetchMutation,
  }
}

export const useFormFeedbackMutations = (headers: string[]) => {
  const toast = useToast({ status: 'success', isClosable: true })
  const { t } = useTranslation()

  const handleError = useCallback(
    (error: Error) => {
      toast.closeAll()
      toast({
        description: error.message,
        status: 'danger',
      })
    },
    [toast],
  )

  const downloadFormFeedbackMutation = useMutation(
    ({ formId, formTitle }: DownloadFormFeedbackMutationArgs) =>
      downloadFormReview(formId, formTitle, headers),
    {
      onSuccess: () => {
        toast({
          description: t(
            'features.adminForm.commonMutations.feedback.downloadStarted',
          ),
        })
      },
      onError: handleError,
    },
  )

  return { downloadFormFeedbackMutation }
}

export const useFormIssueMutations = (headers: string[]) => {
  const toast = useToast({ status: 'success', isClosable: true })
  const { t } = useTranslation()

  const handleError = useCallback(
    (error: Error) => {
      toast.closeAll()
      toast({
        description: error.message,
        status: 'danger',
      })
    },
    [toast],
  )

  const downloadFormIssuesMutation = useMutation(
    ({ formId, formTitle, count }: DownloadFormIssuesMutationArgs) =>
      downloadFormIssue(formId, formTitle, count || 0, headers),
    {
      onSuccess: () => {
        toast({
          description: t(
            'features.adminForm.commonMutations.issues.downloadStarted',
          ),
        })
      },
      onError: handleError,
    },
  )

  return { downloadFormIssueMutation: downloadFormIssuesMutation }
}

export const useFormRemindersMutations = () => {
  const toast = useToast({ status: 'success', isClosable: true })
  const { t } = useTranslation()
  const handleError = useCallback(
    (error: Error) => {
      toast.closeAll()
      toast({
        description: error.message,
        status: 'danger',
      })
    },
    [toast],
  )

  const sendReminderForResponseMutation = useMutation(
    ({
      formId,
      submissionId,
      submissionSecretKey,
      stepToken,
      remarks,
    }: {
      formId: string
      submissionId: string
      submissionSecretKey: string
      stepToken?: string
      remarks?: string
    }) => {
      return sendReminderForPendingMrfResponse({
        formId,
        submissionId,
        submissionSecretKey,
        stepToken,
        remarks,
      })
    },
    {
      onSuccess: () => {
        toast({
          description: t('features.adminForm.commonMutations.reminder.sent'),
        })
      },
      onError: handleError,
    },
  )

  return { sendReminderForResponseMutation }
}
