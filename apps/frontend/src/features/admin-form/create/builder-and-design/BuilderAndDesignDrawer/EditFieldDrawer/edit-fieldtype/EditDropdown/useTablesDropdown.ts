import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { useParams } from 'react-router'

import { TablesDropdownChoice, TablesDropdownDto } from 'formsg-shared/types'

import { ApiError } from '~typings/core'

import { useToast } from '~hooks/useToast'
import { ApiService } from '~services/ApiService'

import { ADMIN_FORM_ENDPOINT } from '~features/admin-form/common/AdminViewFormService'
import { adminFormKeys } from '~features/admin-form/common/queries'
import { adminFormSettingsKeys } from '~features/admin-form/settings/queries'

const useKeys = (fieldId = '') => {
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')
  return {
    formId,
    queryKey: [...adminFormKeys.id(formId), 'tablesDropdown', fieldId],
    endpoint: `${ADMIN_FORM_ENDPOINT}/${formId}/tables/dropdowns/${fieldId}`,
  }
}

/**
 * Where the options of a dropdown come from. Read again whenever the field is
 * opened, as the table can change meanwhile.
 *
 * @param fieldId missing for a field that is not saved yet, or a form that
 * cannot use Tables
 */
export const useTablesDropdown = (fieldId?: string) => {
  const { queryKey, endpoint } = useKeys(fieldId)
  return useQuery<TablesDropdownDto, ApiError>(
    queryKey,
    () => ApiService.get<TablesDropdownDto>(endpoint).then(({ data }) => data),
    { staleTime: 0, enabled: !!fieldId },
  )
}

/** Errors are shown beside the choices, so there is no toast for them. */
export const useSaveTablesDropdown = (fieldId: string) => {
  const { t } = useTranslation()
  const { formId, queryKey, endpoint } = useKeys(fieldId)
  const queryClient = useQueryClient()
  const toast = useToast({ status: 'success', isClosable: true })

  return useMutation<TablesDropdownDto, ApiError, TablesDropdownChoice>(
    (choice) =>
      ApiService.post<TablesDropdownDto>(endpoint, choice).then(
        ({ data }) => data,
      ),
    {
      onSuccess: (current) => {
        queryClient.setQueryData(queryKey, current)
        toast.closeAll()
        toast({
          description: t(
            'features.adminForm.sidebar.fields.dropdown.tables.saveSuccess',
          ),
        })
      },
      // The table may not be what this page shows.
      onError: () =>
        queryClient.invalidateQueries(
          adminFormSettingsKeys.tablesOptions(formId),
        ),
    },
  )
}

export const useStopTablesDropdown = (fieldId: string) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.adminForm.sidebar.fields.dropdown.tables',
  })
  const { queryKey, endpoint } = useKeys(fieldId)
  const queryClient = useQueryClient()
  const toast = useToast({ status: 'success', isClosable: true })

  return useMutation(
    (sourceId: string) =>
      ApiService.post<TablesDropdownDto>(`${endpoint}/remove`, {
        sourceId,
      }).then(({ data }) => data),
    {
      onSuccess: (current) => {
        queryClient.setQueryData(queryKey, current)
        toast.closeAll()
        toast(
          current.source
            ? { description: t('stillUsed'), status: 'warning' }
            : { description: t('stopSuccess') },
        )
      },
      onError: () => {
        toast.closeAll()
        toast({ description: t('stopError'), status: 'danger' })
      },
    },
  )
}
