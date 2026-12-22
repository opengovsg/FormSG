import mongoose from 'mongoose'

import {
  ITablesConnection,
  ITablesDisconnection,
  TablesDeliveryOutcome,
  TablesDeliveryType,
} from '../../../types'
import { tablesConfig } from '../../config/features/tables.config'
import { createLoggerWithLabel } from '../../config/logger'
import getTablesDeliveryModel from '../../models/tables_delivery.server.model'

import {
  describeError,
  ignoreBody,
  postToTables,
  TablesForm,
} from './tables.client'
import {
  TABLES_DELIVERY_TIMEOUT_MS,
  TABLES_NOTICE_TIMEOUT_MS,
} from './tables.constants'
import { markCleared } from './tables.questions'
import { disconnectForm, getConnectionState } from './tables.service'
import { TablesQuestion, TablesSubmission, TablesUpdate } from './tables.types'

const logger = createLoggerWithLabel(module)
const TablesDelivery = getTablesDeliveryModel(mongoose)

type Delivery = {
  type: TablesDeliveryType
  form: TablesForm
  submission: TablesSubmission
  getQuestions: () => TablesQuestion[]
  /** Never rejects. */
  getUpdate?: () => Promise<TablesUpdate | undefined>
}

const post = async (
  message: Parameters<typeof postToTables>[1] & { connectionId: string },
  timeoutMs: number,
) => {
  const response = await postToTables(
    tablesConfig.responsesUrl,
    message,
    timeoutMs,
  )
  return {
    status: response.status,
    isOk: response.ok,
    // Any other 404 can come from a proxy or a wrong address.
    isDisconnected:
      response.status === 404 &&
      response.headers.get('X-Tables-Connection') === 'none',
    readJson: (): Promise<unknown> => response.json(),
    ignoreBody: () => ignoreBody(response),
  }
}

/** Sends one delivery, once. Never rejects. */
const deliver = async (
  delivery: Delivery,
  { connectionId }: Pick<ITablesConnection, 'connectionId'>,
): Promise<void> => {
  const { type, form, submission, getQuestions, getUpdate } = delivery
  const meta = {
    action: 'deliverToTables',
    formId: String(form._id),
    submissionId: submission.id,
    connectionId,
    type,
  }
  // Recorded first, so that a delivery that never finished can be found.
  const recordId = await TablesDelivery.create({
    formId: form._id,
    submissionId: submission.id,
    connectionId,
    type,
    step: submission.step,
    submittedAt: submission.submittedAt,
    outcome: TablesDeliveryOutcome.Sending,
  }).then(
    ({ _id }) => _id,
    (error) => {
      logger.error({
        message: 'Could not record a delivery to Tables',
        meta: { ...meta, ...describeError(error) },
      })
    },
  )

  let status: number | undefined
  let isSent = false
  let isDisconnected = false
  try {
    const update = await getUpdate?.()
    const response = await post(
      {
        type,
        connectionId,
        form,
        submission,
        ...(update && {
          update: { prefillId: update.prefillId, nric: update.nric },
        }),
        questions: markCleared(
          getQuestions(),
          update?.filledInIds ?? new Set(),
        ),
      },
      TABLES_DELIVERY_TIMEOUT_MS,
    )
    status = response.status
    isSent = response.isOk
    isDisconnected = response.isDisconnected
    await response.ignoreBody()
  } catch (error) {
    logger.warn({
      message: 'Tables did not answer a delivery',
      meta: { ...meta, ...describeError(error) },
    })
  }

  try {
    if (recordId) {
      await TablesDelivery.updateOne(
        { _id: recordId },
        {
          outcome: isSent
            ? TablesDeliveryOutcome.Sent
            : TablesDeliveryOutcome.NotSent,
          status,
        },
      )
    }
  } catch (error) {
    logger.error({
      message: 'Could not save the outcome of a delivery to Tables',
      meta: { ...meta, status, ...describeError(error) },
    })
  }
  if (isDisconnected) await disconnectForm(String(form._id), connectionId)
  logger.info({
    message: 'Finished a delivery to Tables',
    meta: { ...meta, status, isSent, isDisconnected },
  })
}

/**
 * Tells Tables that someone ended a connection in FormSG. Never rejects. If
 * Tables does not answer, it stays to be told again.
 */
export const tellTablesDisconnected = async (
  form: TablesForm,
  { connectionId, disconnectedBy }: ITablesDisconnection,
): Promise<void> => {
  const formId = String(form._id)
  const meta = { action: 'tellTablesDisconnected', formId, connectionId }
  try {
    const response = await post(
      { type: 'disconnect', connectionId, form, by: disconnectedBy },
      TABLES_NOTICE_TIMEOUT_MS,
    )
    await response.ignoreBody()
    logger.info({
      message: 'Told Tables that a form was disconnected',
      meta: { ...meta, status: response.status, isTold: response.isOk },
    })
    if (response.isOk || response.isDisconnected) {
      await disconnectForm(formId, connectionId)
    }
  } catch (error) {
    logger.warn({
      message: 'Tables did not answer that a form was disconnected',
      meta: { ...meta, ...describeError(error) },
    })
  }
}

/**
 * Asks Tables whether a connection still exists, and what its database is
 * called now. Never rejects.
 *
 * @returns undefined if Tables does not say
 */
export const checkConnection = async (
  form: TablesForm,
  { connectionId }: Pick<ITablesConnection, 'connectionId'>,
): Promise<{ databaseName: string } | 'disconnected' | undefined> => {
  const meta = {
    action: 'checkConnection',
    formId: String(form._id),
    connectionId,
  }
  try {
    const response = await post(
      { type: 'check', connectionId, form },
      TABLES_NOTICE_TIMEOUT_MS,
    )
    if (response.status === 200) {
      const { database } = (await response.readJson()) as {
        database?: { name?: unknown }
      }
      if (typeof database?.name === 'string') {
        return { databaseName: database.name.slice(0, 1000) }
      }
    } else {
      await response.ignoreBody()
      if (response.isDisconnected) return 'disconnected'
    }
    logger.warn({
      message: 'Tables did not say whether a connection exists',
      meta: { ...meta, status: response.status },
    })
  } catch (error) {
    logger.warn({
      message: 'Tables did not answer whether a connection exists',
      meta: { ...meta, ...describeError(error) },
    })
  }
}

/**
 * Sends a saved response to the database that the form is connected to, if
 * any. Never rejects, so callers do not have to wait for it.
 */
export const sendResponseToTables = async (
  delivery: Omit<Delivery, 'type'>,
): Promise<void> => {
  const state = await getConnectionState(String(delivery.form._id))
  if (state.isErr()) return
  const { connection, disconnection } = state.value
  if (connection) {
    await deliver(
      { ...delivery, type: TablesDeliveryType.Response },
      connection,
    )
  } else if (disconnection && !disconnection.isTablesTold) {
    await tellTablesDisconnected(delivery.form, disconnection)
  }
}

/** Sends made-up answers. Creates no submission. Never rejects. */
export const sendTestToTables = (
  delivery: Omit<Delivery, 'type' | 'submission'>,
  connection: Pick<ITablesConnection, 'connectionId'>,
): Promise<void> =>
  deliver(
    {
      ...delivery,
      type: TablesDeliveryType.Test,
      submission: {
        id: new mongoose.Types.ObjectId().toHexString(),
        step: 0,
        submittedAt: new Date().toISOString(),
      },
    },
    connection,
  )
