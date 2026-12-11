import { MAX_ATTACHMENTS_PER_FIELD } from 'formsg-shared/constants'
import { BasicField } from 'formsg-shared/types'
import { NON_RESPONSE_FIELD_SET } from 'formsg-shared/utils/field'
import * as FileValidation from 'formsg-shared/utils/file-validation'
import {
  findFileNameClash,
  findInvalidFileNameReason,
  getMultiAttachmentZipName,
  isMultiAttachmentField,
} from 'formsg-shared/utils/multi-attachment'
import omit from 'lodash/omit'
import { errAsync, okAsync, ResultAsync } from 'neverthrow'

import {
  ParsedClearAttachmentAnswerV4,
  ParsedClearFormFieldResponse,
} from '../../../types/api'
import { createLoggerWithLabel } from '../../config/logger'

import { InvalidMultiAttachmentError } from './submission.errors'
import { isAttachmentResponse } from './submission.utils'

const logger = createLoggerWithLabel(module)

type FormWithFields = {
  form_fields: {
    _id?: unknown
    fieldType: BasicField
    allowMultiple?: boolean
    title?: string
  }[]
}

const getMultiAttachmentFieldIds = ({ form_fields }: FormWithFields) =>
  new Set(
    form_fields.filter(isMultiAttachmentField).map(({ _id }) => String(_id)),
  )

const getMultiAttachmentZipNames = (
  { form_fields }: FormWithFields,
  items: { _id?: unknown; fieldType: BasicField }[],
): Map<string, string> => {
  const titles = new Map(
    form_fields
      .filter(isMultiAttachmentField)
      .map(({ _id, title }) => [String(_id), title]),
  )
  const zipNames = new Map<string, string>()
  let questionNumber = 0
  for (const { _id, fieldType } of items) {
    if (NON_RESPONSE_FIELD_SET.has(fieldType)) continue
    questionNumber += 1
    const id = String(_id)
    if (titles.has(id)) {
      zipNames.set(
        id,
        getMultiAttachmentZipName(questionNumber, titles.get(id)),
      )
    }
  }
  return zipNames
}

export const getMultiAttachmentFilenames = (
  content: Buffer,
): ResultAsync<string[], InvalidMultiAttachmentError> => {
  const logMeta = { action: 'getMultiAttachmentFilenames' }
  const toError = (error: unknown) => {
    logger.error({
      message: 'Error reading multi-file attachment zip',
      meta: logMeta,
      error,
    })
    return new InvalidMultiAttachmentError()
  }
  const logAndReject = (meta: Record<string, unknown>) => {
    logger.error({
      message: 'Invalid multi-file attachment zip',
      meta: { ...logMeta, ...meta },
    })
    return errAsync(new InvalidMultiAttachmentError())
  }
  return ResultAsync.fromPromise(FileValidation.inspectZip(content), toError)
    .andThen(
      ({
        entryNames,
        isUncompressed,
        hasExtraBytes,
        hasMismatchedNames,
        decompressAndFindInvalidExtensions,
      }) => {
        const hasFolders = entryNames.some((name) => name.includes('/'))
        const invalidNameReason = findInvalidFileNameReason(entryNames)
        const nameClashReason = findFileNameClash(entryNames)?.reason
        if (
          hasFolders ||
          invalidNameReason ||
          hasMismatchedNames ||
          !isUncompressed ||
          hasExtraBytes ||
          nameClashReason ||
          entryNames.length === 0 ||
          entryNames.length > MAX_ATTACHMENTS_PER_FIELD
        ) {
          return logAndReject({
            hasFolders,
            invalidNameReason,
            hasMismatchedNames,
            isUncompressed,
            hasExtraBytes,
            nameClashReason,
            fileCount: entryNames.length,
          })
        }
        return ResultAsync.fromPromise(
          decompressAndFindInvalidExtensions(),
          toError,
        ).map((invalidExtensions) => ({ entryNames, invalidExtensions }))
      },
    )
    .andThen(({ entryNames, invalidExtensions }) =>
      invalidExtensions.length > 0
        ? logAndReject({ invalidExtensions })
        : okAsync(entryNames),
    )
}

export const readMultiAttachmentResponses = (
  form: FormWithFields,
  responses: ParsedClearFormFieldResponse[],
): ResultAsync<ParsedClearFormFieldResponse[], InvalidMultiAttachmentError> => {
  const multiAttachmentFieldIds = getMultiAttachmentFieldIds(form)
  return ResultAsync.combine(
    responses.map(
      (
        response,
      ): ResultAsync<
        ParsedClearFormFieldResponse,
        InvalidMultiAttachmentError
      > => {
        if (response.fieldType !== BasicField.Attachment) {
          return okAsync(response)
        }
        if (
          !multiAttachmentFieldIds.has(response._id) ||
          !isAttachmentResponse(response)
        ) {
          return okAsync(omit(response, 'answerArray'))
        }
        return getMultiAttachmentFilenames(response.content).map(
          (filenames) => ({ ...response, answerArray: filenames }),
        )
      },
    ),
  )
}

export const nameMultiAttachmentResponses = <
  T extends ParsedClearFormFieldResponse,
>(
  form: FormWithFields,
  responses: T[],
): T[] => {
  const multiAttachmentFieldIds = getMultiAttachmentFieldIds(form)
  const zipNames = getMultiAttachmentZipNames(form, responses)
  return responses.map((response) => {
    const zipName = zipNames.get(response._id)
    if (
      !multiAttachmentFieldIds.has(response._id) ||
      !isAttachmentResponse(response) ||
      zipName === undefined
    ) {
      return response
    }
    return { ...response, answer: zipName, filename: zipName }
  })
}

export const readAndNameMultiAttachmentAnswersV4 = <
  T extends { id: string; answer: ParsedClearAttachmentAnswerV4 },
>(
  form: FormWithFields,
  responses: T[],
): ResultAsync<T[], InvalidMultiAttachmentError> => {
  const multiAttachmentFieldIds = getMultiAttachmentFieldIds(form)
  const zipNames = getMultiAttachmentZipNames(form, form.form_fields)
  return ResultAsync.combine(
    responses.map((response): ResultAsync<T, InvalidMultiAttachmentError> => {
      if (!multiAttachmentFieldIds.has(response.id)) {
        return okAsync({
          ...response,
          answer: omit(response.answer, 'filenames'),
        })
      }
      const zipName = zipNames.get(response.id)
      if (zipName === undefined) {
        // A multi-attachment field always has a computed zip name. Fail closed
        // rather than skip validation if that invariant is ever broken.
        return errAsync(new InvalidMultiAttachmentError())
      }
      return getMultiAttachmentFilenames(response.answer.content).map(
        (filenames) => ({
          ...response,
          answer: {
            ...response.answer,
            value: zipName,
            filename: zipName,
            filenames,
          },
        }),
      )
    }),
  )
}
