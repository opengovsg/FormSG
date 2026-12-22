import convict, { Schema } from 'convict'

import { isDevOrTest } from '../config'

export interface ITablesConfig {
  responsesUrl: string
}

/**
 * The address is part of what is signed, so it must be written the way that a
 * URL parser writes it.
 */
export const isResponsesUrl = (value: string, allowHttp: boolean): boolean => {
  const url = URL.parse(value)
  return (
    url?.href === value &&
    (url.protocol === 'https:' || (allowHttp && url.protocol === 'http:')) &&
    !url.username &&
    !url.password &&
    !url.search &&
    !url.hash
  )
}

const tablesSchema: Schema<ITablesConfig> = {
  responsesUrl: {
    doc: 'Address that responses of forms connected to Tables are sent to. Forms cannot be connected when empty.',
    format(value: string) {
      if (value && !isResponsesUrl(value, isDevOrTest)) {
        // eslint-disable-next-line typesafe/no-throw-sync-func
        throw new Error('must be a full HTTPS address without a query or login')
      }
    },
    default: '',
    env: 'TABLES_RESPONSES_URL',
  },
}

export const tablesConfig = convict(tablesSchema)
  .validate({ allowed: 'strict' })
  .getProperties()
