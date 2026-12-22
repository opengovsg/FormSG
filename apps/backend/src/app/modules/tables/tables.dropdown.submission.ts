import { FormFieldDto } from 'formsg-shared/types'
import mongoose from 'mongoose'

import { IPopulatedForm } from '../../../types'
import { createLoggerWithLabel } from '../../config/logger'
import getTablesDropdownModel from '../../models/tables_dropdown.server.model'
import { ControllerHandler } from '../core/core.types'
import { StorageSubmissionMiddlewareHandlerRequest } from '../submission/encrypt-submission/encrypt-submission.types'
import { ProcessedMultirespondentSubmissionHandlerRequest } from '../submission/multirespondent-submission/multirespondent-submission.types'

import { describeError } from './tables.client'
import {
  isAccepted,
  isOrdinaryDropdown,
  toDropdownId,
} from './tables.dropdown.options'
import { showOptions } from './tables.dropdown.refresh'
import { toPlain } from './tables.utils'

const logger = createLoggerWithLabel(module)
const TablesDropdown = getTablesDropdownModel(mongoose)

/**
 * Adds an option to the form in memory if it was chosen in this submission and
 * was in the list until not long ago. What the form becomes in the submission,
 * its emails and Tables then has it like any other. Never rejects.
 *
 * @param answers the text of the answer to each question
 */
const acceptRemovedOptions = async (
  form: IPopulatedForm,
  answers: Map<string, string>,
): Promise<void> => {
  const unknown = toPlain<FormFieldDto[]>(form.form_fields).flatMap((field) => {
    const answer = answers.get(field._id)?.trim()
    return answer &&
      isOrdinaryDropdown(field) &&
      !field.fieldOptions.some((option) => option.trim() === answer)
      ? [{ field, answer }]
      : []
  })
  if (!unknown.length) return
  try {
    const now = new Date()
    const dropdowns = await TablesDropdown.find({
      _id: {
        $in: unknown.map(({ field }) => toDropdownId(form._id, field._id)),
      },
    }).lean()
    for (const { field, answer } of unknown) {
      const wasOption = dropdowns
        .find(({ fieldId }) => fieldId === field._id)
        ?.removed.some(
          (option) => option.value.trim() === answer && isAccepted(option, now),
        )
      if (wasOption) {
        showOptions(form, field._id, [...field.fieldOptions, answer])
      }
    }
  } catch (error) {
    // The answer is then refused, as it is without Tables.
    logger.error({
      message: 'Could not look up removed options',
      meta: {
        action: 'acceptRemovedOptions',
        formId: String(form._id),
        ...describeError(error),
      },
    })
  }
}

/** Accepts options that were removed while the respondent filled in the form. */
export const acceptRemovedStorageOptions = (async (
  req: StorageSubmissionMiddlewareHandlerRequest,
  _res: unknown,
  next: () => void,
) => {
  await acceptRemovedOptions(
    req.formsg.formDef,
    new Map(
      req.body.responses.flatMap((response) =>
        'answer' in response && typeof response.answer === 'string'
          ? [[response._id, response.answer] as const]
          : [],
      ),
    ),
  )
  return next()
}) as unknown as ControllerHandler

/**
 * The same for a new multi-respondent submission. Later steps use the form as it
 * was when the submission was made, so nothing has been removed from it.
 */
export const acceptRemovedMultirespondentOptions = (async (
  req: ProcessedMultirespondentSubmissionHandlerRequest,
  _res: unknown,
  next: () => void,
) => {
  await acceptRemovedOptions(
    req.formsg.formDef,
    new Map(
      Object.entries(req.body.responses).flatMap(([id, { answer }]) => {
        const { value } = (answer ?? {}) as { value?: unknown }
        return typeof value === 'string' ? [[id, value] as const] : []
      }),
    ),
  )
  return next()
}) as unknown as ControllerHandler
