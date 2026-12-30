import { useTranslation } from 'react-i18next'
import { useMutation, useQueryClient } from 'react-query'

import {
  SendUserContactOtpDto,
  TransferOwnershipRequestDto,
  UpdateUserLastSeenFlagDto,
  UserDto,
  VerifyUserContactOtpDto,
} from 'formsg-shared/types/user'

import { ApiError } from '~typings/core'

import { useToast } from '~hooks/useToast'

import {
  generateUserContactOtp,
  transferOwnership,
  updateUserLastSeenFlagVersion,
  verifyUserContactOtp,
} from '~features/user/UserService'

import { userKeys } from './queries'

export const useUserMutations = () => {
  const { t } = useTranslation('translation', { keyPrefix: 'features.user' })
  const queryClient = useQueryClient()
  const toast = useToast({ status: 'success', isClosable: true })
  const failureToast = useToast({ status: 'danger', isClosable: true })

  const generateOtpMutation = useMutation<
    void,
    ApiError,
    SendUserContactOtpDto
  >((params) => generateUserContactOtp(params))

  const verifyOtpMutation = useMutation<
    UserDto,
    ApiError,
    VerifyUserContactOtpDto
  >((params) => verifyUserContactOtp(params), {
    onSuccess: (data) => {
      queryClient.setQueryData(userKeys.base, data)
      toast({
        description: t('emergencyContact.toast.added'),
      })
    },
  })

  const updateLastSeenFlagMutation = useMutation<
    UserDto,
    ApiError,
    UpdateUserLastSeenFlagDto
  >((params) => updateUserLastSeenFlagVersion(params), {
    onSuccess: (newData) => {
      queryClient.setQueryData(userKeys.base, newData)
    },
  })

  const transferOwnershipMutation = useMutation(
    (params: TransferOwnershipRequestDto) => transferOwnership(params),
    {
      onSuccess: (_data, { email }) => {
        toast({
          description: t('transferOwnership.toast.success', { email }),
        })
      },
      onError: (error: ApiError) => {
        failureToast({
          description: t('transferOwnership.toast.error', {
            message: error.message,
          }),
        })
      },
    },
  )

  return {
    generateOtpMutation,
    verifyOtpMutation,
    updateLastSeenFlagMutation,
    transferOwnershipMutation,
  }
}
