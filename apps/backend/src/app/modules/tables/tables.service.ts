import { GrowthBook } from '@growthbook/growthbook'
import {
  FormResponseMode,
  FormStatus,
  PaymentChannel,
} from 'formsg-shared/types'
import mongoose from 'mongoose'
import { errAsync, okAsync, ResultAsync } from 'neverthrow'

import {
  IEncryptedForm,
  IPopulatedForm,
  IPopulatedUser,
  ITablesConnection,
  ITablesDisconnection,
  TablesDeliveryOutcome,
  TablesDeliveryType,
} from '../../../types'
import { createLoggerWithLabel } from '../../config/logger'
import getFormModel from '../../models/form.server.model'
import getTablesConnectionModel from '../../models/tables_connection.server.model'
import getTablesDeliveryModel from '../../models/tables_delivery.server.model'
import getTablesDisconnectionModel from '../../models/tables_disconnection.server.model'
import { transformMongoError } from '../../utils/handle-mongo-error'
import { getFormAfterPermissionChecks } from '../auth/auth.service'
import { PossibleDatabaseError } from '../core/core.errors'
import { PermissionLevel } from '../form/admin-form/admin-form.types'
import {
  ForbiddenFormError,
  FormDeletedError,
  FormNotFoundError,
} from '../form/form.errors'

import { TABLES_STUCK_AFTER_MS } from './tables.constants'
import { isTablesOn } from './tables.flag'

const logger = createLoggerWithLabel(module)
const FormModel = getFormModel(mongoose)
const TablesConnection = getTablesConnectionModel(mongoose)
const TablesDisconnection = getTablesDisconnectionModel(mongoose)
const TablesDelivery = getTablesDeliveryModel(mongoose)

export const fromDatabase = <T>(
  promise: Promise<T>,
  action: string,
): ResultAsync<T, PossibleDatabaseError> =>
  ResultAsync.fromPromise(promise, (error) => {
    logger.error({
      message: 'Database error in the Tables integration',
      meta: { action },
      error,
    })
    return transformMongoError(error)
  })

/**
 * A form that takes payments has a response only once the payment is
 * confirmed, when its answers are encrypted.
 */
export const takesPayments = (
  form: Pick<IPopulatedForm, '_id'> &
    Partial<Pick<IEncryptedForm, 'payments_field' | 'payments_channel'>>,
): boolean =>
  !!form.payments_field?.enabled &&
  form.payments_channel?.channel === PaymentChannel.Stripe

/** Whether Tables exists for this form. Email mode forms save no responses. */
export const isTablesOnForForm = (
  form: Pick<IPopulatedForm, '_id' | 'admin' | 'responseMode'>,
  growthbook?: GrowthBook,
): boolean =>
  [FormResponseMode.Encrypt, FormResponseMode.Multirespondent].includes(
    form.responseMode,
  ) && isTablesOn(growthbook, form.admin, String(form._id))

const canConnect = (
  form: Parameters<typeof isTablesOnForForm>[0] &
    Parameters<typeof takesPayments>[0],
  growthbook?: GrowthBook,
) => !takesPayments(form) && isTablesOnForForm(form, growthbook)

/** The forms that the user can edit and connect, last edited first. */
export const listForms = (
  user: IPopulatedUser,
  growthbook?: GrowthBook,
): ResultAsync<
  { id: string; title: string; lastModified?: Date }[],
  PossibleDatabaseError
> =>
  fromDatabase(
    FormModel.find({
      status: { $ne: FormStatus.Archived },
      $or: [
        { admin: user._id },
        {
          permissionList: {
            $elemMatch: { email: user.email.toLowerCase(), write: true },
          },
        },
      ],
    })
      .sort('-lastModified')
      .select(
        'title lastModified admin responseMode payments_field.enabled payments_channel.channel',
      )
      .populate({
        path: 'admin',
        select: 'email agency',
        populate: { path: 'agency', select: 'shortName' },
      })
      .lean<IPopulatedForm[]>()
      .exec(),
    'listForms',
  ).map((forms) =>
    forms
      .filter((form) => form.admin && canConnect(form, growthbook))
      .map(({ _id, title, lastModified }) => ({
        id: String(_id),
        title,
        lastModified,
      })),
  )

export const getEditableForm = (user: IPopulatedUser, formId: string) =>
  getFormAfterPermissionChecks({ user, formId, level: PermissionLevel.Write })

export const getConnectableForm = (
  user: IPopulatedUser,
  formId: string,
  growthbook?: GrowthBook,
): ResultAsync<
  IPopulatedForm,
  | FormNotFoundError
  | FormDeletedError
  | ForbiddenFormError
  | PossibleDatabaseError
> =>
  getEditableForm(user, formId).andThen((form) =>
    canConnect(form, growthbook)
      ? okAsync(form)
      : errAsync(new FormNotFoundError()),
  )

