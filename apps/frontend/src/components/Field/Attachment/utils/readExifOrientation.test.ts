import { readExifOrientation } from './readExifOrientation'

const exifSegment = ({ byteOrder = 'MM', tagsOffset = 8 } = {}) => {
  const isLittleEndian = byteOrder === 'II'
  const view = new DataView(new ArrayBuffer(36))
  view.setUint16(0, 0xffe1)
  view.setUint16(2, 34)
  view.setUint32(4, 0x45786966) // "Exif"
  view.setUint8(10, byteOrder.charCodeAt(0))
  view.setUint8(11, byteOrder.charCodeAt(1))
  view.setUint16(12, 0x2a, isLittleEndian)
  view.setUint32(14, tagsOffset, isLittleEndian)
  view.setUint16(18, 1, isLittleEndian)
  view.setUint16(20, 0x0112, isLittleEndian) // orientation
  view.setUint16(22, 3, isLittleEndian)
  view.setUint32(24, 1, isLittleEndian)
  view.setUint16(28, 6, isLittleEndian)
  return [...new Uint8Array(view.buffer)]
}

const photo = (...bytes: number[][]) =>
  new File([new Uint8Array(bytes.flat())], 'photo.jpg', { type: 'image/jpeg' })

const START = [0xff, 0xd8]
const COMMENT = [0xff, 0xfe, 0, 4, 1, 2]
const IMAGE_DATA = [0xff, 0xda, 0, 2, 0xff, 0xd9]

describe('readExifOrientation', () => {
  it.each([
    ['big-endian EXIF', photo(START, exifSegment(), IMAGE_DATA), 6],
    [
      'little-endian EXIF',
      photo(START, exifSegment({ byteOrder: 'II' }), IMAGE_DATA),
      6,
    ],
    [
      'EXIF after another segment',
      photo(START, COMMENT, exifSegment(), IMAGE_DATA),
      6,
    ],
    ['no EXIF', photo(START, COMMENT, IMAGE_DATA), -1],
    ['PNG content', photo([0x89, 0x50, 0x4e, 0x47]), -1],
  ])('reads %s', async (_, file, orientation) => {
    await expect(readExifOrientation(file)).resolves.toBe(orientation)
  })

  it.each([
    [
      'EXIF that points past the end of the file',
      photo(START, exifSegment({ tagsOffset: 0x7ffffff0 }), IMAGE_DATA),
    ],
    [
      'padding that the library misreads as a segment',
      photo(START, [0xff, 0xff, 0xff], exifSegment(), IMAGE_DATA),
    ],
    ['a file that ends before the image data', photo(START, COMMENT)],
  ])('rejects %s', async (_, file) => {
    await expect(readExifOrientation(file)).rejects.toThrow(RangeError)
  })

  it('skips files that the library does not copy EXIF for', async () => {
    const jpegNamedPng = new File(
      [new Uint8Array([...START, 0xff, 0xff, 0xff, ...IMAGE_DATA])],
      'photo.png',
      { type: 'image/png' },
    )
    await expect(readExifOrientation(jpegNamedPng)).resolves.toBe(-1)
  })
})
