import mongoose from 'mongoose'

import {
  IPopulatedForm,
  ITablesConnection,
  TablesDeliveryOutcome,
  TablesDeliveryType,
} from '../../../types'
import { tablesConfig } from '../../config/features/tables.config'
import { webhooksAndVerifiedContentConfig } from '../../config/features/webhook-verified-content.config'
import { createLoggerWithLabel } from '../../config/logger'
import getTablesConnectionModel from '../../models/tables_connection.server.model'
import getTablesDeliveryModel from '../../models/tables_delivery.server.model'

import {
  TABLES_DELIVERY_TIMEOUT_MS,
  TABLES_DELIVERY_VERSION,
} from './tables.constants'
import { createTablesSignatureHeader } from './tables.signature'
import { TablesQuestion, TablesSubmission } from './tables.types'

const logger = createLoggerWithLabel(module)
const TablesConnection = getTablesConnectionModel(mongoose)
const TablesDelivery = getTablesDeliveryModel(mongoose)

type Delivery = {
  type: TablesDeliveryType
  form: Pick<IPopulatedForm, '_id' | 'title'>
  submission: TablesSubmission
  getQuestions: () => TablesQuestion[]
}

/**
 * An error can quote the answers in its message, its cause or the request that
 * it carries, so only its name and code are logged.
 */
const describeError = (error: unknown) => {
  const { name, code, cause } = (error ?? {}) as {
    name?: string
    code?: unknown
    cause?: { code?: unknown }
  }
  return { errorName: name, errorCode: cause?.code ?? code }
}

const post = async (delivery: Delivery, connectionId: string) => {
  const { type, form, submission, getQuestions } = delivery
  const formId = String(form._id)
  const body = Buffer.from(
    JSON.stringify({
      version: TABLES_DELIVERY_VERSION,
      type,
      connectionId,
      form: { id: formId, title: form.title },
      submission,
      questions: getQuestions(),
    }),
  )
  const url = tablesConfig.responsesUrl
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-FormSG-Signature': createTablesSignatureHeader({
        url,
        submissionId: submission.id,
        formId,
        time: Date.now(),
        body,
        secretKey: webhooksAndVerifiedContentConfig.signingSecretKey,
      }),
    },
    body,
    redirect: 'manual',
    signal: AbortSignal.timeout(TABLES_DELIVERY_TIMEOUT_MS),
  })
  await response.body?.cancel().catch(() => undefined)
  return response
}

/** Sends one delivery, once. Never rejects. */
const deliver = async (
  delivery: Delivery,
  { connectionId }: Pick<ITablesConnection, 'connectionId'>,
): Promise<void> => {
  const { type, form, submission } = delivery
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
  try {
    const response = await post(delivery, connectionId)
    status = response.status
    isSent = response.ok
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
    if (status === 404) {
      // Naming the connection keeps a late answer from ending a newer one.
      await TablesConnection.deleteOne({ _id: form._id, connectionId })
    }
  } catch (error) {
    logger.error({
      message: 'Could not save the outcome of a delivery to Tables',
      meta: { ...meta, status, ...describeError(error) },
    })
  }
  logger.info({
    message: 'Finished a delivery to Tables',
    meta: { ...meta, status, isSent, isDisconnected: status === 404 },
  })
}

/**
 * Sends a saved response to the database that the form is connected to, if
 * any. Never rejects, so callers do not have to wait for it.
 */
export const sendResponseToTables = async (
  delivery: Omit<Delivery, 'type'>,
): Promise<void> => {
  let connection
  try {
    connection = await TablesConnection.findById(delivery.form._id).lean()
  } catch (error) {
    logger.error({
      message: 'Could not find out whether a form is connected to Tables',
      meta: {
        action: 'sendResponseToTables',
        formId: String(delivery.form._id),
        submissionId: delivery.submission.id,
        ...describeError(error),
      },
    })
  }
  if (!connection) return
  await deliver({ ...delivery, type: TablesDeliveryType.Response }, connection)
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
