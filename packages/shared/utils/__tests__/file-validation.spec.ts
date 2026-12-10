import JSZip from 'jszip'

import fs from 'fs'
import path from 'path'
import { crc32 } from 'zlib'

import {
  getFileExtension,
  getInvalidFileExtensionsInZip,
  inspectZip,
  isAllowedFileType,
  isInvalidFileExtension,
  MAX_ZIP_ENTRY_COUNT,
  MAX_ZIP_NESTING_DEPTH,
  normaliseFileType,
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

  describe('normaliseFileType', () => {
    it('should lower-case and add a leading dot', () => {
      expect(normaliseFileType(' PDF ')).toEqual('.pdf')
      expect(normaliseFileType('.Docx')).toEqual('.docx')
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

  // Note that blob version is unable to be tested as Jest is running in a node environment.
  describe('getInvalidFileExtensionsInZip with nodebuffer', () => {
    it('should return empty array when there is only valid files', async () => {
      const file = fs.readFileSync(path.join(RESOURCES, 'onlyvalid.zip'))
      const actual = await getInvalidFileExtensionsInZip('nodebuffer', file)
      expect(actual).toEqual([])
    })

    it('should return invalid extensions when zipped files are all invalid file extensions', async () => {
      const file = fs.readFileSync(path.join(RESOURCES, 'onlyinvalid.zip'))
      const actual = await getInvalidFileExtensionsInZip('nodebuffer', file)
      expect(actual).toEqual(['.a', '.abc', '.py'])
    })

    it('should return only invalid extensions when zip has some valid file extensions', async () => {
      const file = fs.readFileSync(path.join(RESOURCES, 'invalidandvalid.zip'))
      const actual = await getInvalidFileExtensionsInZip('nodebuffer', file)
      expect(actual).toEqual(['.a', '.oo'])
    })

    it('should exclude repeated invalid extensions', async () => {
      const file = fs.readFileSync(path.join(RESOURCES, 'repeated.zip'))
      const actual = await getInvalidFileExtensionsInZip('nodebuffer', file)
      expect(actual).toEqual(['.a'])
    })

    it('should exclude folders', async () => {
      const file = fs.readFileSync(path.join(RESOURCES, 'folder.zip'))
      const actual = await getInvalidFileExtensionsInZip('nodebuffer', file)
      expect(actual).toEqual([])
    })

    it('should include invalid extensions in nested zip files', async () => {
      const file = fs.readFileSync(path.join(RESOURCES, 'nestedInvalid.zip'))
      const actual = await getInvalidFileExtensionsInZip('nodebuffer', file)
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
        getInvalidFileExtensionsInZip('nodebuffer', file),
      ).resolves.toEqual([])
    })

    it('should reject a zip nested beyond the allowed depth', async () => {
      const file = await nestZip(MAX_ZIP_NESTING_DEPTH + 1)
      await expect(
        getInvalidFileExtensionsInZip('nodebuffer', file),
      ).rejects.toThrow()
    })

    it('should reject a zip with more entries than allowed', async () => {
      const zip = new JSZip()
      for (let i = 0; i < MAX_ZIP_ENTRY_COUNT + 1; i++) {
        zip.file(`file-${i}.txt`, 'x')
      }
      const file = await zip.generateAsync({ type: 'nodebuffer' })
      await expect(
        getInvalidFileExtensionsInZip('nodebuffer', file),
      ).rejects.toThrow()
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
        getInvalidFileExtensionsInZip('nodebuffer', file),
      ).rejects.toThrow()
      await new Promise((resolve) => setTimeout(resolve, 100))

      process.off('unhandledRejection', unhandled)
      expect(unhandled).not.toHaveBeenCalled()
    })
  })

  describe('inspectZip', () => {
    it('lists entries in order with their count, and the invalid extensions on request, nested zips included', async () => {
      const nested = new JSZip()
      nested.file('run.exe', 'x')
      const zip = new JSZip()
      zip.file('b.pdf', 'x')
      zip.folder('docs')
      zip.file('inner.ZIP', await nested.generateAsync({ type: 'nodebuffer' }))

      const { decompressAndFindInvalidExtensions, ...result } =
        await inspectZip(await zip.generateAsync({ type: 'nodebuffer' }))

      expect(result).toEqual({
        entryNames: ['b.pdf', 'docs/', 'inner.ZIP'],
        isUncompressed: true,
        hasExtraBytes: false,
        hasMismatchedNames: false,
      })
      await expect(decompressAndFindInvalidExtensions()).resolves.toEqual([
        '.exe',
      ])
    })

    it('reports a zip with a compressed entry as not stored', async () => {
      const zip = new JSZip()
      zip.file('a.pdf', 'x'.repeat(100))
      zip.file('b.pdf', 'x'.repeat(100), { compression: 'DEFLATE' })

      const { isUncompressed } = await inspectZip(
        await zip.generateAsync({ type: 'nodebuffer' }),
      )

      expect(isUncompressed).toBe(false)
    })

    it('reports a zip with bytes added before it', async () => {
      const zip = new JSZip()
      zip.file('a.pdf', 'x')
      const file = await zip.generateAsync({ type: 'nodebuffer' })

      const { hasExtraBytes } = await inspectZip(
        Buffer.concat([Buffer.alloc(10), file]),
      )

      expect(hasExtraBytes).toBe(true)
    })

    it('reports names whose central records point at each other’s local headers', async () => {
      const zip = new JSZip()
      zip.file('x.zip', 'x')
      zip.file('y.pdf', 'y')
      const file = await zip.generateAsync({ type: 'nodebuffer' })
      const firstRecord = file.indexOf('PK\x01\x02', 0, 'latin1')
      const secondRecord = file.indexOf('PK\x01\x02', firstRecord + 1, 'latin1')
      const firstLocalHeader = file.readUInt32LE(firstRecord + 42)
      file.writeUInt32LE(file.readUInt32LE(secondRecord + 42), firstRecord + 42)
      file.writeUInt32LE(firstLocalHeader, secondRecord + 42)

      const { hasMismatchedNames } = await inspectZip(file)

      expect(hasMismatchedNames).toBe(true)
    })

    it('reports a name JSZip resolves out of its parent folder', async () => {
      const zip = new JSZip()
      zip.file('../x.pdf', 'x', { createFolders: false })

      const { entryNames, hasMismatchedNames } = await inspectZip(
        await zip.generateAsync({ type: 'nodebuffer' }),
      )

      expect(entryNames).toEqual(['x.pdf'])
      expect(hasMismatchedNames).toBe(true)
    })

    it('reports a name JSZip takes from a Unicode Path extra field', async () => {
      const zip = new JSZip()
      zip.file('run.exe', 'x')
      const file = await zip.generateAsync({ type: 'nodebuffer' })
      const record = file.indexOf('PK\x01\x02', 0, 'latin1')
      const extraFieldEnd =
        record +
        46 +
        file.readUInt16LE(record + 28) +
        file.readUInt16LE(record + 30)
      const unicodeName = Buffer.from('run.pdf')
      const unicodePath = Buffer.alloc(9 + unicodeName.length)
      unicodePath.writeUInt16LE(0x7075, 0)
      unicodePath.writeUInt16LE(5 + unicodeName.length, 2)
      unicodePath.writeUInt8(1, 4)
      unicodePath.writeUInt32LE(crc32('run.exe'), 5)
      unicodeName.copy(unicodePath, 9)
      const withUnicodePath = Buffer.concat([
        file.subarray(0, extraFieldEnd),
        unicodePath,
        file.subarray(extraFieldEnd),
      ])
      withUnicodePath.writeUInt16LE(
        file.readUInt16LE(record + 30) + unicodePath.length,
        record + 30,
      )
      const endOfCentralDirectory = withUnicodePath.lastIndexOf(
        'PK\x05\x06',
        -1,
        'latin1',
      )
      withUnicodePath.writeUInt32LE(
        withUnicodePath.readUInt32LE(endOfCentralDirectory + 12) +
          unicodePath.length,
        endOfCentralDirectory + 12,
      )

      const { entryNames, hasMismatchedNames } =
        await inspectZip(withUnicodePath)

      expect(entryNames).toEqual(['run.pdf'])
      expect(hasMismatchedNames).toBe(true)
    })
  })
})
