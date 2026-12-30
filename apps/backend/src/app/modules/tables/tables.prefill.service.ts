import { GrowthBook } from '@growthbook/growthbook'
import { Joi } from 'celebrate'
import { createHmac, randomBytes } from 'crypto'
import { MemoryStore } from 'express-rate-limit'
import {
  FormAuthType,
  FormFieldDto,
  FormResponseMode,
  PublicFormViewDto,
  TablesColumnDto,
  TablesOnSubmit,
  TablesPrefillChoice,
  TablesTableDto,
} from 'formsg-shared/types'
import {
  getTablesFillableFields,
  usesSingpassLogin,
} from 'formsg-shared/utils/tables-prefill'
import mongoose from 'mongoose'
import { ResultAsync } from 'neverthrow'

import {
  IPopulatedForm,
  IPopulatedMultirespondentForm,
  ITablesPrefill,
} from '../../../types'
import { createLoggerWithLabel } from '../../config/logger'
import getTablesPrefillModel from '../../models/tables_prefill.server.model'
import { PossibleDatabaseError } from '../core/core.errors'

import {
  askTables,
  describeError,
  TablesForm,
  TablesRequest,
} from './tables.client'
import {
  TABLES_LOOKUP_TIMEOUT_MS,
  TABLES_LOOKUPS_PER_FORM,
  TABLES_LOOKUPS_PER_RESPONDENT,
  TABLES_NOTICE_TIMEOUT_MS,
  TABLES_PREFILL_SAVE_TIMEOUT_MS,
} from './tables.constants'
import { toPrefilledAnswers } from './tables.prefill.answers'
import { makePrefillRecord, readPrefillRecord } from './tables.prefill.record'
import {
  fromDatabase,
  getConnectionState,
  isTablesOnForForm,
  takesPayments,
} from './tables.service'
import { TablesSubmitter, TablesUpdate } from './tables.types'
import { toPlain } from './tables.utils'

const logger = createLoggerWithLabel(module)
const TablesPrefill = getTablesPrefillModel(mongoose)

const ask = <T>(
  form: TablesForm,
  asked: TablesRequest,
  schema: Joi.Schema,
  timeoutMs = TABLES_NOTICE_TIMEOUT_MS,
) => askTables<T>('prefill', form, asked, schema, timeoutMs)

export const namedSchema = {
  id: Joi.string().required(),
  name: Joi.string().allow('').required(),
}
export const tableSchema = Joi.object({
  ...namedSchema,
  database: Joi.object(namedSchema),
  getsResponses: Joi.boolean(),
})
export type Table = {
  id: string
  name: string
  database: { name: string }
  getsResponses?: boolean
}

export const toTableDto = ({ id, name, database }: Table): TablesTableDto => ({
  id,
  name,
  databaseName: database.name,
})

/**
 * Whether a response of this form can say who submitted it. A form that takes
 * payments sends none. Multi-respondent forms are supported with MyInfo login.
 */
export const canUpdateRows = (form: IPopulatedForm): boolean =>
  !takesPayments(form) &&
  (form.authType === FormAuthType.MyInfo ||
    (form.authType === FormAuthType.SP &&
      form.responseMode === FormResponseMode.Encrypt))

/** The tables that this person can edit. */
export const listTables = (form: TablesForm, by: string) =>
  ask<{ tables: Table[] }>(
    form,
    { type: 'tables', by },
    Joi.object({ tables: Joi.array().items(tableSchema).required() }),
  )

export const listColumns = (form: TablesForm, by: string, tableId: string) =>
  ask<{ columns: TablesColumnDto[] }>(
    form,
    { type: 'columns', by, tableId },
    Joi.object({
      columns: Joi.array()
        .items(Joi.object({ ...namedSchema, type: Joi.string().required() }))
        .required(),
    }),
  )

type PrefillInTables = {
  id: string
  problem?: 'access' | 'matchColumn'
  updateProblem?: string
  table?: Table
  matchColumn?: { id: string; name: string }
  fields?: { questionId: string; column: { id: string; name: string } }[]
}

export const readPrefill = (form: TablesForm, by: string) =>
  ask<{ prefill: PrefillInTables | null }>(
    form,
    { type: 'read', by },
    Joi.object({
      prefill: Joi.object({
        id: Joi.string().required(),
        problem: Joi.string().valid('access', 'matchColumn'),
        updateProblem: Joi.string(),
        table: tableSchema,
        matchColumn: Joi.object(namedSchema),
        fields: Joi.array().items(
          Joi.object({
            questionId: Joi.string().required(),
            column: Joi.object(namedSchema).required(),
          }),
        ),
      })
        .allow(null)
        .required(),
    }),
  )

