import { useQuery, UseQueryResult } from 'react-query'

import { ClientEnvVars } from 'formsg-shared/types/core'

import { getClientEnvVars } from './EnvService'

export const envKeys = {
  base: ['env'],
}

export const useEnv = (
  enabled = true,
): UseQueryResult<ClientEnvVars, unknown> => {
  return useQuery<ClientEnvVars>(envKeys.base, () => getClientEnvVars(), {
    enabled,
  })
}
