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
} from '../../../types'
import { createLoggerWithLabel } from '../../config/logger'
import getFormModel from '../../models/form.server.model'
import getTablesConnectionModel from '../../models/tables_connection.server.model'
import { transformMongoError } from '../../utils/handle-mongo-error'
import { getFormAfterPermissionChecks } from '../auth/auth.service'
import { PossibleDatabaseError } from '../core/core.errors'
import { PermissionLevel } from '../form/admin-form/admin-form.types'
import {
  ForbiddenFormError,
  FormDeletedError,
  FormNotFoundError,
} from '../form/form.errors'

import { isTablesOn } from './tables.flag'

const logger = createLoggerWithLabel(module)
const FormModel = getFormModel(mongoose)
const TablesConnection = getTablesConnectionModel(mongoose)

const fromDatabase = <T>(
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
 * Email mode forms save no responses. A form that takes payments has a
 * response only once the payment is confirmed, when its answers are encrypted.
 */
const canConnect = (
  form: Pick<IPopulatedForm, '_id' | 'admin' | 'responseMode'> &
    Partial<Pick<IEncryptedForm, 'payments_field' | 'payments_channel'>>,
  growthbook?: GrowthBook,
) =>
  [FormResponseMode.Encrypt, FormResponseMode.Multirespondent].includes(
    form.responseMode,
  ) &&
  !(
    form.payments_field?.enabled &&
    form.payments_channel?.channel === PaymentChannel.Stripe
  ) &&
  isTablesOn(growthbook, form.admin, String(form._id))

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

export const disconnectForm = (
  formId: string,
  connectionId: string,
): ResultAsync<unknown, PossibleDatabaseError> =>
  fromDatabase(
    TablesConnection.deleteOne({ _id: formId, connectionId }).exec(),
    'disconnectForm',
  )

export const findConnection = (
  formId: string,
  connectionId: string,
): ResultAsync<ITablesConnection | null, PossibleDatabaseError> =>
  fromDatabase(
    TablesConnection.findOne({ _id: formId, connectionId }).lean().exec(),
    'findConnection',
  )
