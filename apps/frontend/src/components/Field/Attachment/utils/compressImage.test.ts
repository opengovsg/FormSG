import imageCompression from 'browser-image-compression'

import fileArrayBuffer from '~utils/fileArrayBuffer'

import { compressImage } from './compressImage'

vi.mock('browser-image-compression', () => ({
  __esModule: true,
  default: vi.fn(),
}))

const COMPRESSED = [0xff, 0xd8, 0xff, 0xda, 0xff, 0xd9]
const IMAGE_DATA = [0xff, 0xda, 0, 2, 0xff, 0xd9]

const exifSegment = ({
  byteOrder = 'MM',
  directoryOffset = 8,
  orientationType = 3,
  orientation = 6,
} = {}) => {
  const isLittleEndian = byteOrder === 'II'
  const view = new DataView(new ArrayBuffer(36))
  view.setUint16(0, 0xffe1)
  view.setUint16(2, 34)
  view.setUint32(4, 0x45786966)
  view.setUint8(10, byteOrder.charCodeAt(0))
  view.setUint8(11, byteOrder.charCodeAt(1))
  view.setUint16(12, 0x2a, isLittleEndian)
  view.setUint32(14, directoryOffset, isLittleEndian)
  view.setUint16(18, 1, isLittleEndian)
  view.setUint16(20, 0x0112, isLittleEndian)
  view.setUint16(22, orientationType, isLittleEndian)
  view.setUint32(24, 1, isLittleEndian)
  view.setUint16(28, orientation, isLittleEndian)
  return [...new Uint8Array(view.buffer)]
}

const jpeg = (...segments: number[][]) =>
  new File(
    [new Uint8Array([0xff, 0xd8, ...segments.flat(), ...IMAGE_DATA])],
    'photo.jpg',
    { type: 'image/jpeg' },
  )

const compress = async (file: File) => {
  const result = await compressImage(file, 1024)
  return {
    bytes: [...new Uint8Array(await fileArrayBuffer(result))],
    options: vi.mocked(imageCompression).mock.lastCall?.[1],
  }
}

const withExif = (segment: number[]) => [
  ...COMPRESSED.slice(0, 2),
  ...segment,
  ...COMPRESSED.slice(2),
]

beforeEach(() => {
  vi.mocked(imageCompression).mockImplementation(
    async (file) =>
      new File([new Uint8Array(COMPRESSED)], file.name, { type: file.type }),
  )
})

describe('compressImage', () => {
  it.each(['MM', 'II'])(
    'keeps EXIF with byte order %s and marks the rotated photo upright',
    async (byteOrder) => {
      const { bytes, options } = await compress(
        jpeg(exifSegment({ byteOrder })),
      )

      expect(options?.exifOrientation).toBe(6)
      expect(bytes).toEqual(
        withExif(exifSegment({ byteOrder, orientation: 1 })),
      )
    },
  )

  it('finds EXIF after padding bytes and another segment', async () => {
    const { bytes } = await compress(
      jpeg([0xff, 0xe0, 0, 4, 1, 2], [0xff, 0xff], exifSegment()),
    )

    expect(bytes).toEqual(withExif(exifSegment({ orientation: 1 })))
  })

  it.each([
    ['is missing', jpeg()],
    ['points past the end', jpeg(exifSegment({ directoryOffset: 2 ** 31 }))],
    ['has an unknown byte order', jpeg(exifSegment({ byteOrder: '??' }))],
    ['has a wrong orientation type', jpeg(exifSegment({ orientationType: 4 }))],
    ['is in a file cut off early', jpeg().slice(0, 3)],
    ['cannot exist, as the file is not a JPEG', new Blob(['PNG content'])],
  ])('compresses without EXIF when it %s', async (_, content) => {
    const { bytes, options } = await compress(
      new File([content], 'photo.jpg', { type: 'image/jpeg' }),
    )

    expect(bytes).toEqual(COMPRESSED)
    // Without these, the library runs its own EXIF readers, which can hang.
    expect(options?.exifOrientation).toBe(1)
    expect(options).not.toHaveProperty('preserveExif')
  })

  it('gives the library a usable orientation when the photo stores 0', async () => {
    const { options } = await compress(jpeg(exifSegment({ orientation: 0 })))

    expect(options?.exifOrientation).toBe(1)
  })

  it('returns an empty result as empty so the caller can reject it', async () => {
    vi.mocked(imageCompression).mockResolvedValueOnce(new File([], 'photo.jpg'))

    const { bytes } = await compress(jpeg(exifSegment()))

    expect(bytes).toEqual([])
  })

  it('rejects when the library rejects', async () => {
    vi.mocked(imageCompression).mockRejectedValueOnce(new Error('undecodable'))

    await expect(compressImage(jpeg(), 1024)).rejects.toThrow('undecodable')
  })
})
