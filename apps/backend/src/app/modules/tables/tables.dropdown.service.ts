import { GrowthBook } from '@growthbook/growthbook'
import { Joi } from 'celebrate'
import {
  FieldUpdateDto,
  FormWorkflowStepDto,
  TablesDropdownChoice,
  WorkflowType,
} from 'formsg-shared/types'
import mongoose from 'mongoose'
import { errAsync, okAsync, ResultAsync } from 'neverthrow'

import { IPopulatedForm, ITablesDropdown } from '../../../types'
import { tablesConfig } from '../../config/features/tables.config'
import { createLoggerWithLabel } from '../../config/logger'
import getTablesDropdownModel from '../../models/tables_dropdown.server.model'
import {
  MalformedParametersError,
  PossibleDatabaseError,
} from '../core/core.errors'

import { askTables, describeError, TablesForm } from './tables.client'
import {
  TABLES_LIST_TIMEOUT_MS,
  TABLES_NOTICE_TIMEOUT_MS,
  TABLES_REFRESH_INTERVAL_MS,
} from './tables.constants'
import {
  addRemoved,
  digestOptions,
  isOrdinaryDropdown,
  toDropdownId,
  withOptions,
} from './tables.dropdown.options'
import {
  findDropdown,
  optionsSchema,
  problemSchema,
  saveOptions,
  showOptions,
  TablesList,
} from './tables.dropdown.refresh'
import { namedSchema, Table, tableSchema } from './tables.prefill.service'
import { fromDatabase, isTablesOnForForm } from './tables.service'
import { toPlain } from './tables.utils'

const logger = createLoggerWithLabel(module)
const TablesDropdown = getTablesDropdownModel(mongoose)

const isActive = { endedBy: { $exists: false } }

/** Whether the options of this field decide who gets a step of the form. */
export const isUsedForRouting = (
  form: IPopulatedForm,
  fieldId: string,
): boolean => {
  const { workflow } = form as { workflow?: unknown }
  return (
    Object.keys(findDropdown(form, fieldId)?.optionsToRecipientsMap ?? {})
      .length > 0 ||
    toPlain<FormWorkflowStepDto[]>(workflow).some(
      (step) =>
        (step.workflow_type === WorkflowType.Conditional &&
          step.conditional_field === fieldId) ||
        (step.workflow_type === WorkflowType.Hybrid &&
          step.dropdown_fields.includes(fieldId)),
    )
  )
}

/** Asks Tables to save a choice of column, and for its first list. */
export const askToSave = (
  form: TablesForm,
  by: string,
  questionId: string,
  choice: TablesDropdownChoice,
) =>
  askTables<
    | Extract<TablesList, { problem: unknown }>
    | { sourceId: string; options: string[]; version: string }
  >(
    'options',
    form,
    { type: 'save', by, questionId, ...choice },
    Joi.alternatives(
      Joi.object({ problem: problemSchema.required() }),
      Joi.object({
        sourceId: Joi.string().required(),
        options: optionsSchema.required(),
        version: Joi.string().required(),
      }),
    ),
    TABLES_LIST_TIMEOUT_MS,
  )

/** The names of the table and column, if this person can edit them. */
export const readSource = (
  form: TablesForm,
  by: string,
  { fieldId, sourceId }: Pick<ITablesDropdown, 'fieldId' | 'sourceId'>,
) =>
  askTables<{ table?: Table; column?: { id: string; name: string } }>(
    'options',
    form,
    { type: 'read', by, questionId: fieldId, sourceId },
    Joi.object({ table: tableSchema, column: Joi.object(namedSchema) }),
    TABLES_NOTICE_TIMEOUT_MS,
  )

/** Replaces the options of a dropdown by a list that Tables just sent. */
export const saveDropdown = (
  form: IPopulatedForm,
  fieldId: string,
  setUpBy: string,
  saved: { sourceId: string; options: string[]; version: string },
): ResultAsync<unknown, PossibleDatabaseError> => {
  const { sourceId, options, version } = saved
  const save = async () => {
    const field = findDropdown(form, fieldId)
    if (!field) return
    const _id = toDropdownId(form._id, fieldId)
    const now = new Date()
    const before = await TablesDropdown.findById(_id).lean()
    await TablesDropdown.replaceOne(
      { _id },
      {
        _id,
        fieldId,
        sourceId,
        setUpBy,
        setUpAt: now,
        version,
        listDigest: digestOptions(options),
        checkAfter: new Date(now.getTime() + TABLES_REFRESH_INTERVAL_MS),
        refreshedAt: now,
        removed: addRemoved(
          before?.removed ?? [],
          field.fieldOptions,
          options,
          now,
        ),
      },
      { upsert: true },
    )
    await saveOptions(
      String(form._id),
      fieldId,
      withOptions(field, options),
      true,
    )
    showOptions(form, fieldId, options)
  }
  return fromDatabase(save(), 'saveDropdown')
}

