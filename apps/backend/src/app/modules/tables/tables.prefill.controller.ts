import { celebrate, Joi, Segments } from 'celebrate'
import { AuthedSessionData } from 'express-session'
import {
  TablesColumnDto,
  TablesPrefillChoice,
  TablesPrefillDto,
  TablesTableDto,
} from 'formsg-shared/types'
import { usesSingpassLogin } from 'formsg-shared/utils/tables-prefill'
import { StatusCodes } from 'http-status-codes'
import { okAsync, ResultAsync } from 'neverthrow'

import { IPopulatedForm, IPopulatedUser, ITablesPrefill } from '../../../types'
import { PossibleDatabaseError } from '../core/core.errors'
import { ControllerHandler } from '../core/core.types'
import { mapRouteError } from '../form/admin-form/admin-form.utils'
import { getPopulatedUserById } from '../user/user.service'

import { isTablesOn } from './tables.flag'
import * as PrefillService from './tables.prefill.service'
import { getEditableForm } from './tables.service'

type Handler<Body = unknown, Params = unknown> = ControllerHandler<
  { formId: string } & Params,
  unknown,
  Body
>
type Editor = { user: IPopulatedUser; form: IPopulatedForm; by: string }

const respondWithError = (res: Parameters<Handler>[1], error: Error) => {
  const { errorMessage, statusCode } = mapRouteError(error)
  return res.status(statusCode).json({ message: errorMessage })
}

/** Runs the handler for someone who can edit the form. */
const asEditor =
  <Body, Params>(
    handle: (
      editor: Editor,
      ...args: Parameters<Handler<Body, Params>>
    ) => Promise<unknown>,
  ): Handler<Body, Params> =>
  async (req, res, next) => {
    const editor = await getPopulatedUserById(
      (req.session as AuthedSessionData).user._id,
    ).andThen((user) =>
      getEditableForm(user, req.params.formId).map((form) => ({
        user,
        form,
        by: user.email.toLowerCase(),
      })),
    )
    if (editor.isErr()) return respondWithError(res, editor.error)
    return handle(editor.value, req, res, next)
  }

/** The same, for requests that Tables answers about the user's own tables. */
const asTablesUser = <Body, Params>(
  handle: Parameters<typeof asEditor<Body, Params>>[0],
) =>
  asEditor<Body, Params>(async (editor, req, res, next) =>
    isTablesOn(req.growthbook, editor.user)
      ? handle(editor, req, res, next)
      : res.sendStatus(StatusCodes.NOT_FOUND),
  )

const toPrefillDto = async (
  { form, by }: Editor,
  { prefillId, setUpBy, setUpAt, isUpdating }: ITablesPrefill,
): Promise<TablesPrefillDto['prefill']> => {
  const { answer } = await PrefillService.readPrefill(form, by)
  const known = answer?.prefill?.id === prefillId ? answer.prefill : undefined
  const { table, matchColumn, fields } = known ?? {}
  const problem = !answer
    ? 'unknown'
    : !known
      ? 'missing'
      : !PrefillService.canEdit(form, setUpBy)
        ? 'access'
        : known.problem
  return {
    prefillId,
    setUpBy,
    setUpAt: setUpAt.toISOString() as never,
    onSubmit: isUpdating ? 'update' : 'add',
    ...(isUpdating &&
      (known?.updateProblem || !PrefillService.canUpdateRows(form)) && {
        hasUpdateProblem: true,
      }),
    ...(problem && { problem }),
    ...(table && {
      details: {
        table: PrefillService.toTableDto(table),
        ...(matchColumn && { matchColumn }),
        fields: fields ?? [],
      },
    }),
  }
}

const respondWithPrefill = async (
  editor: Editor,
  req: Parameters<Handler>[0],
  res: Parameters<Handler>[1],
  prepare: ResultAsync<unknown, PossibleDatabaseError> = okAsync(undefined),
) => {
  const { form, user } = editor
  const prefill = await prepare.andThen(() => PrefillService.getPrefill(form))
  if (prefill.isErr()) return respondWithError(res, prefill.error)
  return res.json({
    usesSingpass: usesSingpassLogin(form.authType),
    canSetUp: isTablesOn(req.growthbook, user),
    ...(prefill.value && {
      prefill: await toPrefillDto(editor, prefill.value),
    }),
  } satisfies TablesPrefillDto)
}

