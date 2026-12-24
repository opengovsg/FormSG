import { useEffect } from 'react'
import { useQueryClient } from 'react-query'
import { Navigate, NavigateProps, useLocation } from 'react-router'

import { useAuth } from '~contexts/AuthContext'
import { LOGIN_ROUTE } from '~constants/routes'

import { envKeys } from '~features/env/queries'

interface PrivateElementProps {
  /**
   * Route to redirect to when user is not authenticated. Defaults to
   * `LOGIN_ROUTE` if not provided.
   */
  redirectTo?: NavigateProps['to']
  element: React.ReactElement
}

export const PrivateElement = ({
  element,
  redirectTo = LOGIN_ROUTE,
}: PrivateElementProps): React.ReactElement => {
  const location = useLocation()

  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()

  // Ending a session does not reload the page, so the query cache survives it.
  // Clear it so the next admin in this tab does not see the previous admin's
  // data. The public env is kept because refetching it recreates the router.
  useEffect(() => {
    if (isAuthenticated) return
    queryClient.removeQueries({
      predicate: ({ queryKey }) => queryKey[0] !== envKeys.base[0],
    })
  }, [isAuthenticated, queryClient])

  return isAuthenticated ? (
    element
  ) : (
    <Navigate replace to={redirectTo} state={{ from: location }} />
  )
}
