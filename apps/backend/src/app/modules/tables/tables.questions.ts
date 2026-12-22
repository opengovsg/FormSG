import { CountryRegion } from 'formsg-shared/constants/countryRegion'
import { MYINFO_ATTRIBUTE_MAP } from 'formsg-shared/constants/field/myinfo'
import {
  BasicField,
  FormFieldDto,
  FormWorkflowDto,
  LogicDto,
  WebhookFieldResponse,
} from 'formsg-shared/types'
import { NON_RESPONSE_FIELD_SET } from 'formsg-shared/utils/field'
import {
  getVisibleFieldIdsV4,
  toV1Response,
} from 'formsg-shared/utils/flatten-v4-to-v1'
import { FieldResponsesV4Input } from 'formsg-shared/utils/v4-answer'

import { ShownAnswers, TablesAnswer, TablesQuestion } from './tables.types'

const isQuestion = (field: FormFieldDto) =>
  !NON_RESPONSE_FIELD_SET.has(field.fieldType)

const getOptions = (field: FormFieldDto): string[] | undefined => {
  switch (field.fieldType) {
    case BasicField.Dropdown:
    case BasicField.Radio:
    case BasicField.Checkbox:
      return field.fieldOptions
    // Forms do not store these, and answers are in upper case.
    case BasicField.CountryRegion:
      return Object.values(CountryRegion).map((name) => name.toUpperCase())
  }
}

const getColumns = (field: FormFieldDto): string[] | undefined => {
  switch (field.fieldType) {
    case BasicField.Table:
      return field.columns.map(({ title }) => title)
    case BasicField.Children:
      return (field.childrenSubFields ?? []).map(
        (attr) => MYINFO_ATTRIBUTE_MAP[attr].description,
      )
  }
}

const toQuestion = (field: FormFieldDto): TablesQuestion => ({
  id: String(field._id),
  title: field.title,
  type: field.fieldType,
  options: getOptions(field),
  columns: getColumns(field),
})

export const toQuestions = (fields: FormFieldDto[]): TablesQuestion[] =>
  fields.filter(isQuestion).map(toQuestion)

/**
 * @param fields the form's fields as they are now
 * @param answers the answers to the questions that the respondent saw
 * @param answeredFields the fields that the respondent answered, which can be
 * older than `fields`. Those deleted since are added at the end, marked.
 */
export const toAnsweredQuestions = (
  fields: FormFieldDto[],
  answers: ShownAnswers,
  answeredFields: FormFieldDto[] = [],
): TablesQuestion[] => {
  const current = new Set(fields.map(({ _id }) => String(_id)))
  const deleted = answeredFields.filter(
    ({ _id }) => !current.has(String(_id)) && answers.has(String(_id)),
  )
  return [
    ...toQuestions(fields),
    ...toQuestions(deleted).map((question) => ({
      ...question,
      deleted: true as const,
    })),
  ].map((question) => ({ ...question, answer: answers.get(question.id) }))
}

const isBlank = (answer: TablesAnswer) => ![answer].flat(2).some(Boolean)

/** Marks the blank answers among the questions that Tables had filled in. */
export const markCleared = (
  questions: TablesQuestion[],
  filledInIds: Set<string>,
): TablesQuestion[] =>
  questions.map((question) =>
    filledInIds.has(question.id) &&
    question.answer !== undefined &&
    isBlank(question.answer)
      ? { ...question, cleared: true }
      : question,
  )

const toAnswer = (response: WebhookFieldResponse): TablesAnswer => {
  const answer: TablesAnswer =
    'answerArray' in response ? response.answerArray : response.answer
  switch (response.fieldType) {
    case BasicField.Signature:
      return isBlank(answer) ? '' : 'Signed'
    // Only names. A question that takes one file has its name as text.
    case BasicField.Attachment:
      return isBlank(answer) ? [] : ([answer].flat() as string[])
    default:
      return Array.isArray(answer) && isBlank(answer) ? [] : answer
  }
}

/** @param responses the responses of the visible fields of a storage form */
export const getStorageAnswers = (
  responses: WebhookFieldResponse[],
): ShownAnswers =>
  new Map(
    responses.map((response) => [String(response._id), toAnswer(response)]),
  )

/**
 * A field that was left blank has no response, just like a field of a step
 * that is still to come. The number of submitted steps tells the two apart.
 */
export const getMultirespondentAnswers = ({
  fields,
  logics,
  workflow,
  submittedStepCount,
  responses,
}: {
  fields: FormFieldDto[]
  logics: LogicDto[]
  workflow: FormWorkflowDto
  submittedStepCount: number
  responses: FieldResponsesV4Input
}): ShownAnswers => {
  const visible = getVisibleFieldIdsV4({
    v4Responses: responses,
    formFields: fields,
    formLogics: logics,
  })
  const reached = new Set(
    (workflow.length
      ? workflow.slice(0, submittedStepCount).flatMap(({ edit }) => edit)
      : fields.map(({ _id }) => _id)
    ).map(String),
  )
  const answers: ShownAnswers = new Map()
  for (const field of fields) {
    const id = String(field._id)
    const answer = responses[id]?.answer
    if (!visible.has(id) || !(answer || reached.has(id))) continue
    const response = toV1Response(field, answer, true)
    if (response) answers.set(id, toAnswer(response))
  }
  return answers
}

const madeUpAnswer = (field: FormFieldDto): TablesAnswer => {
  switch (field.fieldType) {
    case BasicField.Dropdown:
    case BasicField.Radio:
      return field.fieldOptions[0] ?? ''
    case BasicField.Checkbox:
      return field.fieldOptions.slice(0, 1)
    case BasicField.CountryRegion:
      return CountryRegion.Singapore.toUpperCase()
    case BasicField.Email:
      return 'test@example.test'
    case BasicField.Mobile:
      return '+6580000000'
    case BasicField.HomeNo:
      return '+6560000000'
    case BasicField.Nric:
      return 'S0000001I'
    case BasicField.Number:
    case BasicField.Rating:
      return '1'
    case BasicField.Decimal:
      return '1.5'
    case BasicField.Date:
      return '01 Jan 2027'
    case BasicField.YesNo:
      return 'No'
    case BasicField.Attachment:
      return ['test.pdf']
    case BasicField.Signature:
      return 'Signed'
    case BasicField.Address:
      return ['1', 'Test Street', 'Test Building', '01', '01', '000000']
    case BasicField.Table:
      return [
        field.columns.map((column) =>
          column.columnType === BasicField.Dropdown
            ? (column.fieldOptions[0] ?? '')
            : 'Test answer',
        ),
      ]
    case BasicField.Children:
      return [(field.childrenSubFields ?? []).map(() => 'Test answer')]
    default:
      return 'Test answer'
  }
}

export const getMadeUpAnswers = (fields: FormFieldDto[]): ShownAnswers =>
  new Map(
    fields
      .filter(isQuestion)
      .map((field) => [String(field._id), madeUpAnswer(field)]),
  )
