import { SignatureVectorArray } from '../types'

export const SIGNATURE_STROKE_SIZE = 8
export const SIGNATURE_STROKE_THINNING = 0.5
export const SIGNATURE_STROKE_SMOOTHING = 0.5
export const SIGNATURE_STROKE_STREAMLINE = 0.5

export const SIGNATURE_OUTPUT_PADDING_DEFAULT = 10
export const SIGNATURE_OUTPUT_STROKE_FILL_STYLE = 'black'

export const BOX_HEIGHT_DEFAULT = 1
export const BOX_WIDTH_DEFAULT = 1

export const SIGNATURE_CAPTURED_STRING = 'Signature captured'

// RATIONALE: Allow for larger browser font sizes and responsive
// layouts while rejecting excessive coordinates.
export const SIGNATURE_MAX_X = 2048
export const SIGNATURE_MAX_Y = 512
const SIGNATURE_MIN_COORDINATE = -100

// RATIONALE: Bound synchronous stroke processing while allowing for
// detailed signatures and high-frequency pointer events.
export const SIGNATURE_MAX_STROKES = 500
export const SIGNATURE_MAX_POINTS = 10000

// RATIONALE: Stored signatures can predate the current coordinate limits.
// Enforce the same structural and complexity limits on every render.
export const isSafeToRenderSignature = (
  value: unknown,
): value is SignatureVectorArray => {
  if (!Array.isArray(value) || value.length === 0) return false
  if (value.length > SIGNATURE_MAX_STROKES) return false

  let totalPoints = 0
  for (const stroke of value) {
    if (!Array.isArray(stroke) || stroke.length === 0) return false
    totalPoints += stroke.length
    if (totalPoints > SIGNATURE_MAX_POINTS) return false

    for (const point of stroke) {
      if (!Array.isArray(point) || point.length !== 3) return false
      const [x, y, pressure] = point
      if (
        typeof x !== 'number' ||
        typeof y !== 'number' ||
        typeof pressure !== 'number' ||
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        !Number.isFinite(pressure)
      ) {
        return false
      }
      // Keep subtractions and squared distances finite in the stroke library.
      if (
        Math.abs(x) > Number.MAX_SAFE_INTEGER ||
        Math.abs(y) > Number.MAX_SAFE_INTEGER
      ) {
        return false
      }
      if (pressure < 0 || pressure > 1) return false
    }
  }
  return true
}

export const isValidSignatureVectorArray = (
  value: unknown,
): value is SignatureVectorArray =>
  isSafeToRenderSignature(value) &&
  value.every((stroke) =>
    stroke.every(
      ([x, y]) =>
        x >= SIGNATURE_MIN_COORDINATE &&
        x <= SIGNATURE_MAX_X &&
        y >= SIGNATURE_MIN_COORDINATE &&
        y <= SIGNATURE_MAX_Y,
    ),
  )

/**
 *  converts a vectorArray to a string output
 * @param input - signature vector array
 * @returns JSON stringified vector array
 */
export const convertToSignatureStringOutput = (
  input: SignatureVectorArray,
): string => {
  return JSON.stringify(input)
}

/**
 * converts a vectorArray to a string output
 * @param input - JSON stringified vector array
 * @returns signature vector array
 */
export const convertToSignatureVectorArray = (
  input: string,
): SignatureVectorArray => {
  return JSON.parse(input)
}

type BoundingBox = {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

/**
 * returns a boundingBox containing the inputted signatureArray, removing whitespace around the input
 * @param vectorArray - signature vector array
 * @returns BoundingBox with min/max for X and Y coordinates
 */
export const getBoundingBox = (
  vectorArray: SignatureVectorArray,
): BoundingBox => {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity
  for (const stroke of vectorArray) {
    for (const [x, y] of stroke) {
      if (x < minX) minX = x
      if (y < minY) minY = y
      if (x > maxX) maxX = x
      if (y > maxY) maxY = y
    }
  }
  return { minX, minY, maxX, maxY }
}

export const getSignatureFileName = ({
  fieldId,
  timestamp,
  isSvg = false,
}: {
  fieldId: string
  timestamp?: string // incase we want to add timestamp in the future
  isSvg?: boolean
}): string => {
  const fileName = [
    'Signature_Captured_',
    fieldId,
    timestamp ? `_${timestamp}` : '',
  ].join('')

  const fileExtension = isSvg ? 'svg' : 'png'
  return `${fileName}.${fileExtension}`
}