export const askToSave = (
  form: TablesForm,
  by: string,
  choice: TablesPrefillChoice,
) =>
  ask<{ prefillId: string; onSubmit: TablesOnSubmit }>(
    form,
    { type: 'save', by, ...choice },
    Joi.object({
      prefillId: Joi.string().required(),
      // A version of Tables that always adds rows does not say.
      onSubmit: Joi.string().valid('add', 'update').default('add'),
    }),
    TABLES_PREFILL_SAVE_TIMEOUT_MS,
  )

export const savePrefill = (
  formId: string,
  prefill: Pick<ITablesPrefill, 'prefillId' | 'setUpBy' | 'isUpdating'>,
): ResultAsync<unknown, PossibleDatabaseError> =>
  fromDatabase(
    TablesPrefill.replaceOne(
      { _id: formId },
      { ...prefill, setUpAt: new Date() },
      { upsert: true },
    ).exec(),
    'savePrefill',
  )

/** Lookups stop at once. Naming it keeps a late request from a newer one. */
export const removePrefill = (
  formId: string,
  prefillId: string,
  removedBy: string,
): ResultAsync<unknown, PossibleDatabaseError> =>
  fromDatabase(
    TablesPrefill.updateOne(
      { _id: formId, prefillId, removedBy: { $exists: false } },
      { removedBy },
    ).exec(),
    'removePrefill',
  )

/**
 * The prefill of a form. One that was removed is told to Tables first. If
 * Tables does not answer, it is told again the next time.
 */
export const getPrefill = (
  form: TablesForm,
): ResultAsync<ITablesPrefill | null, PossibleDatabaseError> => {
  const read = async () => {
    const prefill = await TablesPrefill.findById(form._id).lean()
    if (!prefill?.removedBy) return prefill
    const { _id, prefillId, removedBy } = prefill
    if (await tellRemoved(form, prefillId, removedBy)) {
      await TablesPrefill.deleteOne({ _id, prefillId })
    }
    return null
  }
  return fromDatabase(read(), 'getPrefill')
}

/** Whether Tables now knows that this prefill has ended. Never rejects. */
const tellRemoved = async (form: TablesForm, prefillId: string, by: string) => {
  const { status } = await ask(
    form,
    { type: 'remove', by, prefillId },
    Joi.any(),
  )
  return status === 204
}

/** Whether this person can still edit the form. */
export const canEdit = (
  { admin, permissionList }: Pick<IPopulatedForm, 'admin' | 'permissionList'>,
  email: string,
): boolean =>
  admin.email.toLowerCase() === email ||
  (permissionList ?? []).some(
    (person) => person.write && person.email.toLowerCase() === email,
  )

export const getFillableFields = (form: IPopulatedForm): FormFieldDto[] => {
  const { workflow } = form as Partial<IPopulatedMultirespondentForm>
  return getTablesFillableFields(
    toPlain<FormFieldDto[]>(form.form_fields),
    toPlain<{ edit: string[] }[]>(workflow),
  )
}

/** Whether the answer to a respondent of this form may hold their values. */
export const canPrefill = (
  form: IPopulatedForm,
  growthbook?: GrowthBook,
): boolean =>
  usesSingpassLogin(form.authType) && isTablesOnForForm(form, growthbook)

const countPerMinute = () => {
  const store = new MemoryStore()
  store.init({ windowMs: 60 * 1000 } as never)
  return async (key: string) => (await store.increment(key)).totalHits
}
const countForForm = countPerMinute()
const countForRespondent = countPerMinute()
// The counters never hold an NRIC, nor a hash that others could make of it.
const COUNTER_KEY = randomBytes(32)

type Filled = Pick<PublicFormViewDto, 'prefilledAnswers' | 'prefilledRecord'>

const isTooMany = async (formId: string, nric: string) => {
  const respondent = createHmac('sha256', COUNTER_KEY)
    .update(JSON.stringify([formId, nric]))
    .digest('base64')
  // First, so that one respondent cannot use up the lookups of a form.
  return (
    (await countForRespondent(respondent)) > TABLES_LOOKUPS_PER_RESPONDENT ||
    (await countForForm(formId)) > TABLES_LOOKUPS_PER_FORM
  )
}

const normalise = (nric: string) => nric.trim().toUpperCase()

/** The prefill of a form, if it was not removed and may still be used. */
const findUsable = async (form: IPopulatedForm) => {
  const prefill = await TablesPrefill.findById(form._id).lean()
  return prefill && !prefill.removedBy && canEdit(form, prefill.setUpBy)
    ? prefill
    : undefined
}

/** Whether a response of this form names whose row it updates. */
const updatesRows = (form: IPopulatedForm, { isUpdating }: ITablesPrefill) =>
  !!isUpdating && canUpdateRows(form)

type LookupAnswer = {
  values: Record<string, string | string[]>
  updates?: boolean
}

