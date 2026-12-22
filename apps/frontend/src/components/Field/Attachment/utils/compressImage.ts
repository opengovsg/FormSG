import imageCompression from 'browser-image-compression'

import { MB } from 'formsg-shared/constants/file'

import fileArrayBuffer from '~utils/fileArrayBuffer'

const JPEG_START = 0xffd8
const APP1_MARKER = 0xe1
const IMAGE_DATA_MARKER = 0xda
const EXIF_HEADER = 0x45786966
const ORIENTATION_TAG = 0x0112
const SHORT_TYPE = 3
const UPRIGHT = 1
// EXIF comes before the image data, in a segment of at most 64 KB.
const MAX_HEADER_BYTES = 256 * 1024

interface JpegExif {
  orientation: number
  /** EXIF segment, marked upright because compression rotates the pixels. */
  segment: ArrayBuffer
}

/** Throws a RangeError if an offset in the file points past the end. */
const parseJpegExif = (buffer: ArrayBuffer): JpegExif | undefined => {
  const view = new DataView(buffer)
  if (view.getUint16(0) !== JPEG_START) return

  let offset = 2
  while (view.getUint8(offset) === 0xff) {
    const marker = view.getUint8(offset + 1)
    if (marker === 0xff) {
      // JPEG allows padding bytes before a marker.
      offset += 1
      continue
    }
    if (marker === IMAGE_DATA_MARKER) return
    const end = offset + 2 + view.getUint16(offset + 2)
    if (marker !== APP1_MARKER || view.getUint32(offset + 4) !== EXIF_HEADER) {
      offset = end
      continue
    }

    const tiff = offset + 10
    const byteOrder = view.getUint16(tiff)
    const isLittleEndian = byteOrder === 0x4949
    if (!isLittleEndian && byteOrder !== 0x4d4d) return

    let orientation = UPRIGHT
    const directory = tiff + view.getUint32(tiff + 4, isLittleEndian)
    const tagCount = view.getUint16(directory, isLittleEndian)
    for (let i = 0; i < tagCount; i++) {
      const tag = directory + 2 + i * 12
      if (view.getUint16(tag, isLittleEndian) !== ORIENTATION_TAG) continue
      if (view.getUint16(tag + 2, isLittleEndian) !== SHORT_TYPE) return
      orientation = view.getUint16(tag + 8, isLittleEndian)
      view.setUint16(tag + 8, UPRIGHT, isLittleEndian)
      break
    }
    return { orientation, segment: buffer.slice(offset, end) }
  }
}

const readJpegExif = async (file: File): Promise<JpegExif | undefined> => {
  try {
    return parseJpegExif(await fileArrayBuffer(file.slice(0, MAX_HEADER_BYTES)))
  } catch {
    // A photo is still usable without its metadata.
    return undefined
  }
}

/**
 * Compresses an image and keeps its EXIF metadata when that is readable.
 *
 * The library's own EXIF readers never settle on some JPEGs, and reject others
 * that browsers can display. Passing `exifOrientation` and leaving out
 * `preserveExif` keeps both readers from running.
 */
export const compressImage = async (
  file: File,
  maxSize: number,
): Promise<Blob> => {
  const exif = file.type === 'image/jpeg' ? await readJpegExif(file) : undefined
  const compressed = await imageCompression(file, {
    maxSizeMB: maxSize / MB,
    maxWidthOrHeight: 1440,
    initialQuality: 0.8,
    useWebWorker: false,
    // The library treats 0 as missing.
    exifOrientation: exif?.orientation || UPRIGHT,
  })
  if (!exif || !compressed.size) return compressed
  return new Blob([compressed.slice(0, 2), exif.segment, compressed.slice(2)], {
    type: compressed.type,
  })
}
