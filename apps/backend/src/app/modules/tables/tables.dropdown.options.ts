import { createHash } from 'crypto'
import {
  BasicField,
  DropdownFieldBase,
  FormFieldDto,
  LogicDto,
} from 'formsg-shared/types'

import { ITablesRemovedOption } from '../../../types'

import {
  TABLES_MAX_REMOVED,
  TABLES_REMOVED_ACCEPTED_MS,
} from './tables.constants'

type Options = Pick<
  DropdownFieldBase,
  'fieldOptions' | 'fieldOptionsTranslations'
>

/** A dropdown whose own list is used. The options of MyInfo are fixed. */
export const isOrdinaryDropdown = <T extends Pick<FormFieldDto, 'fieldType'>>(
  field: T,
): field is T & DropdownFieldBase =>
  field.fieldType === BasicField.Dropdown &&
  !(field as unknown as DropdownFieldBase).myInfo?.attr

export const toDropdownId = (formId: unknown, fieldId: unknown): string =>
  `${formId}:${fieldId}`

export const digestOptions = (options: string[]): string =>
  createHash('sha256').update(JSON.stringify(options)).digest('hex')

/**
 * Gives a dropdown another list. Translations are matched to options by their
 * place, so each moves with its option. An option without one reads as it is.
 */
export const withOptions = <T extends Options>(
  { fieldOptions, fieldOptionsTranslations }: T,
  options: string[],
): Options => {
  const before = new Map(fieldOptions.map((option, at) => [option, at]))
  return {
    fieldOptions: options,
    ...(fieldOptionsTranslations?.length && {
      fieldOptionsTranslations: fieldOptionsTranslations.map(
        ({ language, translation }) => ({
          language,
          translation:
            // Without one for each option, none is shown.
            translation.length === fieldOptions.length
              ? options.map((option) => {
                  const at = before.get(option)
                  return at === undefined ? option : translation[at]
                })
              : [],
        }),
      ),
    }),
  }
}

export const isAccepted = ({ removedAt }: ITablesRemovedOption, now: Date) =>
  now.getTime() - removedAt.getTime() < TABLES_REMOVED_ACCEPTED_MS

/** The options to accept for a while once `after` has replaced `before`. */
export const addRemoved = (
  known: ITablesRemovedOption[],
  before: string[],
  after: string[],
  now: Date,
): ITablesRemovedOption[] => {
  const current = new Set(after)
  const gone = before.filter((value) => !current.has(value))
  const isGone = new Set(gone)
  return [
    ...gone.map((value) => ({ value, removedAt: now })),
    ...known.filter(
      (option) =>
        !current.has(option.value) &&
        !isGone.has(option.value) &&
        isAccepted(option, now),
    ),
  ].slice(0, TABLES_MAX_REMOVED)
}

/** What the form's logic compares this field with and nobody can choose. */
export const findMissingInLogic = (
  logics: LogicDto[],
  fieldId: string,
  options: string[],
): string[] => {
  const values = logics
    .flatMap(({ conditions }) => conditions)
    .filter(({ field }) => String(field) === fieldId)
    .flatMap(({ value }) => value as string | string[])
    .map(String)
  return [...new Set(values)].filter((value) => !options.includes(value))
}
