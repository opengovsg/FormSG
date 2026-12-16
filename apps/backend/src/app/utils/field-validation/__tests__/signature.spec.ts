import { createCanvas, Image } from 'canvas'
import {
  BasicField,
  FormAuthType,
  SignatureVectorArray,
} from 'formsg-shared/types'
import {
  SIGNATURE_MAX_POINTS,
  SIGNATURE_MAX_STROKES,
} from 'formsg-shared/utils/signature'

import { SubmissionEmailObj } from '../../../modules/submission/email-submission/email-submission.util'
import { getResponsesDataFromMrfResponses } from '../../../modules/submission/multirespondent-submission/multirespondent-submission.utils'
import { mapRouteError } from '../../../modules/submission/submission.utils'
import * as png from '../../convert-vector-array-to-png'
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
    [800, 150, 1024, 212],
    [1200, 200, 1024, 185],
    [1500, 300, 1024, 216],
    [300, 1500, 108, 512],
  ])(
    'scales a %i × %i stored signature in the MRF PDF',
    (x, y, width, height) => {
      const value: SignatureVectorArray = [
        [
          [0, 0, 0.5],
          [x, y, 0.5],
        ],
      ]
      const [result] = getResponsesDataFromMrfResponses({
        formFields: [field],
        responses: {
          [field._id]: {
            fieldType: BasicField.Signature,
            question: field.title,
            answer: { type: 'draw', value },
            provenance: {},
          },
        },
        keepV4ResponseFormat: false,
      })
      expect(result.answer).toMatch(/^data:image\/png;base64,/)
      const buffer = Buffer.from((result.answer ?? '').split(',')[1], 'base64')
      const image = new Image()
      image.src = buffer
      expect([image.width, image.height]).toEqual([width, height])

      // A valid PNG with only the white background would lose the signature.
      const ctx = createCanvas(width, height).getContext('2d')
      ctx.drawImage(image, 0, 0)
      const pixels = ctx.getImageData(0, 0, width, height).data
      expect(pixels.some((channel) => channel < 128)).toBe(true)
    },
  )

  it('accepts touch strokes beyond the top and left edges without cropping the PDF', () => {
    const value: SignatureVectorArray = [
      [
        [40, 10, 0.5],
        [25, -4, 0.5],
        [-100, -100, 0.5],
      ],
    ]
    expect(v3(JSON.stringify(value)).isOk()).toBe(true)
    expect(v4(value).isOk()).toBe(true)
    const translated: SignatureVectorArray = value.map((stroke) =>
      stroke.map(([x, y, pressure]) => [x + 100, y + 100, pressure]),
    )
    expect(png.convertToSignaturePngBuffer(value)).toEqual(
      png.convertToSignaturePngBuffer(translated),
    )
  })

  it.each([
    [-101, 0],
    [0, -101],
    [2049, 0],
    [0, 513],
  ])('still rejects new answers outside the coordinate limits %#', (x, y) => {
    const value = [[[x, y, 0.5]]]
    expect(v3(JSON.stringify(value)).isErr()).toBe(true)
    expect(v4(value).isErr()).toBe(true)
  })

  it('scales widely separated points within the canvas cap', () => {
    const buffer = png.convertToSignaturePngBuffer(widelySeparatedPoints)
    expect(buffer.readUInt32BE(16)).toBe(512)
    expect(buffer.readUInt32BE(20)).toBe(512)
  })

  it('rejects unsafe coordinate magnitudes before allocating a canvas', () => {
    const canvas = jest.requireActual<typeof import('canvas')>('canvas')
    const createCanvas = jest
      .spyOn(canvas, 'createCanvas')
      .mockImplementation(() => {
        throw new Error('Unexpected canvas allocation')
      })
    try {
      expect(
        png.convertToSignaturePngBuffer([
          [
            [0, 0, 0.5],
            [Number.MAX_VALUE, Number.MAX_VALUE, 0.5],
          ],
        ]),
      ).toHaveLength(0)
      expect(createCanvas).not.toHaveBeenCalled()
    } finally {
      createCanvas.mockRestore()
    }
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
    expect(
      png.convertToSignaturePngBuffer(value as SignatureVectorArray),
    ).toHaveLength(0)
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

  it.each([-1, NaN, Infinity, Number.MAX_VALUE])(
    'returns an empty buffer for invalid or overflowing padding %p',
    (padding) => {
      expect(png.convertToSignaturePngBuffer([[[1, 1, 0.5]]], padding)).toEqual(
        Buffer.alloc(0),
      )
    },
  )

  it('accepts the coordinate boundaries and caps the actual PNG dimensions', () => {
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
    for (const padding of [0, 10, 1000]) {
      const buffer = png.convertToSignaturePngBuffer(value, padding)
      expect(buffer.readUInt32BE(16)).toBeLessThanOrEqual(1024)
      expect(buffer.readUInt32BE(20)).toBeLessThanOrEqual(512)
    }
  })

  it('renders once for PDF and skips both plain email and JSON collation', () => {
    const render = jest.spyOn(png, 'convertToSignaturePngDataUri')
    const responses = [v3Response(['draw', '[[[1,1,0.5]]]'])]
    for (const isPdfRequired of [false, true]) {
      const email = new SubmissionEmailObj(
        responses,
        new Set(),
        FormAuthType.NIL,
        { isPdfRequired },
      )
      expect(email.dataCollationData[0].answer).toBe('Signature captured')
      expect(email.formData[0].answerTemplate).toEqual(['Signature captured'])
      expect(render).toHaveBeenCalledTimes(isPdfRequired ? 1 : 0)
    }
    render.mockRestore()
  })
})
