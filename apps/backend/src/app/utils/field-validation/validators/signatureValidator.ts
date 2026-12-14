import { SignatureAnswerV4 } from '@opengovsg/formsg-sdk'
import { BasicField } from 'formsg-shared/types'
import { isValidSignatureVectorArray } from 'formsg-shared/utils/signature'
import { chain, left, right } from 'fp-ts/lib/Either'
import { flow } from 'fp-ts/lib/function'

import { ProcessedSignatureResponse } from 'src/app/modules/submission/submission.types'
import { ISignatureFieldSchema, OmitUnusedValidatorProps } from 'src/types'

import { ParsedClearFormFieldResponseV4 } from '../../../../types/api'
import {
  ResponseValidator,
  ResponseValidatorConstructor,
} from '../../../../types/field/utils/validation'

type SignatureValidator = ResponseValidator<ProcessedSignatureResponse>
type SignatureValidatorConstructor = (
  signatureField: OmitUnusedValidatorProps<ISignatureFieldSchema>,
) => SignatureValidator

// V3 signature: answerArray = [type, encoded] where encoded is a JSON-stringified
// vector array, or ['', ''] when the field was left unanswered.
const makeSignatureAnswerValidator =
  (required: boolean): SignatureValidator =>
  (response) => {
    const [type, encoded] = response.answerArray
    if (response.answerArray.length !== 2) {
      return left('SignatureValidator: invalid answer length')
    }

    if (type === '' && encoded === '') {
      return required && response.isVisible !== false
        ? left(`SignatureValidator:\tsignature is required`)
        : right(response)
    }

    if (type !== 'draw') return left('SignatureValidator: invalid type')

    let parsed: unknown
    try {
      parsed = JSON.parse(encoded)
    } catch {
      return left(`SignatureValidator:\tanswer is not valid JSON`)
    }

    return isValidSignatureVectorArray(parsed)
      ? right(response)
      : left(`SignatureValidator:\tanswer is malformed or out of range`)
  }

export const constructSignatureValidator: SignatureValidatorConstructor = (
  signatureField,
) => makeSignatureAnswerValidator(signatureField.required)

// V4 signature: answer = { value: [number, number, number][][], type: 'draw' }

type SignatureResponseV4 = ParsedClearFormFieldResponseV4 & {
  fieldType: BasicField.Signature
  answer: SignatureAnswerV4
}

const isSignatureResponseV4: ResponseValidator<
  ParsedClearFormFieldResponseV4,
  SignatureResponseV4
> = (response) => {
  if (response.fieldType !== BasicField.Signature) {
    return left(
      `SignatureValidatorV4.fieldTypeMismatch:\tfieldType is not signature`,
    )
  }
  return right(response as SignatureResponseV4)
}

const signatureValueValidatorV4: ResponseValidator<SignatureResponseV4> = (
  response,
) =>
  response.answer?.type === 'draw' &&
  isValidSignatureVectorArray(response.answer.value)
    ? right(response)
    : left(`SignatureValidatorV4:\tanswer is malformed or out of range`)

export const constructSignatureValidatorV4: ResponseValidatorConstructor<
  OmitUnusedValidatorProps<ISignatureFieldSchema>,
  ParsedClearFormFieldResponseV4,
  SignatureResponseV4
> = () => flow(isSignatureResponseV4, chain(signatureValueValidatorV4))