/** Whether Tables now knows that this source has ended. Never rejects. */
const tellEnded = async (
  form: TablesForm,
  { _id, fieldId, sourceId, endedBy }: ITablesDropdown,
) => {
  const { status } = await askTables(
    'options',
    form,
    { type: 'remove', by: endedBy, questionId: fieldId, sourceId },
    Joi.any(),
    TABLES_NOTICE_TIMEOUT_MS,
  )
  if (status !== 204) return
  await TablesDropdown.updateOne({ _id, sourceId }, { isTablesTold: true })
}

/**
 * Where the options of this dropdown come from. One that has ended is told to
 * Tables again if Tables did not answer before.
 */
export const getDropdown = (
  form: TablesForm,
  fieldId: string,
): ResultAsync<ITablesDropdown | null, PossibleDatabaseError> => {
  const read = async () => {
    const dropdown = await TablesDropdown.findById(
      toDropdownId(form._id, fieldId),
    ).lean()
    if (!dropdown?.endedBy) return dropdown
    if (!dropdown.isTablesTold) await tellEnded(form, dropdown)
    return null
  }
  return fromDatabase(read(), 'getDropdown')
}

/**
 * Stops the refreshes of these dropdowns, which keep their lists. What was
 * removed from the lists before stays accepted for a while.
 *
 * @param sourceId keeps a late request from ending a newer source
 */
export const endDropdowns = (
  formId: string,
  fieldIds: string[],
  endedBy: string,
  sourceId?: string,
): ResultAsync<unknown, PossibleDatabaseError> =>
  fromDatabase(
    TablesDropdown.updateMany(
      {
        _id: { $in: fieldIds.map((id) => toDropdownId(formId, id)) },
        ...isActive,
        ...(sourceId && { sourceId }),
      },
      { endedBy, $unset: { problem: 1 } },
    ).exec(),
    'endDropdowns',
  )

/** Ends the sources of questions that were deleted. Never rejects. */
export const endDeletedDropdowns = async (
  form: TablesForm,
  fieldIds: string[],
  deletedBy: string,
): Promise<void> => {
  if (!tablesConfig.responsesUrl) return
  try {
    const formId = String(form._id)
    const ended = await endDropdowns(formId, fieldIds, deletedBy.toLowerCase())
    if (ended.isErr()) return
    const untold = await TablesDropdown.find({
      _id: { $in: fieldIds.map((id) => toDropdownId(formId, id)) },
      endedBy: { $exists: true },
      isTablesTold: { $ne: true },
    }).lean()
    await Promise.all(untold.map((dropdown) => tellEnded(form, dropdown)))
  } catch (error) {
    logger.error({
      message: 'Could not end the source of a deleted dropdown',
      meta: {
        action: 'endDeletedDropdowns',
        formId: String(form._id),
        ...describeError(error),
      },
    })
  }
}

/** The saved list of a dropdown, if it comes from Tables. */
const findListFromTables = (
  form: IPopulatedForm,
  fieldId: string,
  growthbook?: GrowthBook,
): ResultAsync<string[] | undefined, PossibleDatabaseError> => {
  const field = findDropdown(form, fieldId)
  return field && isTablesOnForForm(form, growthbook)
    ? fromDatabase(
        TablesDropdown.exists({
          _id: toDropdownId(form._id, fieldId),
          ...isActive,
        }).exec(),
        'findListFromTables',
      ).map((exists) => (exists ? field.fieldOptions : undefined))
    : okAsync(undefined)
}

/**
 * An editor can have opened the form before the last refresh, so an edited
 * dropdown keeps the list that is saved if that comes from Tables.
 */
export const keepListFromTables = (
  form: IPopulatedForm,
  fieldId: string,
  edited: FieldUpdateDto,
  growthbook?: GrowthBook,
): ResultAsync<FieldUpdateDto, PossibleDatabaseError> => {
  if (!isOrdinaryDropdown(edited)) return okAsync(edited)
  return findListFromTables(form, fieldId, growthbook).map((list) =>
    list
      ? ({ ...edited, ...withOptions(edited, list) } as FieldUpdateDto)
      : edited,
  )
}

/** Refuses a dropdown whose options can change without anyone's doing. */
export const ensureListIsOwn = (
  form: IPopulatedForm,
  fieldId: string,
  growthbook?: GrowthBook,
): ResultAsync<
  IPopulatedForm,
  PossibleDatabaseError | MalformedParametersError
> =>
  findListFromTables(form, fieldId, growthbook).andThen((list) =>
    list
      ? errAsync(
          new MalformedParametersError(
            'The options of this field come from Tables, so they cannot decide who receives a step. Stop using Tables for this field first.',
          ),
        )
      : okAsync(form),
  )