/**
 * Whether a response could update a row, as far as FormSG can tell. The form
 * tells its respondent so. Only Tables knows if responses go to another table.
 */
const mayUpdateRow = async (
  form: IPopulatedForm,
  prefill: ITablesPrefill,
  answer?: LookupAnswer,
): Promise<boolean> =>
  updatesRows(form, prefill) &&
  answer?.updates !== false &&
  (await getConnectionState(String(form._id))
    .map(({ connection }) => !!connection)
    .unwrapOr(false))

/**
 * What to tell a respondent about their NRIC before they log in. Never rejects,
 * and says nothing about the prefill itself.
 */
export const getNricUse = async (
  form: IPopulatedForm,
  growthbook?: GrowthBook,
): Promise<Pick<PublicFormViewDto, 'tablesNricUse'>> => {
  if (!canPrefill(form, growthbook)) return {}
  const formId = String(form._id)
  try {
    const prefill = await findUsable(form)
    if (!prefill) return {}
    if (!updatesRows(form, prefill)) return { tablesNricUse: 'fill' }
    // Without a connection no response is sent, so none can update a row.
    const state = await getConnectionState(formId)
    if (state.isErr()) return { tablesNricUse: 'unknown' }
    return { tablesNricUse: state.value.connection ? 'update' : 'fill' }
  } catch (error) {
    logger.error({
      message: 'Could not tell what Tables is given an NRIC for',
      meta: { action: 'getNricUse', formId, ...describeError(error) },
    })
    return { tablesNricUse: 'unknown' }
  }
}

const lookUp = async (
  form: IPopulatedForm,
  nric: string,
): Promise<Filled | undefined> => {
  const formId = String(form._id)
  const prefill = await findUsable(form)
  if (!prefill) return
  if (await isTooMany(formId, nric)) {
    logger.warn({
      message: 'Too many lookups in Tables',
      meta: { action: 'prefillFromTables', formId },
    })
    return
  }
  const { answer } = await ask<LookupAnswer>(
    form,
    { type: 'lookup', prefillId: prefill.prefillId, nric },
    Joi.object({
      values: Joi.object()
        .pattern(
          Joi.string(),
          Joi.alternatives(
            Joi.string().allow(''),
            Joi.array().items(Joi.string()),
          ),
        )
        .required(),
      updates: Joi.boolean(),
    }),
    TABLES_LOOKUP_TIMEOUT_MS,
  )
  const prefilledAnswers =
    answer && toPrefilledAnswers(getFillableFields(form), answer.values)
  if (!prefilledAnswers) return
  return {
    prefilledAnswers,
    ...((await mayUpdateRow(form, prefill, answer)) && {
      prefilledRecord: makePrefillRecord(
        { formId, prefillId: prefill.prefillId, nric },
        Object.keys(prefilledAnswers),
      ),
    }),
  }
}

/**
 * The answers that a form starts with. Never rejects, and every failure is the
 * same as having none, so that nobody learns why.
 *
 * @param nric from the Singpass login that the server verified, and nothing else
 */
export const prefillFromTables = async (
  form: IPopulatedForm,
  nric: string,
  growthbook?: GrowthBook,
): Promise<Filled | undefined> => {
  if (!canPrefill(form, growthbook)) return
  try {
    return await lookUp(form, normalise(nric))
  } catch (error) {
    logger.error({
      message: 'Could not fill in a form from Tables',
      meta: {
        action: 'prefillFromTables',
        formId: String(form._id),
        ...describeError(error),
      },
    })
  }
}

/**
 * Whose row a new response updates. Never rejects. Without an answer, Tables
 * adds a row, so no response is lost.
 */
export const findUpdate = async (
  form: IPopulatedForm,
  { nric, filledIn }: TablesSubmitter,
): Promise<TablesUpdate | undefined> => {
  if (!nric) return
  const formId = String(form._id)
  try {
    const prefill = await findUsable(form)
    if (!prefill || !updatesRows(form, prefill)) return
    const owner = {
      formId,
      prefillId: prefill.prefillId,
      nric: normalise(nric),
    }
    const offered = filledIn ? readPrefillRecord(owner, filledIn.record) : []
    return {
      prefillId: owner.prefillId,
      nric: owner.nric,
      filledInIds: new Set(
        offered.filter((id) => filledIn?.questionIds.includes(id)),
      ),
    }
  } catch (error) {
    logger.error({
      message: 'Could not tell Tables whose row to update',
      meta: { action: 'findUpdate', formId, ...describeError(error) },
    })
  }
}

/** What the browser may give back with a new response. */
export const filledInSchema = Joi.object({
  record: Joi.string().max(100_000).required(),
  questionIds: Joi.array().items(Joi.string().max(100)).max(1000).required(),
})
