// The browser build, which is the one that is patched. Node would resolve the
// package to its unpatched CommonJS build.
// @ts-expect-error the package only has types for its main entry
import imageCompression from 'browser-image-compression/dist/browser-image-compression.mjs'
import { describe, expect, it } from 'vitest'

// A JPEG whose EXIF says its details start far past the end of the file.
const corruptExifPhoto = new File(
  [
    new Uint8Array([
      ...[0xff, 0xd8], // JPEG start
      ...[0xff, 0xe1, 0x00, 0x10], // EXIF segment, 16 bytes
      ...[0x45, 0x78, 0x69, 0x66, 0x00, 0x00], // "Exif"
      ...[0x4d, 0x4d, 0x00, 0x2a], // big endian
      ...[0x7f, 0xff, 0xff, 0xf0], // offset of the details
      ...[0xff, 0xda], // image data
    ]),
  ],
  'photo.jpg',
  { type: 'image/jpeg' },
)

describe('browser-image-compression patch', () => {
  it('rejects when it cannot read the orientation', async () => {
    await expect(
      imageCompression.getExifOrientation(corruptExifPhoto),
    ).rejects.toThrow(RangeError)
  })

  it('rejects when it cannot copy the EXIF', async () => {
    await expect(
      imageCompression.copyExifWithoutOrientation(
        corruptExifPhoto,
        new Blob(['compressed']),
      ),
    ).rejects.toThrow(RangeError)
  })
})
