import { SgidPublicOfficerEmploymentList } from 'formsg-shared/types/auth'

import { IPopulatedUser } from 'src/types'

export type SessionUser = IPopulatedUser

/** The API key that a request was made with. */
export type ApiKey = {
  id: string
  /** The user that the key belongs to, not the one that it acts for. */
  userId: string
  isPlatform: boolean
  /** A key without a limit has full access. */
  limit?: string
}

export type SgidUser = {
  profiles: SgidPublicOfficerEmploymentList
  expiry: number
}
