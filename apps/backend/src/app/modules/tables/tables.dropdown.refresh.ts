import { GrowthBook } from '@growthbook/growthbook'
import { Joi } from 'celebrate'
import {
  BasicField,
  DropdownFieldBase,
  TablesDropdownProblem,
} from 'formsg-shared/types'
import mongoose from 'mongoose'

import { IPopulatedForm, ITablesDropdown } from '../../../types'
import { createLoggerWithLabel } from '../../config/logger'
import getFormModel from '../../models/form.server.model'
import getTablesDropdownModel from '../../models/tables_dropdown.server.model'

import { askTables, describeError } from './tables.client'
import {
  TABLES_LIST_TIMEOUT_MS,
  TABLES_MAX_OPTION_LENGTH,
  TABLES_MAX_OPTIONS,
  TABLES_REFRESH_INTERVAL_MS,
} from './tables.constants'
import {
  addRemoved,
  digestOptions,
  isOrdinaryDropdown,
  toDropdownId,
  withOptions,
} from './tables.dropdown.options'
import { canEdit } from './tables.prefill.service'
import { isTablesOnForForm } from './tables.service'
import { toPlain } from './tables.utils'

const logger = createLoggerWithLabel(module)
const FormModel = getFormModel(mongoose)
const TablesDropdown = getTablesDropdownModel(mongoose)

/** What Tables says of a list. Without options, the last one is right. */
export type TablesList =
  | { options?: string[]; version: string }
  | { problem: TablesDropdownProblem }

export const optionsSchema = Joi.array()
  .items(Joi.string().trim(true).max(TABLES_MAX_OPTION_LENGTH).pattern(/^.+$/))
  .min(1)
  .max(TABLES_MAX_OPTIONS)
  .unique()

export const problemSchema = Joi.string().valid(
  'empty',
  'tooMany',
  'tooLong',
  'personal',
  'access',
  'column',
)

const listSchema = Joi.alternatives(
  Joi.object({ problem: problemSchema.required() }),
  Joi.object({ options: optionsSchema, version: Joi.string().required() }),
)

/** The ordinary dropdown with this ID, as a plain object. */
export const findDropdown = (
  form: Pick<IPopulatedForm, 'form_fields'>,
  fieldId: unknown,
): DropdownFieldBase | undefined => {
  const field = form.form_fields?.find(
    ({ _id }) => String(_id) === String(fieldId),
  )
  return field && isOrdinaryDropdown(field)
    ? toPlain<DropdownFieldBase>(field)
    : undefined
}

/** Gives the form in memory another list, and saves nothing. */
export const showOptions = (
  form: Pick<IPopulatedForm, 'form_fields'>,
  fieldId: unknown,
  options: string[],
): void => {
  const field = form.form_fields?.find(
    ({ _id }) => String(_id) === String(fieldId),
  )
  if (!field || !isOrdinaryDropdown(field)) return
  Object.assign(field, withOptions(toPlain<DropdownFieldBase>(field), options))
}

/**
 * Saves a list as the field's own options.
 *
 * @param isEdit false for a refresh, which leaves the time that a person last
 * edited the form as it is
 */
export const saveOptions = (
  formId: string,
  fieldId: string,
  changed: Pick<DropdownFieldBase, 'fieldOptions'>,
  isEdit: boolean,
) =>
  FormModel.updateOne(
    {
      _id: formId,
      form_fields: {
        $elemMatch: { _id: fieldId, fieldType: BasicField.Dropdown },
      },
    },
    {
      $set: Object.fromEntries(
        Object.entries(changed).map(([key, value]) => [
          `form_fields.$.${key}`,
          value,
        ]),
      ),
    },
    // The options are a part of only this type of field, so the schema of all
    // fields does not know them.
    { timestamps: isEdit, strict: false },
  ).exec()

