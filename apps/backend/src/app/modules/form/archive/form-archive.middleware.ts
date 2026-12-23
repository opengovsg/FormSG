import { StatusCodes } from 'http-status-codes'
import mongoose from 'mongoose'

import { createLoggerWithLabel } from '../../../config/logger'
import getFormModel from '../../../models/form.server.model'
import { buildErrorDto } from '../../../utils/i18n'
import { ErrorPrefix, i18nKey } from '../../../utils/i18n/prefix'
import { createReqMeta } from '../../../utils/request'
import { ControllerHandler } from '../../core/core.types'

import {
  isFormArchivePending,
  isInactiveFormArchiveEnabledFor,
} from './form-archive.utils'

const logger = createLoggerWithLabel(module)
const FormModel = getFormModel(mongoose)

export const ARCHIVE_PENDING_MESSAGE =
  'This form has been archived because it was inactive for over a year'

export const ensureFormNotArchivePending =
  (
    prefix: ErrorPrefix.AdminForm | ErrorPrefix.PublicForm,
  ): ControllerHandler<{ formId: string }> =>
  async (req, res, next) => {
    const { formId } = req.params
    const logMeta = {
      action: 'ensureFormNotArchivePending',
      formId,
      ...createReqMeta(req),
    }

    let form: {
      archiveMetadata?: { status: string } | null
      admin?: { email?: string } | null
    } | null
    try {
      form = await FormModel.findById(formId)
        .select('archiveMetadata admin')
        .populate('admin', 'email')
        .lean<{
          archiveMetadata?: { status: string } | null
          admin?: { email?: string } | null
        }>()
        .exec()
    } catch (error) {
      logger.warn({
        message: 'Could not read archive state, letting request through',
        meta: logMeta,
        error,
      })
      return next()
    }

    if (!form || !isFormArchivePending(form)) return next()

    if (
      !isInactiveFormArchiveEnabledFor(req.growthbook, {
        adminEmail: form.admin?.email,
        formId,
      })
    ) {
      logger.info({
        message: 'Archive-pending form allowed through, flag off for owner',
        meta: {
          ...logMeta,
          hasGrowthbook: !!req.growthbook,
          hasOwnerEmail: !!form.admin?.email,
          featuresLoaded: req.growthbook
            ? Object.keys(req.growthbook.getFeatures()).length
            : 0,
        },
      })
      return next()
    }

    logger.info({
      message: 'Request blocked, form is pending archive',
      meta: logMeta,
    })
    return res.status(StatusCodes.LOCKED).json(
      buildErrorDto({
        errorMessage: ARCHIVE_PENDING_MESSAGE,
        errorMessageKey: i18nKey(prefix, 'archivePending'),
      }),
    )
  }
