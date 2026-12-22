import { useState } from 'react'
import { QueryClient, useQuery, UseQueryResult } from 'react-query'
import { useParams } from 'react-router'

import {
  TablesColumnDto,
  TablesConnectionDto,
  TablesPrefillDto,
  TablesTableDto,
} from 'formsg-shared/types'
import { FormSettings } from 'formsg-shared/types/form/form'
import { EncryptedStringsMessageContent } from 'formsg-shared/utils/crypto'

import { ApiError } from '~typings/core'

import { adminFormKeys } from '../common/queries'

import {
  getFormEncryptedWhitelistedSubmitterIds,
  getFormSettings,
  getTablesColumns,
  getTablesConnection,
  getTablesPrefill,
  getTablesTables,
  validateStripeAccount,
} from './SettingsService'

export const adminFormSettingsKeys = {
  base: [...adminFormKeys.base, 'settings'] as const,
  id: (id: string) => [...adminFormSettingsKeys.base, id] as const,
  status: (id: string) => [...adminFormSettingsKeys.id(id), 'status'] as const,
  payment_channel: (id: string) =>
    [...adminFormSettingsKeys.id(id), 'payment_channel'] as const,
  payment_field: (id: string) =>
    [...adminFormSettingsKeys.id(id), 'payment_field'] as const,
  whitelist: (id: string) =>
    [...adminFormSettingsKeys.id(id), 'whitelist'] as const,
  tables: (id: string) => [...adminFormSettingsKeys.id(id), 'tables'] as const,
  tablesPrefill: (id: string) =>
    [...adminFormSettingsKeys.id(id), 'tablesPrefill'] as const,
  tablesOptions: (id: string) =>
    [...adminFormSettingsKeys.id(id), 'tablesOptions'] as const,
}

/**
 * @precondition Must be wrapped in a Router as `useParam` is used.
 */
export const useAdminFormSettings = <T extends FormSettings>(
  explicitFormId?: string,
  enabled = true,
): UseQueryResult<T> => {
  const { formId: routeFormId } = useParams()
  const formId = explicitFormId ?? routeFormId
  if (!formId) throw new Error('No formId provided')

  return useQuery(
    adminFormSettingsKeys.id(formId),
    () => getFormSettings(formId),
    { staleTime: 0, enabled },
  )
}

/**
 * Read again whenever the page is shown, as the form can be connected or
 * disconnected in Tables meanwhile.
 */
export const useTablesConnection = () => {
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')

  return useQuery<TablesConnectionDto, ApiError>(
    adminFormSettingsKeys.tables(formId),
    () => getTablesConnection(formId),
    { staleTime: 0 },
  )
}

/** Read again whenever the page is shown, as the table can change meanwhile. */
export const useTablesPrefill = () => {
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')

  return useQuery<TablesPrefillDto, ApiError>(
    adminFormSettingsKeys.tablesPrefill(formId),
    () => getTablesPrefill(formId),
    { staleTime: 0 },
  )
}

export const useTablesTables = () => {
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')

  return useQuery<TablesTableDto[], ApiError>(
    adminFormSettingsKeys.tablesOptions(formId),
    () => getTablesTables(formId),
    { staleTime: 0 },
  )
}

/** The columns of a table, once one is chosen. */
export const useTablesColumns = (tableId?: string) => {
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')

  return useQuery<TablesColumnDto[], ApiError>(
    [...adminFormSettingsKeys.tablesOptions(formId), tableId],
    () => getTablesColumns(formId, tableId ?? ''),
    { staleTime: 0, enabled: !!tableId },
  )
}

export const fetchAdminFormEncryptedWhitelistedSubmitterIds = (
  formId: string,
  queryClient: QueryClient,
): Promise<{
  encryptedWhitelistedSubmitterIds: EncryptedStringsMessageContent | null
}> => {
  if (!formId) throw new Error('No formId provided')

  return queryClient.fetchQuery(
    adminFormSettingsKeys.whitelist(formId),
    () => getFormEncryptedWhitelistedSubmitterIds(formId),
    // Disable caching by setting stale time to 0.
    { staleTime: 0 },
  )
}

export const useAdminFormPayments = () => {
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')

  const [hasPaymentCapabilities, setHasPaymentCapabilities] = useState(false)

  const { data, ...rest } = useQuery(
    adminFormSettingsKeys.payment_channel(formId),
    () => validateStripeAccount(formId),
    {
      onSuccess: ({ account }) => {
        // TODO: Add validation for connected stripe account, depending on a variety of factors.
        // Factors can be whether the account is connected, whether the account is verified, whether the account is in test mode, etc.
        // Factors can be found here: https://stripe.com/docs/api/accounts/object#account_object-requirements
        setHasPaymentCapabilities(!!account && account.charges_enabled)
      },
      staleTime: 0,
    },
  )

  return {
    hasPaymentCapabilities,
    data,
    ...rest,
  }
}
