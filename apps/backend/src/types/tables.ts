import { TablesDropdownProblem } from 'formsg-shared/types'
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

/**
 * That a form is filled in from Tables. What it may show, and from which table,
 * is known only to Tables.
 */
export interface ITablesPrefill {
  /** The form's ID, so that a form has at most one. */
  _id: IFormSchema['_id']
  prefillId: string
  /** Email. It works only while this person can edit the form. */
  setUpBy: string
  setUpAt: Date
  /** Tables confirmed that a response updates the row of who submitted it. */
  isUpdating?: boolean
  /** Email of the person who removed it. Kept until Tables is told. */
  removedBy?: string
}

export type ITablesPrefillModel = Model<ITablesPrefill>

/** An option that a dropdown had until then. */
export interface ITablesRemovedOption {
  value: string
  removedAt: Date
}

/**
 * That the options of a dropdown come from Tables. The list itself is the
 * field's own `fieldOptions`, so that everything that reads those needs to know
 * nothing of this. Which column it is, is known only to Tables.
 */
export interface ITablesDropdown {
  /** The form and the field, as a copy of a form has the same field IDs. */
  _id: string
  fieldId: string
  sourceId: string
  /**
   * Email of the person who accepted that anyone who can open the form sees the
   * values. It works only while this person can edit the form.
   */
  setUpBy: string
  setUpAt: Date
  /** What Tables calls the last list that it sent, and a digest of that list. */
  version: string
  listDigest: string
  /** Tables is not asked again before then, also when it did not answer. */
  checkAfter: Date
  /** When Tables last said that the list is right. */
  refreshedAt: Date
  /** Why the last list is kept. */
  problem?: TablesDropdownProblem
  /** Accepted for a while, as someone can have the form open. */
  removed: ITablesRemovedOption[]
  /** Email of the person who ended it. The list is then an ordinary one. */
  endedBy?: string
  isTablesTold?: boolean
}

export type ITablesDropdownModel = Model<ITablesDropdown>

/** The last connection that a form had, kept to show that it has ended. */
export interface ITablesDisconnection {
  _id: IFormSchema['_id']
  connectionId: string
  databaseName: string
  disconnectedAt: Date
  /** Email of the person who ended it in FormSG. None if Tables did. */
  disconnectedBy: string | null
  isTablesTold: boolean
}

export type ITablesDisconnectionModel = Model<ITablesDisconnection>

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
