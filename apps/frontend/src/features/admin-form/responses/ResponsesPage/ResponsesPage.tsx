import { useTranslation } from 'react-i18next'

import { FormResponseMode } from 'formsg-shared/types/form'

import { useToast } from '~hooks/useToast'

import { useAdminForm } from '~features/admin-form/common/queries'

import { EmailResponsesTab } from './email'
import { ResponsesPageSkeleton } from './ResponsesPageSkeleton'
import { StorageResponsesTab } from './storage'

export const ResponsesPage = (): JSX.Element => {
  const { t } = useTranslation()
  const { data: form, isLoading } = useAdminForm()

  const toast = useToast({ status: 'danger' })

  if (isLoading) return <ResponsesPageSkeleton />

  if (!form) {
    toast({
      description: t('features.adminForm.toasts.form.retrieval.error'),
    })
    return <ResponsesPageSkeleton />
  }

  if (form.responseMode === FormResponseMode.Email) {
    return <EmailResponsesTab />
  }

  return <StorageResponsesTab />
}