/** Asks Tables for the list. Never rejects. */
const askForList = async (
  form: IPopulatedForm,
  { fieldId, sourceId, setUpBy, version, listDigest }: ITablesDropdown,
  field: DropdownFieldBase,
): Promise<TablesList> => {
  if (!canEdit(form, setUpBy)) return { problem: 'access' }
  const isListSaved = digestOptions(field.fieldOptions) === listDigest
  const { answer, status } = await askTables<TablesList>(
    'options',
    form,
    {
      type: 'list',
      questionId: fieldId,
      sourceId,
      // Someone or something else can have changed the options since.
      ...(isListSaved && { known: version }),
    },
    listSchema,
    TABLES_LIST_TIMEOUT_MS,
  )
  return answer ?? { problem: status === 404 ? 'missing' : 'unknown' }
}

/**
 * Brings a dropdown in line with what Tables said, however that was learnt.
 *
 * @returns the new options, if there are any
 */
export const applyList = async (
  form: IPopulatedForm,
  { _id, fieldId, sourceId, removed }: ITablesDropdown,
  field: DropdownFieldBase,
  list: TablesList,
): Promise<string[] | undefined> => {
  // Not one that has replaced this one or ended it in the meantime.
  const active = { _id, sourceId, endedBy: { $exists: false } }
  if ('problem' in list) {
    await TablesDropdown.updateOne(active, { problem: list.problem })
    return
  }
  const { options, version } = list
  const now = new Date()
  // First, so that an option is always either in the list or accepted.
  const { matchedCount } = await TablesDropdown.updateOne(active, {
    $set: {
      refreshedAt: now,
      ...(options && {
        version,
        listDigest: digestOptions(options),
        removed: addRemoved(removed, field.fieldOptions, options, now),
      }),
    },
    $unset: { problem: 1 },
  })
  if (!options || !matchedCount) return
  await saveOptions(
    String(form._id),
    fieldId,
    withOptions(field, options),
    false,
  )
  return options
}

/**
 * Takes the refresh of a dropdown, if it is due. One of all the servers gets it.
 * Taking it already puts off the next one, so a failure is not repeated at once.
 */
const claim = ({ _id, sourceId }: ITablesDropdown) =>
  TablesDropdown.findOneAndUpdate(
    {
      _id,
      sourceId,
      endedBy: { $exists: false },
      checkAfter: { $lte: new Date() },
    },
    { checkAfter: new Date(Date.now() + TABLES_REFRESH_INTERVAL_MS) },
    { new: true },
  ).lean()

/**
 * Refreshes the dropdowns of a form that are due, and shows new options in the
 * form that was given. This is what starts a refresh: it runs when someone opens
 * a form or its editor. Never rejects.
 *
 * @param waitMs after this long the form is left with the lists that it has. The
 * refresh goes on, for whoever opens the form next.
 */
export const refreshDropdowns = async (
  form: IPopulatedForm,
  growthbook: GrowthBook | undefined,
  waitMs: number,
): Promise<void> => {
  const formId = String(form._id)
  const ids = form.form_fields
    ?.filter(isOrdinaryDropdown)
    .map((field) => toDropdownId(formId, field._id))
  if (!ids?.length || !isTablesOnForForm(form, growthbook)) return
  const logFailure = (error: unknown) =>
    logger.error({
      message: 'Could not refresh a dropdown from Tables',
      meta: { action: 'refreshDropdowns', formId, ...describeError(error) },
    })

  let isWaiting = true
  const refresh = async (due: ITablesDropdown) => {
    const field = findDropdown(form, due.fieldId)
    const dropdown = field && (await claim(due))
    if (!dropdown) return
    const list = await askForList(form, dropdown, field)
    const options = await applyList(form, dropdown, field, list)
    if (options && isWaiting) showOptions(form, due.fieldId, options)
  }
  const refreshAll = async () => {
    const due = await TablesDropdown.find({
      _id: { $in: ids },
      endedBy: { $exists: false },
      checkAfter: { $lte: new Date() },
    }).lean()
    await Promise.all(due.map((one) => refresh(one).catch(logFailure)))
  }

  let timer: NodeJS.Timeout | undefined
  await Promise.race([
    refreshAll().catch(logFailure),
    new Promise((resolve) => {
      timer = setTimeout(resolve, waitMs)
    }),
  ])
  isWaiting = false
  clearTimeout(timer)
}
