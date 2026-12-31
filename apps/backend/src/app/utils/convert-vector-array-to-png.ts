import { CanvasRenderingContext2D, createCanvas } from 'canvas'
import { SignatureVectorArray } from 'formsg-shared/types'
import {
  BOX_HEIGHT_DEFAULT,
  BOX_WIDTH_DEFAULT,
  getBoundingBox,
  isSafeToRenderSignature,
  SIGNATURE_OUTPUT_PADDING_DEFAULT,
  SIGNATURE_OUTPUT_STROKE_FILL_STYLE,
  SIGNATURE_STROKE_SIZE,
  SIGNATURE_STROKE_SMOOTHING,
  SIGNATURE_STROKE_STREAMLINE,
  SIGNATURE_STROKE_THINNING,
} from 'formsg-shared/utils/signature'
import getStroke from 'perfect-freehand'

// RATIONALE: Preserve sharpness at the email PDF's 300px display width
// while limiting raw RGBA pixel data to 2 MiB per signature
// (1024 × 512 pixels × 4 bytes per pixel = 2,097,152 bytes = 2 MiB).
const SIGNATURE_PNG_MAX_WIDTH = 1024
const SIGNATURE_PNG_MAX_HEIGHT = 512

export const convertToSignaturePngBuffer = (
  vectorArray: SignatureVectorArray,
  padding = SIGNATURE_OUTPUT_PADDING_DEFAULT,
): Buffer => {
  // Rendering also runs on historical answers that bypass new submission rules.
  if (!isSafeToRenderSignature(vectorArray)) {
    return Buffer.alloc(0)
  }

  if (!Number.isFinite(padding) || padding < 0) return Buffer.alloc(0)

  // Calculate bounding box
  const { minX, minY, maxX, maxY } = getBoundingBox(vectorArray)
  const boxWidth = maxX - minX || BOX_WIDTH_DEFAULT
  const boxHeight = maxY - minY || BOX_HEIGHT_DEFAULT

  // default dpr to 3 for overall sharpness
  const dpr = 3
  const rawWidth = boxWidth + 2 * padding
  const rawHeight = boxHeight + 2 * padding

  if (!Number.isFinite(rawWidth) || !Number.isFinite(rawHeight)) {
    return Buffer.alloc(0)
  }

  const scale = Math.min(
    dpr,
    SIGNATURE_PNG_MAX_WIDTH / rawWidth,
    SIGNATURE_PNG_MAX_HEIGHT / rawHeight,
  )
  const canvasWidth = Math.max(1, Math.round(rawWidth * scale))
  const canvasHeight = Math.max(1, Math.round(rawHeight * scale))

  const canvas = createCanvas(canvasWidth, canvasHeight)
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)

  ctx.scale(scale, scale)

  // Draw strokes
  for (const stroke of vectorArray) {
    if (stroke.length === 0) continue
    const normalizedStroke = stroke.map(([x, y, pressure]) => [
      x - minX + padding,
      y - minY + padding,
      pressure,
    ])
    const pathData = getStroke(normalizedStroke, {
      size: SIGNATURE_STROKE_SIZE,
      thinning: SIGNATURE_STROKE_THINNING,
      smoothing: SIGNATURE_STROKE_SMOOTHING,
      streamline: SIGNATURE_STROKE_STREAMLINE,
    })

    ctx.fillStyle = SIGNATURE_OUTPUT_STROKE_FILL_STYLE
    drawStroke(ctx, pathData)
  }

  // Return PNG buffer
  return canvas.toBuffer('image/png')
}

const drawStroke = (ctx: CanvasRenderingContext2D, stroke: number[][]) => {
  if (!stroke.length) return
  ctx.beginPath()
  ctx.moveTo(stroke[0][0], stroke[0][1])
  for (let i = 1; i < stroke.length; i++) {
    ctx.lineTo(stroke[i][0], stroke[i][1])
  }
  ctx.closePath()
  ctx.fill()
}

export const convertToSignaturePngDataUri = (
  vectorArray: SignatureVectorArray,
): string => {
  const pngBuffer: Buffer = convertToSignaturePngBuffer(vectorArray)

  if (!pngBuffer.length) return ''
  const base64 = pngBuffer.toString('base64')
  return `data:image/png;base64,${base64}`
}
