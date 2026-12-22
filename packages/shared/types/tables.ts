import { DateString } from './generic'

/** What everyone who can edit a form may know of its connection to Tables. */
export type TablesConnectionDto = (
  | { status: 'none' }
  | {
      status: 'connected'
      connectionId: string
      databaseName: string
      connectedBy: string
      connectedAt: DateString
    }
  | {
      status: 'disconnected'
      databaseName: string
      disconnectedAt: DateString
      /** False while Tables may still show the form as connected. */
      isTablesTold: boolean
    }
) & {
  /** Responses of a form that takes payments are not sent to Tables. */
  takesPayments: boolean
  /** Where to connect the form. Missing if this user or form cannot. */
  connectUrl?: string
}
