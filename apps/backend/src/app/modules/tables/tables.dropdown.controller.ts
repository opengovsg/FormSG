import { celebrate, Joi, Segments } from 'celebrate'
import {
  LogicDto,
  TablesDropdownChoice,
  TablesDropdownDto,
} from 'formsg-shared/types'
import { StatusCodes } from 'http-status-codes'
import { pick } from 'lodash'
import { okAsync, ResultAsync } from 'neverthrow'

import { ITablesDropdown } from '../../../types'
import { PossibleDatabaseError } from '../core/core.errors'
import { ControllerHandler } from '../core/core.types'

import { TABLES_NOTICE_TIMEOUT_MS } from './tables.constants'
import { findMissingInLogic } from './tables.dropdown.options'
import { findDropdown, refreshDropdowns } from './tables.dropdown.refresh'
import * as DropdownService from './tables.dropdown.service'
import { isTablesOn } from './tables.flag'
import {
  asEditor,
  asTablesUser,
  Editor,
  respondWithError,
} from './tables.prefill.controller'
import { canEdit, toTableDto } from './tables.prefill.service'
import { toPlain } from './tables.utils'

type Params = { formId: string; fieldId: string }

const toSourceDto = async (
  { form, by }: Editor,
  dropdown: ITablesDropdown,
  options: string[],
): Promise<TablesDropdownDto['source']> => {
  const { fieldId, sourceId, setUpBy, setUpAt, refreshedAt } = dropdown
  const { answer } = await DropdownService.readSource(form, by, dropdown)
  const problem = canEdit(form, setUpBy) ? dropdown.problem : 'access'
  return {
    sourceId,
    setUpBy,
    setUpAt: setUpAt.toISOString() as never,
    refreshedAt: refreshedAt.toISOString() as never,
    missingInLogic: findMissingInLogic(
      toPlain<LogicDto[]>(form.form_logics),
      fieldId,
      options,
    ),
    ...(problem && { problem }),
    ...(answer?.table && {
      details: {
        table: toTableDto(answer.table),
        ...(answer.column && { column: answer.column }),
      },
    }),
  }
}

const respondWithDropdown = async (
  editor: Editor,
  fieldId: string,
  req: Parameters<ControllerHandler>[0],
  res: Parameters<ControllerHandler>[1],
  prepare: ResultAsync<unknown, PossibleDatabaseError> = okAsync(undefined),
) => {
  const { form, user } = editor
  const dropdown = await prepare.andThen(() =>
    DropdownService.getDropdown(form, fieldId),
  )
  if (dropdown.isErr()) return respondWithError(res, dropdown.error)
  const field = findDropdown(form, fieldId)
  if (!field) return res.sendStatus(StatusCodes.NOT_FOUND)
  return res.json({
    canSetUp: isTablesOn(req.growthbook, user),
    isUsedForRouting: DropdownService.isUsedForRouting(form, fieldId),
    field: pick(field, ['fieldOptions', 'fieldOptionsTranslations']),
    ...(dropdown.value && {
      source: await toSourceDto(editor, dropdown.value, field.fieldOptions),
    }),
  } satisfies TablesDropdownDto)
}

/**
 * Handler for GET /admin/forms/:formId/tables/dropdowns/:fieldId
 *
 * @returns 200 with where the options of the field come from
 * @returns 403 when the user cannot edit the form
 * @returns 404 when the form has no such dropdown
 */
export const handleGetDropdown = asEditor<unknown, { fieldId: string }>(
  async (editor, req, res) => {
    await refreshDropdowns(
      editor.form,
      req.growthbook,
      TABLES_NOTICE_TIMEOUT_MS,
    )
    return respondWithDropdown(editor, req.params.fieldId, req as never, res)
  },
)

const saveDropdown = asTablesUser<TablesDropdownChoice, { fieldId: string }>(
  async (editor, req, res) => {
    const { form, by } = editor
    const { fieldId } = req.params
    if (!findDropdown(form, fieldId)) {
      return res.sendStatus(StatusCodes.NOT_FOUND)
    }
    if (DropdownService.isUsedForRouting(form, fieldId)) {
      return res.sendStatus(StatusCodes.CONFLICT)
    }
    const { answer, status } = await DropdownService.askToSave(
      form,
      by,
      fieldId,
      req.body,
    )
    if (!answer) {
      return res.sendStatus(
        status === 404
          ? StatusCodes.NOT_FOUND
          : status === 412
            ? StatusCodes.CONFLICT
            : StatusCodes.SERVICE_UNAVAILABLE,
      )
    }
    if ('problem' in answer) {
      return res
        .status(StatusCodes.UNPROCESSABLE_ENTITY)
        .json({ message: answer.problem })
    }
    return respondWithDropdown(
      editor,
      fieldId,
      req as never,
      res,
      DropdownService.saveDropdown(form, fieldId, by, answer),
    )
  },
)

const id = Joi.string().max(100).required()

/**
 * Handler for POST /admin/forms/:formId/tables/dropdowns/:fieldId
 *
 * @returns 200 with where the options come from now
 * @returns 400 when the user did not accept that the values become public
 * @returns 403 when the user cannot edit the form
 * @returns 404 when the user cannot edit the table, or there is no such field
 * @returns 409 when the column is gone, or the field decides who gets a step
 * @returns 422 with the problem as the message when the values cannot be options
 * @returns 503 when Tables does not answer
 */
export const handleSaveDropdown = [
  celebrate({
    [Segments.BODY]: Joi.object({
      tableId: id,
      columnId: id,
      acceptsPublic: Joi.valid(true).required(),
      acceptsPersonal: Joi.valid(true),
    }),
  }),
  saveDropdown,
] as ControllerHandler[]

const removeDropdown = asEditor<{ sourceId: string }, { fieldId: string }>(
  (editor, req, res) => {
    const { formId, fieldId } = req.params
    return respondWithDropdown(
      editor,
      fieldId,
      req as never,
      res,
      DropdownService.endDropdowns(
        formId,
        [fieldId],
        editor.by,
        req.body.sourceId,
      ),
    )
  },
)

/**
 * Handler for POST /admin/forms/:formId/tables/dropdowns/:fieldId/remove. The
 * field keeps its options, even if Tables cannot be told.
 *
 * @returns 200 with where the options come from now
 * @returns 403 when the user cannot edit the form
 */
export const handleRemoveDropdown = [
  celebrate({ [Segments.BODY]: Joi.object({ sourceId: id }) }),
  removeDropdown,
] as ControllerHandler<Params>[]
