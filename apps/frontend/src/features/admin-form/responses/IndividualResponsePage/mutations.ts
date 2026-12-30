import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation } from 'react-query'
import FileSaver from 'file-saver'

import { useToast } from '~hooks/useToast'
import formsgSdk from '~utils/formSdk'

import { AttachmentsDownloadMap } from '../ResponsesPage/storage/types'
import {
  downloadAndDecryptAttachment,
  downloadAndDecryptAttachmentsAsZip,
} from '../ResponsesPage/storage/utils/downloadAndDecryptAttachment'

export const useMutateDownloadAttachments = () => {
  const { t } = useTranslation('translation', {
    keyPrefix:
      'features.adminForm.responses.individualResponse.attachmentDownloadToast',
  })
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

  const downloadAttachmentMutation = useMutation(
    async ({
      url,
      secretKey,
      fileName,
    }: {
      url: string
      secretKey: string
      fileName: string
    }) => {
      const byteArray = await downloadAndDecryptAttachment(
        { formsgSdk },
        url,
        secretKey,
      )
      if (!byteArray) throw new Error('Invalid file')
      FileSaver.saveAs(new Blob([byteArray]), fileName)
      return fileName
    },
    {
      onSuccess: (fileName) => {
        toast.closeAll()
        toast({ description: t('single', { fileName }) })
      },
      onError: handleError,
    },
  )

  const downloadAttachmentsAsZipMutation = useMutation(
    async ({
      attachmentDownloadUrls,
      secretKey,
      fileName,
    }: {
      attachmentDownloadUrls: AttachmentsDownloadMap
      secretKey: string
      fileName: string
    }) => {
      const { blob, fileCount } = await downloadAndDecryptAttachmentsAsZip(
        { formsgSdk },
        attachmentDownloadUrls,
        secretKey,
      )
      FileSaver.saveAs(blob, fileName)
      return fileCount
    },
    {
      onSuccess: (numAttachments) => {
        toast.closeAll()
        toast({
          description: t('zip', { count: numAttachments }),
        })
      },
      onError: handleError,
    },
  )

  return { downloadAttachmentMutation, downloadAttachmentsAsZipMutation }
}
