import { useTranslation } from 'react-i18next'
import { useMutation, useQueryClient } from 'react-query'

import { ApiError } from '~typings/core'

import { useToast } from '~hooks/useToast'

import { adminFormKeys } from '../../common/queries'
import {
  addAssignees,
  fixWorkflowStep,
  sendBackWorkflow,
  stopWorkflow,
} from '../AdminSubmissionsService'
import { adminFormResponsesKeys } from '../queries'

import { WORKFLOW_ACTIONS_I18N } from './i18n'

export const useStopWorkflowMutation = (formId: string) => {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const toast = useToast({ isClosable: true })

  return useMutation(
    (params: { submissionId: string; emails: string[]; remarks?: string }) =>
      stopWorkflow({ formId, ...params }),
    {
      onSuccess: () => {
        toast({
          status: 'success',
          description: t(`${WORKFLOW_ACTIONS_I18N}.stopModal.toastSuccess`),
        })
      },
      onError: (error: ApiError) => {
        toast({ status: 'danger', description: error.message })
      },
      onSettled: () => {
        void queryClient.invalidateQueries(adminFormResponsesKeys.id(formId))
      },
    },
  )
}

export const useAddAssigneesMutation = (formId: string) => {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const toast = useToast({ isClosable: true })

  return useMutation(
    (params: {
      submissionId: string
      emails: string[]
      submissionSecretKey: string
      stepToken?: string
      expectedStepNumber: number
      remarks?: string
    }) => addAssignees({ formId, ...params }),
    {
      onSuccess: ({ emails }) => {
        toast({
          status: 'success',
          description: t(
            `${WORKFLOW_ACTIONS_I18N}.addAssigneeModal.toastSuccess`,
            { count: emails.length },
          ),
        })
      },
      onError: (error: ApiError) => {
        toast({ status: 'danger', description: error.message })
      },
      onSettled: () => {
        void queryClient.invalidateQueries(adminFormResponsesKeys.id(formId))
      },
    },
  )
}

export const useSendBackWorkflowMutation = (formId: string) => {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const toast = useToast({ isClosable: true })

  return useMutation(
    (params: {
      submissionId: string
      targetStepNumber: number
      expectedStepNumber: number
      submissionSecretKey: string
      remarks?: string
      stepOneRecipientEmail?: string
      clearResponses: boolean
    }) => sendBackWorkflow({ formId, ...params }),
    {
      onSuccess: ({ stepNumber }) => {
        toast({
          status: 'success',
          description: t(
            `${WORKFLOW_ACTIONS_I18N}.sendBackModal.toastSuccess`,
            {
              stepNumber,
            },
          ),
        })
      },
      onError: (error: ApiError) => {
        toast({ status: 'danger', description: error.message })
        void queryClient.invalidateQueries(adminFormKeys.id(formId))
      },
      onSettled: () => {
        void queryClient.invalidateQueries(adminFormResponsesKeys.id(formId))
      },
    },
  )
}

export const useFixStepMutation = (formId: string) => {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const toast = useToast({ isClosable: true })

  return useMutation(
    (params: {
      submissionId: string
      targetStepNumber: number
      expectedStepNumber: number
      submissionSecretKey: string
      clearResponses: boolean
      remarks?: string
      stepOneRecipientEmail?: string
    }) => fixWorkflowStep({ formId, ...params }),
    {
      onSuccess: ({ stepNumber }) => {
        toast({
          status: 'success',
          description: t(
            `${WORKFLOW_ACTIONS_I18N}.sendBackModal.fixStepToastSuccess`,
            {
              stepNumber,
            },
          ),
        })
      },
      onError: (error: ApiError) => {
        toast({ status: 'danger', description: error.message })
        void queryClient.invalidateQueries(adminFormKeys.id(formId))
      },
      onSettled: () => {
        void queryClient.invalidateQueries(adminFormResponsesKeys.id(formId))
      },
    },
  )
}