/** The last request wins. Sending one again changes only the name. */
export const connectForm = (
  formId: string,
  {
    connectionId,
    database,
    connectedBy,
  }: Pick<ITablesConnection, 'connectionId' | 'database' | 'connectedBy'>,
): ResultAsync<void, PossibleDatabaseError> =>
  fromDatabase(
    TablesConnection.updateOne(
      { _id: formId, connectionId },
      { 'database.name': database.name },
    ).then(async ({ matchedCount }) => {
      if (matchedCount) return
      await TablesConnection.updateOne(
        { _id: formId },
        { connectionId, database, connectedBy, connectedAt: new Date() },
        { upsert: true },
      )
    }),
    'connectForm',
  )

const isDuplicateKeyError = (error: unknown) =>
  (error as { code?: unknown } | undefined)?.code === 11000

/**
 * Ends this connection of the form and no other. Naming it keeps a late request
 * from ending a newer one.
 *
 * @param disconnectedBy who did it in FormSG. Left out when Tables did, which
 * then does not have to be told.
 */
export const disconnectForm = (
  formId: string,
  connectionId: string,
  disconnectedBy?: string,
): ResultAsync<void, PossibleDatabaseError> => {
  const end = async () => {
    const connection = await TablesConnection.findOne({
      _id: formId,
      connectionId,
    }).lean()
    if (connection) {
      // First, so that it cannot be lost. Whoever is first is remembered.
      await TablesDisconnection.updateOne(
        { _id: formId, connectionId: { $ne: connectionId } },
        {
          connectionId,
          databaseName: connection.database.name,
          disconnectedAt: new Date(),
          disconnectedBy: disconnectedBy ?? null,
          isTablesTold: !disconnectedBy,
        },
        { upsert: true },
      ).catch((error) => {
        if (!isDuplicateKeyError(error)) return Promise.reject(error)
      })
      await TablesConnection.deleteOne({ _id: formId, connectionId })
    }
    if (!disconnectedBy) {
      await TablesDisconnection.updateOne(
        { _id: formId, connectionId },
        { isTablesTold: true },
      )
    }
  }
  return fromDatabase(end(), 'disconnectForm')
}

export type ConnectionState = {
  connection?: ITablesConnection
  /** The last one that ended. Only without a connection. */
  disconnection?: ITablesDisconnection
}

export const getConnectionState = (
  formId: string,
): ResultAsync<ConnectionState, PossibleDatabaseError> => {
  const read = async (): Promise<ConnectionState> => {
    const connection = await TablesConnection.findById(formId).lean()
    if (connection) return { connection }
    const disconnection = await TablesDisconnection.findById(formId).lean()
    return disconnection ? { disconnection } : {}
  }
  return fromDatabase(read(), 'getConnectionState')
}

export const renameDatabase = (
  formId: string,
  connectionId: string,
  name: string,
): ResultAsync<unknown, PossibleDatabaseError> =>
  fromDatabase(
    TablesConnection.updateOne(
      { _id: formId, connectionId },
      { 'database.name': name },
    ).exec(),
    'renameDatabase',
  )

/**
 * Marks the submissions that Tables did not confirm. Only the last delivery of
 * each counts, because a later step carries the answers of all steps so far.
 * Marks nothing if that cannot be found out.
 *
 * @param getId returns the ID of the submission that an item is about. The
 * metadata of a list holds ObjectIds, whatever their type says.
 */
export const markNotSent = <T extends { isNotSentToTables?: true }>(
  form: Pick<IPopulatedForm, '_id' | 'admin' | 'responseMode'>,
  items: T[],
  getId: (item: T) => string,
  growthbook?: GrowthBook,
): ResultAsync<T[], never> => {
  if (!items.length || !isTablesOnForForm(form, growthbook)) {
    return okAsync(items)
  }
  const { ObjectId } = mongoose.Types
  return fromDatabase(
    TablesDelivery.aggregate<{
      _id: mongoose.Types.ObjectId
      outcome: TablesDeliveryOutcome
      recordId: mongoose.Types.ObjectId
    }>([
      {
        $match: {
          formId: new ObjectId(String(form._id)),
          submissionId: {
            $in: items.map((item) => new ObjectId(String(getId(item)))),
          },
          type: TablesDeliveryType.Response,
        },
      },
      { $sort: { formId: 1, submissionId: 1, submittedAt: -1 } },
      {
        $group: {
          _id: '$submissionId',
          outcome: { $first: '$outcome' },
          recordId: { $first: '$_id' },
        },
      },
    ]).exec(),
    'markNotSent',
  )
    .map((deliveries) => {
      const stuckBefore = Date.now() - TABLES_STUCK_AFTER_MS
      const notSent = new Set(
        deliveries
          .filter(
            ({ outcome, recordId }) =>
              outcome === TablesDeliveryOutcome.NotSent ||
              (outcome === TablesDeliveryOutcome.Sending &&
                recordId.getTimestamp().getTime() < stuckBefore),
          )
          .map(({ _id }) => String(_id)),
      )
      return items.map((item) =>
        notSent.has(String(getId(item)))
          ? { ...item, isNotSentToTables: true as const }
          : item,
      )
    })
    .orElse(() => okAsync(items))
}

export const findConnection = (
  formId: string,
  connectionId: string,
): ResultAsync<ITablesConnection | null, PossibleDatabaseError> =>
  fromDatabase(
    TablesConnection.findOne({ _id: formId, connectionId }).lean().exec(),
    'findConnection',
  )
