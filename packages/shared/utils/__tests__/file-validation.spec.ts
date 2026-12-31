import JSZip from 'jszip'

import fs from 'fs'
import path from 'path'

import {
  createZipBudget,
  getFileExtension,
  getInvalidFileExtensionsInZip,
  isAllowedFileType,
  isInvalidFileExtension,
  MAX_ZIP_ENTRY_COUNT,
  MAX_ZIP_UNZIPPED_BYTES,
  MAX_ZIP_NESTING_DEPTH,
  validateAllowedFileTypes,
} from '../file-validation'

const RESOURCES = path.join(__dirname, '../../../../__tests__/resources')

describe('File validation utils', () => {
  describe('getFileExtension', () => {
    it('should handle file name with extension', () => {
      const actual = getFileExtension('image.JPG')
      expect(actual).toEqual('.jpg')
    })

    it('should handle file name with no extension', async () => {
      const actual = getFileExtension('image-no-extension')
      expect(actual).toEqual('')
    })

    it('should handle file name with multiple periods', async () => {
      const actual = getFileExtension('file.a.txt')
      expect(actual).toEqual('.txt')
    })

    it('should handle file name with consecutive periodsa', async () => {
      const actual = getFileExtension('file....a.zip')
      expect(actual).toEqual('.zip')
    })
  })

  describe('isInvalidFileExtension', () => {
    it('should return false when given valid extension', () => {
      const actual = isInvalidFileExtension('.jpg')
      expect(actual).toEqual(false)
    })

    it('should return true when given invalid extension', () => {
      const actual = isInvalidFileExtension('.invalid')
      expect(actual).toEqual(true)
    })

    it('should return false when given valid extension that is mixed case', () => {
      const actual = isInvalidFileExtension('.jPG')
      expect(actual).toEqual(false)
    })

    it('should return true when given invalid extension that is mixed case', () => {
      const actual = isInvalidFileExtension('.sPoNgEbOb')
      expect(actual).toEqual(true)
    })
  })

  describe('validateAllowedFileTypes', () => {
    it('should allow an empty list and a list of valid extensions', () => {
      expect(validateAllowedFileTypes([])).toEqual(true)
      expect(validateAllowedFileTypes(['.pdf', '.docx'])).toEqual(true)
    })

    it('should reject invalid, untidied or repeated extensions', () => {
      expect(validateAllowedFileTypes(['.pfd'])).toEqual(false)
      expect(validateAllowedFileTypes(['.PDF'])).toEqual(false)
      expect(validateAllowedFileTypes(['.pdf', '.pdf'])).toEqual(false)
    })
  })

  describe('isAllowedFileType', () => {
    it('should allow every file when no file types are given', () => {
      expect(isAllowedFileType('photo.jpg')).toEqual(true)
      expect(isAllowedFileType('photo.jpg', [])).toEqual(true)
    })

    it('should allow only the given file types, in any case', () => {
      expect(isAllowedFileType('Report.PDF', ['.pdf'])).toEqual(true)
      expect(isAllowedFileType('photo.jpg', ['.pdf'])).toEqual(false)
      expect(isAllowedFileType('no-extension', ['.pdf'])).toEqual(false)
      expect(isAllowedFileType('evil.exe\u0000.pdf', ['.pdf'])).toEqual(false)
    })
  })

  describe('getInvalidFileExtensionsInZip', () => {
    it('should return empty array when there is only valid files', async () => {
      const file = fs.readFileSync(path.join(RESOURCES, 'onlyvalid.zip'))
      const actual = await getInvalidFileExtensionsInZip(
        file,
        createZipBudget(),
      )
      expect(actual).toEqual([])
    })

    it('should return invalid extensions when zipped files are all invalid file extensions', async () => {
      const file = fs.readFileSync(path.join(RESOURCES, 'onlyinvalid.zip'))
      const actual = await getInvalidFileExtensionsInZip(
        file,
        createZipBudget(),
      )
      expect(actual).toEqual(['.a', '.abc', '.py'])
    })

    it('should return only invalid extensions when zip has some valid file extensions', async () => {
      const file = fs.readFileSync(path.join(RESOURCES, 'invalidandvalid.zip'))
      const actual = await getInvalidFileExtensionsInZip(
        file,
        createZipBudget(),
      )
      expect(actual).toEqual(['.a', '.oo'])
    })

    it('should exclude repeated invalid extensions', async () => {
      const file = fs.readFileSync(path.join(RESOURCES, 'repeated.zip'))
      const actual = await getInvalidFileExtensionsInZip(
        file,
        createZipBudget(),
      )
      expect(actual).toEqual(['.a'])
    })

    it('should exclude folders', async () => {
      const file = fs.readFileSync(path.join(RESOURCES, 'folder.zip'))
      const actual = await getInvalidFileExtensionsInZip(
        file,
        createZipBudget(),
      )
      expect(actual).toEqual([])
    })

    it('should include invalid extensions in nested zip files', async () => {
      const file = fs.readFileSync(path.join(RESOURCES, 'nestedInvalid.zip'))
      const actual = await getInvalidFileExtensionsInZip(
        file,
        createZipBudget(),
      )
      expect(actual).toEqual(['.a', '.oo'])
    })

    const nestZip = async (depth: number): Promise<Buffer> => {
      let inner = await new JSZip()
        .file('leaf.txt', 'leaf')
        .generateAsync({ type: 'nodebuffer' })
      for (let i = 0; i < depth; i++) {
        inner = await new JSZip()
          .file(`level-${i}.ZiP`, inner)
          .generateAsync({ type: 'nodebuffer' })
      }
      return inner
    }

    it('should resolve a zip nested within the allowed depth', async () => {
      const file = await nestZip(MAX_ZIP_NESTING_DEPTH - 1)
      await expect(
        getInvalidFileExtensionsInZip(file, createZipBudget()),
      ).resolves.toEqual([])
    })

    it('should reject a zip nested beyond the allowed depth', async () => {
      const file = await nestZip(MAX_ZIP_NESTING_DEPTH + 1)
      await expect(
        getInvalidFileExtensionsInZip(file, createZipBudget()),
      ).rejects.toThrow()
    })

    it('should reject a zip with more entries than allowed', async () => {
      const zip = new JSZip()
      for (let i = 0; i < MAX_ZIP_ENTRY_COUNT + 1; i++) {
        zip.file(`file-${i}.txt`, 'x')
      }
      const file = await zip.generateAsync({ type: 'nodebuffer' })
      await expect(
        getInvalidFileExtensionsInZip(file, createZipBudget()),
      ).rejects.toThrow()
    })

    it('should accept a zip with exactly as many entries as allowed', async () => {
      const zip = new JSZip()
      for (let i = 0; i < MAX_ZIP_ENTRY_COUNT; i++) {
        zip.file(`file-${i}.txt`, 'x')
      }
      const file = await zip.generateAsync({ type: 'nodebuffer' })
      await expect(
        getInvalidFileExtensionsInZip(file, createZipBudget()),
      ).resolves.toEqual([])
    })

    const u16 = (n: number) => [n & 0xff, (n >> 8) & 0xff]
    const u32 = (n: number) => [...u16(n & 0xffff), ...u16(n >>> 16)]
    const localHeader = Buffer.from([
      ...u32(0x04034b50),
      ...u16(20),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u32(0),
      ...u32(0),
      ...u32(0),
      ...u16(0),
      ...u16(0),
    ])
    const centralRecord = Buffer.from([
      ...u32(0x02014b50),
      ...u16(20),
      ...u16(20),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u32(0),
      ...u32(0),
      ...u32(0),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u32(0),
      ...u32(0),
    ])
    const endOfCentralDirectory = (
      declaredEntries: number,
      cdSize: number,
      cdOffset: number,
    ) =>
      Buffer.from([
        ...u32(0x06054b50),
        ...u16(0),
        ...u16(0),
        ...u16(declaredEntries),
        ...u16(declaredEntries),
        ...u32(cdSize),
        ...u32(cdOffset),
        ...u16(0),
      ])
    const craftZip = (records: number, declaredEntries = records) =>
      Buffer.concat([
        localHeader,
        ...Array.from({ length: records }, () => centralRecord),
        endOfCentralDirectory(
          declaredEntries,
          centralRecord.length * records,
          localHeader.length,
        ),
      ])

    it('should reject a central directory with too many records before parsing it', async () => {
      const loadAsync = jest.spyOn(JSZip, 'loadAsync')
      const file = craftZip(MAX_ZIP_ENTRY_COUNT * 5)

      await expect(
        getInvalidFileExtensionsInZip(file, createZipBudget()),
      ).rejects.toThrow('Zip file has too many entries')
      expect(loadAsync).not.toHaveBeenCalled()
      loadAsync.mockRestore()
    })

    it('should count the records physically present, not the declared total', async () => {
      const loadAsync = jest.spyOn(JSZip, 'loadAsync')
      const file = craftZip(MAX_ZIP_ENTRY_COUNT * 5, 1)

      await expect(
        getInvalidFileExtensionsInZip(file, createZipBudget()),
      ).rejects.toThrow('Zip file has too many entries')
      expect(loadAsync).not.toHaveBeenCalled()
      loadAsync.mockRestore()
    })

    it('should reject a nested zip whose central directory has too many records', async () => {
      const loadAsync = jest.spyOn(JSZip, 'loadAsync')
      const file = await new JSZip()
        .file('inner.zip', craftZip(MAX_ZIP_ENTRY_COUNT * 5), {
          compression: 'DEFLATE',
        })
        .generateAsync({ type: 'nodebuffer' })

      await expect(
        getInvalidFileExtensionsInZip(file, createZipBudget()),
      ).rejects.toThrow('Zip file has too many entries')
      expect(loadAsync).toHaveBeenCalledTimes(1)
      loadAsync.mockRestore()
    })

    it('should reject zip64 markers before parsing', async () => {
      const loadAsync = jest.spyOn(JSZip, 'loadAsync')
      const file = Buffer.concat([
        localHeader,
        centralRecord,
        endOfCentralDirectory(0xffff, centralRecord.length, localHeader.length),
      ])

      await expect(
        getInvalidFileExtensionsInZip(file, createZipBudget()),
      ).rejects.toThrow('Zip64 files are not supported')
      expect(loadAsync).not.toHaveBeenCalled()
      loadAsync.mockRestore()
    })

    it('should reject a file without an end of central directory record', async () => {
      await expect(
        getInvalidFileExtensionsInZip(Buffer.from('broken'), createZipBudget()),
      ).rejects.toThrow('Zip file has no end of central directory record')
    })

    it('should reject a central directory that does not end at the end record', async () => {
      const file = Buffer.concat([
        localHeader,
        centralRecord,
        endOfCentralDirectory(1, centralRecord.length, 0),
      ])

      await expect(
        getInvalidFileExtensionsInZip(file, createZipBudget()),
      ).rejects.toThrow('Zip file central directory is malformed')
    })

    it('should accept a small crafted zip with a matching central directory', async () => {
      await expect(
        getInvalidFileExtensionsInZip(craftZip(1), createZipBudget()),
      ).resolves.toEqual([])
    })

    it('should not leave an unhandled rejection when a nested zip precedes the entry limit', async () => {
      const unhandled = jest.fn()
      process.on('unhandledRejection', unhandled)
      const zip = new JSZip()
      zip.file('nested.zip', await nestZip(MAX_ZIP_NESTING_DEPTH + 1))
      for (let i = 0; i < MAX_ZIP_ENTRY_COUNT; i++) {
        zip.file(`file-${i}.txt`, 'x')
      }
      const file = await zip.generateAsync({ type: 'nodebuffer' })

      await expect(
        getInvalidFileExtensionsInZip(file, createZipBudget()),
      ).rejects.toThrow()
      await new Promise((resolve) => setTimeout(resolve, 100))

      process.off('unhandledRejection', unhandled)
      expect(unhandled).not.toHaveBeenCalled()
    })
    const zipOfZeros = (unzippedBytes: number): Promise<Buffer> =>
      new JSZip()
        .file('zeros.dat', Buffer.alloc(unzippedBytes), {
          compression: 'STORE',
        })
        .generateAsync({ type: 'nodebuffer' })

    it('should reject a nested zip that unzips past the size limit', async () => {
      const zip = new JSZip().file(
        'bomb.zip',
        await zipOfZeros(MAX_ZIP_UNZIPPED_BYTES + 1024 * 1024),
        { compression: 'DEFLATE' },
      )
      const file = await zip.generateAsync({ type: 'nodebuffer' })

      await expect(
        getInvalidFileExtensionsInZip(file, createZipBudget()),
      ).rejects.toThrow('Zip file is too large when unzipped')
    })

    it('should reject when nested zips together unzip past the size limit', async () => {
      const nested = await zipOfZeros(MAX_ZIP_UNZIPPED_BYTES * 0.6)
      const zip = new JSZip()
        .file('a.zip', nested, { compression: 'DEFLATE' })
        .file('b.zip', nested, { compression: 'DEFLATE' })
      const file = await zip.generateAsync({ type: 'nodebuffer' })

      await expect(
        getInvalidFileExtensionsInZip(file, createZipBudget()),
      ).rejects.toThrow('Zip file is too large when unzipped')
    })

    it('should reject when zips sharing a budget together unzip past the size limit', async () => {
      const file = await new JSZip()
        .file('a.zip', await zipOfZeros(MAX_ZIP_UNZIPPED_BYTES * 0.6), {
          compression: 'DEFLATE',
        })
        .generateAsync({ type: 'nodebuffer' })
      const budget = createZipBudget()

      await expect(
        getInvalidFileExtensionsInZip(file, budget),
      ).resolves.toEqual([])
      await expect(getInvalidFileExtensionsInZip(file, budget)).rejects.toThrow(
        'Zip file is too large when unzipped',
      )
    })

    it('should stop extracting sibling nested zips once the size limit is hit', async () => {
      const nested = await zipOfZeros(MAX_ZIP_UNZIPPED_BYTES * 0.4)
      const zip = new JSZip()
      for (let i = 0; i < 4; i++) {
        zip.file(`bomb-${i}.zip`, nested, { compression: 'DEFLATE' })
      }
      const file = await zip.generateAsync({ type: 'nodebuffer' })
      const entryPrototype = Object.getPrototypeOf(zip.file('bomb-0.zip'))
      const internalStream = jest.spyOn(entryPrototype, 'internalStream')

      await expect(
        getInvalidFileExtensionsInZip(file, createZipBudget()),
      ).rejects.toThrow('Zip file is too large when unzipped')
      expect(internalStream).toHaveBeenCalledTimes(3)
      internalStream.mockRestore()
    }, 30_000)

    it('should accept a nested zip that unzips within the size limit', async () => {
      const zip = new JSZip().file(
        'ok.zip',
        await zipOfZeros(MAX_ZIP_UNZIPPED_BYTES / 2),
        { compression: 'DEFLATE' },
      )
      const file = await zip.generateAsync({ type: 'nodebuffer' })

      await expect(
        getInvalidFileExtensionsInZip(file, createZipBudget()),
      ).resolves.toEqual([])
    })

    it('should accept a 20MB upload nested as deep as allowed', async () => {
      // STORE keeps each nested zip near 20 MB so all three count toward the limit.
      let file = await new JSZip()
        .file('photo.jpg', Buffer.alloc(20 * 1024 * 1024))
        .generateAsync({ type: 'nodebuffer' })
      for (let i = 0; i < MAX_ZIP_NESTING_DEPTH; i++) {
        file = await new JSZip()
          .file(`level-${i}.zip`, file, { compression: 'STORE' })
          .generateAsync({ type: 'nodebuffer' })
      }

      await expect(
        getInvalidFileExtensionsInZip(file, createZipBudget()),
      ).resolves.toEqual([])
    })
  })
})
