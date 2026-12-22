import { FormFieldDto, TablesColumnDto } from 'formsg-shared/types'

const toWords = (name: string) =>
  name.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []

const isSameName = (a: string, b: string) =>
  toWords(a).length > 0 && toWords(a).join(' ') === toWords(b).join(' ')

/** Only text columns can be matched, as Tables compares them exactly. */
export const getMatchableColumns = (columns: TablesColumnDto[]) =>
  columns.filter(({ type }) => type === 'text')

/** What the names of the columns and questions suggest, to be checked. */
export const suggestPrefill = (
  columns: TablesColumnDto[],
  questions: FormFieldDto[],
): { matchColumnId?: string; fields: Record<string, string> } => ({
  matchColumnId: getMatchableColumns(columns).find(({ name }) =>
    toWords(name).some((word) => word === 'nric' || word === 'fin'),
  )?.id,
  fields: Object.fromEntries(
    questions.flatMap(({ _id, title }) => {
      const column = columns.find(({ name }) => isSameName(name, title))
      return column ? [[_id, column.id]] : []
    }),
  ),
})
