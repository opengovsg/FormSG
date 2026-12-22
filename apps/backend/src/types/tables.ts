import { Model } from 'mongoose'

import { IFormSchema } from './form'

/** The one Tables database that a form sends its responses to. */
export interface ITablesConnection {
  /** The form's ID, so that a form has at most one connection. */
  _id: IFormSchema['_id']
  connectionId: string
  database: { id: string; name: string }
  connectedBy: string
  connectedAt: Date
}

export type ITablesConnectionModel = Model<ITablesConnection>

export enum TablesDeliveryType {
  Response = 'response',
  Test = 'test',
}

export enum TablesDeliveryOutcome {
  /** Stays like this if the server stops before Tables answers. */
  Sending = 'sending',
  Sent = 'sent',
  NotSent = 'not_sent',
}

/** What became of one delivery. Never holds an answer. */
export interface ITablesDelivery {
  formId: IFormSchema['_id']
  submissionId: string
  connectionId: string
  type: TablesDeliveryType
  step: number
  submittedAt: Date
  outcome: TablesDeliveryOutcome
  /** The HTTP status that Tables answered with, if it answered. */
  status?: number
}

export type ITablesDeliveryModel = Model<ITablesDelivery>
