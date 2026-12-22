import fileArrayBuffer from '~utils/fileArrayBuffer'

const JPEG_START = 0xffd8
const IMAGE_DATA = 0xffda
const APP1 = 0xffe1
const EXIF = 0x45786966 // "Exif"
const LITTLE_ENDIAN = 0x4949
const ORIENTATION = 0x0112
const NO_ORIENTATION = -1 // what browser-image-compression uses

/**
 * Reads a photo's EXIF orientation, and rejects if browser-image-compression
 * would hang on its EXIF.
 *
 * The library reads EXIF in FileReader callbacks, where a read past the end of
 * the file throws an error that nothing catches, so compression never settles.
 * Passing it the orientation skips its first reader. This function makes the
 * same reads as its second, which only runs for image/jpeg, so the error becomes
 * a rejection here. All other problems are left for the library to report.
 */
export const readExifOrientation = async (file: File): Promise<number> => {
  if (file.type !== 'image/jpeg') return NO_ORIENTATION
  const view = new DataView(await fileArrayBuffer(file))
  if (view.getUint16(0) !== JPEG_START) return NO_ORIENTATION

  let segment = 2
  for (;;) {
    const marker = view.getUint16(segment)
    if (marker === IMAGE_DATA) return NO_ORIENTATION
    const size = view.getUint16(segment + 2)
    if (marker === APP1 && view.getUint32(segment + 4) === EXIF) break
    segment += 2 + size
  }

  const tiff = segment + 10
  const isLittleEndian = view.getUint16(tiff) === LITTLE_ENDIAN
  const tags = tiff + view.getUint32(tiff + 4, isLittleEndian)
  const tagCount = view.getUint16(tags, isLittleEndian)
  for (let i = 0; i < tagCount; i++) {
    const tag = tags + 2 + i * 12
    if (view.getUint16(tag, isLittleEndian) === ORIENTATION) {
      return view.getUint16(tag + 8, isLittleEndian) || NO_ORIENTATION
    }
  }
  return NO_ORIENTATION
}
