import { BasicField, SignatureVectorArray } from 'formsg-shared/types'
import {
  SIGNATURE_MAX_POINTS,
  SIGNATURE_MAX_STROKES,
} from 'formsg-shared/utils/signature'

import { mapRouteError } from '../../../modules/submission/submission.utils'
import { validateField, validateFieldV4 } from '..'

const field = {
  _id: 'signature',
  title: 'Sign',
  description: '',
  disabled: false,
  fieldType: BasicField.Signature,
  required: false,
} as const
const v3Response = (answerArray: [string, string]) => ({
  ...field,
  question: 'Sign',
  isVisible: true,
  answerArray,
})
const v3 = (encoded: string) =>
  validateField(
    'form',
    field as Parameters<typeof validateField>[1],
    v3Response(['draw', encoded]),
  )
const v4 = (value: unknown) =>
  validateFieldV4({
    formId: 'form',
    formField: field,
    isVisible: true,
    response: { ...field, answer: { type: 'draw', value } },
  } as unknown as Parameters<typeof validateFieldV4>[0])

const widelySeparatedPoints: SignatureVectorArray = [
  [
    [1, 1, 0.5],
    [4096, 4096, 0.5],
  ],
]

describe('signature submission limits', () => {
  it('rejects a stroke that starts on the pad and ends far outside it in V3 and V4', () => {
    const value = widelySeparatedPoints
    for (const result of [v3(JSON.stringify(value)), v4(value)]) {
      expect(result.isErr()).toBe(true)
      expect(mapRouteError(result._unsafeUnwrapErr()).statusCode).toBe(400)
    }
  })

  it.each([
    [-1, 0],
    [2049, 0],
    [0, 513],
  ])('still rejects new answers outside the coordinate limits %#', (x, y) => {
    const value = [[[x, y, 0.5]]]
    expect(v3(JSON.stringify(value)).isErr()).toBe(true)
    expect(v4(value).isErr()).toBe(true)
  })

  it.each(
    [
      null,
      {},
      [],
      [[]],
      [[[0, 0]]],
      [[[0, 0, 0, 0]]],
      [[['1', 0, 0]]],
      [[[0, 0, 1.1]]],
      [[[0, 0, NaN]]],
      [[[Infinity, 0, 1]]],
      Array(SIGNATURE_MAX_STROKES + 1).fill([[0, 0, 0]]),
      [Array(SIGNATURE_MAX_POINTS).fill([0, 0, 0]), [[1, 1, 1]]],
    ].map((value) => ({ value })),
  )('rejects invalid signature %# before rendering', ({ value }) => {
    for (const result of [v3(JSON.stringify(value)), v4(value)]) {
      expect(result.isErr()).toBe(true)
      expect(mapRouteError(result._unsafeUnwrapErr()).statusCode).toBe(400)
    }
  })

  it('allows an unanswered optional V3 signature', () => {
    expect(
      validateField(
        'form',
        field as Parameters<typeof validateField>[1],
        v3Response(['', '']),
      ).isOk(),
    ).toBe(true)
  })

  it('rejects malformed V3 tuples and blank visible required signatures', () => {
    const requiredField = { ...field, required: true } as Parameters<
      typeof validateField
    >[1]
    const blank = v3Response(['', ''])
    expect(validateField('form', requiredField, blank).isErr()).toBe(true)
    expect(
      validateField('form', requiredField, {
        ...blank,
        isVisible: false,
      }).isOk(),
    ).toBe(true)
    expect(v3('').isErr()).toBe(true)
    expect(
      validateField(
        'form',
        requiredField,
        v3Response(['other', '[[[1,1,1]]]']),
      ).isErr(),
    ).toBe(true)
  })

  it('rejects invalid V3 JSON without throwing', () => {
    expect(v3('[').isErr()).toBe(true)
    expect(v3('[[[1e400,0,1]]]').isErr()).toBe(true)
  })

  it('accepts signatures at the coordinate and count limits', () => {
    const value: SignatureVectorArray = [
      [
        [0, 0, 0],
        [2048, 512, 1],
      ],
    ]
    while (value.length < SIGNATURE_MAX_STROKES) value.push([[1, 1, 0.5]])
    while (value[0].length + value.length - 1 < SIGNATURE_MAX_POINTS) {
      value[0].push([2048, 512, 1])
    }
    expect(v3(JSON.stringify(value)).isOk()).toBe(true)
    expect(v4(value).isOk()).toBe(true)
  })
})