/**
 * Handler for GET /admin/forms/:formId/tables/prefill
 *
 * @returns 200 with what fills in the form
 * @returns 403 when the user cannot edit the form
 */
export const handleGetPrefill = asEditor((editor, req, res) =>
  respondWithPrefill(editor, req, res),
)

/**
 * Handler for GET /admin/forms/:formId/tables/prefill/options
 *
 * @returns 200 with the tables that the user can edit
 * @returns 403 when the user cannot edit the form
 * @returns 503 when Tables does not answer
 */
export const handleListTables = asTablesUser(
  async ({ form, by }, _req, res) => {
    const { answer } = await PrefillService.listTables(form, by)
    return answer
      ? res.json(
          answer.tables.map((table) => ({
            ...PrefillService.toTableDto(table),
            ...(table.getsResponses &&
              PrefillService.canUpdateRows(form) && { getsResponses: true }),
          })) satisfies TablesTableDto[],
        )
      : res.sendStatus(StatusCodes.SERVICE_UNAVAILABLE)
  },
)

/**
 * Handler for GET /admin/forms/:formId/tables/prefill/options/:tableId
 *
 * @returns 200 with the columns of a table
 * @returns 403 when the user cannot edit the form
 * @returns 404 when the user cannot edit the table
 * @returns 503 when Tables does not answer
 */
export const handleListColumns = asTablesUser<unknown, { tableId: string }>(
  async ({ form, by }, req, res) => {
    const { answer, status } = await PrefillService.listColumns(
      form,
      by,
      req.params.tableId,
    )
    if (answer) return res.json(answer.columns satisfies TablesColumnDto[])
    return res.sendStatus(
      status === 404 ? StatusCodes.NOT_FOUND : StatusCodes.SERVICE_UNAVAILABLE,
    )
  },
)

const savePrefill = asTablesUser<TablesPrefillChoice, unknown>(
  async (editor, req, res) => {
    const { form, by } = editor
    const fillable = new Set(
      PrefillService.getFillableFields(form).map(({ _id }) => String(_id)),
    )
    if (
      !usesSingpassLogin(form.authType) ||
      (req.body.onSubmit === 'update' && !PrefillService.canUpdateRows(form)) ||
      !req.body.fields.every(({ questionId }) => fillable.has(questionId))
    ) {
      return res.sendStatus(StatusCodes.CONFLICT)
    }
    const { answer, status } = await PrefillService.askToSave(
      form,
      by,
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
    return respondWithPrefill(
      editor,
      req as never,
      res,
      PrefillService.savePrefill(String(form._id), {
        prefillId: answer.prefillId,
        setUpBy: by,
        ...(answer.onSubmit === 'update' && { isUpdating: true }),
      }),
    )
  },
)

const id = Joi.string().max(100).required()

/**
 * Handler for POST /admin/forms/:formId/tables/prefill
 *
 * @returns 200 with what fills in the form now
 * @returns 403 when the user cannot edit the form
 * @returns 404 when the user cannot edit the table
 * @returns 409 when a question or column changed, the form does not use
 * Singpass, or its responses cannot update rows of this table
 * @returns 503 when Tables does not answer
 */
export const handleSavePrefill = [
  celebrate({
    [Segments.BODY]: Joi.object({
      tableId: id,
      matchColumnId: id,
      fields: Joi.array()
        .items(Joi.object({ questionId: id, columnId: id }))
        .min(1)
        .max(1000)
        .unique('questionId')
        .required(),
      onSubmit: Joi.string().valid('add', 'update'),
    }),
  }),
  savePrefill,
] as ControllerHandler[]

const removePrefill = asEditor<{ prefillId: string }, unknown>(
  (editor, req, res) =>
    respondWithPrefill(
      editor,
      req as never,
      res,
      PrefillService.removePrefill(
        req.params.formId,
        req.body.prefillId,
        editor.by,
      ),
    ),
)

/**
 * Handler for POST /admin/forms/:formId/tables/prefill/remove. The form opens
 * blank from now on, even if Tables cannot be told.
 *
 * @returns 200 with what fills in the form now
 * @returns 403 when the user cannot edit the form
 */
export const handleRemovePrefill = [
  celebrate({ [Segments.BODY]: Joi.object({ prefillId: id }) }),
  removePrefill,
] as ControllerHandler[]
