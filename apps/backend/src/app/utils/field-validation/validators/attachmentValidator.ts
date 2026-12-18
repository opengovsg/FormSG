import { MB } from 'formsg-shared/constants/file'
import { BasicField } from 'formsg-shared/types'
import {
  formatAttachmentAnswerV4,
  getAttachmentFilenames,
} from 'formsg-shared/utils/attachment'
import { isAllowedFileType } from 'formsg-shared/utils/file-validation'
import { chain, left, right } from 'fp-ts/lib/Either'
import { flow } from 'fp-ts/lib/function'

import {
  ParsedClearAttachmentFieldResponseV4,
  ParsedClearFormFieldResponseV4,
} from '../../../../types/api'
import {
  IAttachmentFieldSchema,
  OmitUnusedValidatorProps,
} from '../../../../types/field'
import {
  ResponseValidator,
  ResponseValidatorConstructor,
} from '../../../../types/field/utils/validation'
import { attachmentBytes } from '../../../modules/submission/attachment-content'
import { ProcessedAttachmentResponse } from '../../../modules/submission/submission.types'

type AttachmentValidator = ResponseValidator<ProcessedAttachmentResponse>
type AttachmentValidatorConstructor = (
  attachmentField: OmitUnusedValidatorProps<IAttachmentFieldSchema>,
) => AttachmentValidator

/**
 * Returns a validator to check if answer is empty string.
 */
const attachmentAnswerValidator: AttachmentValidator = (response) => {
  const { answer } = response

  return answer.trim().length === 0
    ? left(`AttachmentValidator:\t Answer is an empty string`)
    : right(response)
}

/**
 * Returns a validator to check if attachment content is empty.
 */
const attachmentContentValidator: AttachmentValidator = (response) => {
  const { content } = response

  return content === undefined
    ? left(`AttachmentValidator:\t No attachment content`)
    : right(response)
}

/**
 * Returns a validation function to check if
 * attachment size is within the specified limit.
 */
const makeAttachmentSizeValidator: AttachmentValidatorConstructor =
  (attachmentField) => (response) => {
    const { attachmentSize } = attachmentField
    const byteSizeLimit = parseInt(attachmentSize) * MB

    // Check if the attachment content is empty
    const size = attachmentBytes(response.content)
    if (size === 0) {
      return left(`AttachmentValidator:\t File is empty.`)
    }

    return size <= byteSizeLimit
      ? right(response)
      : left(`AttachmentValidator:\t File size more than limit`)
  }

// Only multi-file fields read the name list, so a list sent for a single file is ignored.
const hasAllowedFileTypes = (
  field: OmitUnusedValidatorProps<IAttachmentFieldSchema>,
  filename: string,
  filenames?: string[],
) =>
  (field.allowMultiple && filenames ? filenames : [filename]).every((name) =>
    isAllowedFileType(name, field.allowedFileTypes),
  )

const makeAttachmentFileTypeValidator: AttachmentValidatorConstructor =
  (attachmentField) => (response) =>
    hasAllowedFileTypes(
      attachmentField,
      response.filename,
      'answerArray' in response && Array.isArray(response.answerArray)
        ? response.answerArray
        : undefined,
    )
      ? right(response)
      : left(`AttachmentValidator:\t File type not allowed`)

/**
 * Returns a validation function for an attachment field when called.
 */
export const constructAttachmentValidator: AttachmentValidatorConstructor = (
  attachmentField,
) =>
  flow(
    attachmentAnswerValidator,
    chain(attachmentContentValidator),
    chain(makeAttachmentSizeValidator(attachmentField)),
    chain(makeAttachmentFileTypeValidator(attachmentField)),
  )

// V4
// V4 attachment: answer = { value: string (filename), hasBeenScanned: boolean, md5Hash? }
// or, for several files, { [fileId]: { order, value: { filename, hasBeenScanned, md5Hash? } } }
// Plus content: Buffer and filename: string injected by the server (ParsedClearAttachmentFieldResponseV4)

const isParsedClearAttachmentResponseV4: ResponseValidator<
  ParsedClearFormFieldResponseV4,
  ParsedClearAttachmentFieldResponseV4
> = (response) => {
  if (response.fieldType !== BasicField.Attachment) {
    return left(
      `AttachmentValidatorV4.fieldTypeMismatch:\tfield type is not attachment`,
    )
  }
  return right(response as ParsedClearAttachmentFieldResponseV4)
}

const attachmentAnswerNotEmptyValidatorV4: ResponseValidator<
  ParsedClearAttachmentFieldResponseV4
> = (response) => {
  return formatAttachmentAnswerV4(response.answer).trim().length === 0
    ? left(`AttachmentValidatorV4:\t Answer is an empty string`)
    : right(response)
}

const attachmentContentDefinedValidatorV4: ResponseValidator<
  ParsedClearAttachmentFieldResponseV4
> = (response) => {
  const { content } = response.answer

  return content === undefined
    ? left(`AttachmentValidatorV4:\t No attachment content`)
    : right(response)
}

const makeAttachmentSizeValidatorV4: ResponseValidatorConstructor<
  OmitUnusedValidatorProps<IAttachmentFieldSchema>,
  ParsedClearAttachmentFieldResponseV4
> = (attachmentField) => (response) => {
  const { attachmentSize } = attachmentField
  const byteSizeLimit = parseInt(attachmentSize) * MB

  const { content } = response.answer

  const size = attachmentBytes(content)
  if (size === 0) {
    return left(`AttachmentValidatorV4:\t File is empty.`)
  }

  return size <= byteSizeLimit
    ? right(response)
    : left(`AttachmentValidatorV4:\t File size more than limit`)
}

const makeAttachmentFileTypeValidatorV4: ResponseValidatorConstructor<
  OmitUnusedValidatorProps<IAttachmentFieldSchema>,
  ParsedClearAttachmentFieldResponseV4
> = (attachmentField) => (response) =>
  hasAllowedFileTypes(
    attachmentField,
    response.answer.filename,
    getAttachmentFilenames(response.answer),
  )
    ? right(response)
    : left(`AttachmentValidatorV4:\t File type not allowed`)

export const constructAttachmentFieldValidatorV4: ResponseValidatorConstructor<
  OmitUnusedValidatorProps<IAttachmentFieldSchema>,
  ParsedClearFormFieldResponseV4,
  ParsedClearAttachmentFieldResponseV4
> = (attachmentField) =>
  flow(
    isParsedClearAttachmentResponseV4,
    chain(attachmentAnswerNotEmptyValidatorV4),
    chain(attachmentContentDefinedValidatorV4),
    chain(makeAttachmentSizeValidatorV4(attachmentField)),
    chain(makeAttachmentFileTypeValidatorV4(attachmentField)),
  )
