import { useAdminForm } from '~features/admin-form/common/queries'

/**
 * Whether this form can use Tables. Only looks at the form that the page has
 * already loaded, so it makes no request of its own.
 */
export const useIsTablesOn = (): boolean => {
  const { data: form } = useAdminForm({ enabled: false })
  return !!form?.isTablesOn
}
