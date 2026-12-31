import JSZip from 'jszip'
import uniq from 'lodash/uniq'

// Note: Guide should be updated if the list of valid extensions is changed.
// https://guide.form.gov.sg/faq/faq/attachments
export const VALID_EXTENSIONS = [
  '.264',
  '.asc',
  '.avi',
  '.bmp',
  '.cer',
  '.class',
  '.csv',
  '.dat',
  '.dcm',
  '.dgn',
  '.doc',
  '.docx',
  '.dot',
  '.dwf',
  '.dwg',
  '.dxf',
  '.edr',
  '.ent',
  '.eps',
  '.gif',
  '.gno',
  '.gz',
  '.heif',
  '.hevc',
  '.htm',
  '.html',
  '.jdr',
  '.jfif',
  '.jpeg',
  '.jpg',
  '.json',
  '.log',
  '.m4a',
  '.mov',
  '.mp3',
  '.mp4',
  '.mpeg',
  '.mpg',
  '.mpp',
  '.msg',
  '.mso',
  '.oa',
  '.odb',
  '.odf',
  '.odg',
  '.odp',
  '.ods',
  '.odt',
  '.opencert',
  '.p7m',
  '.p7s',
  '.pcx',
  '.pdf',
  '.png',
  '.pot',
  '.pps',
  '.ppsx',
  '.ppt',
  '.pptx',
  '.psd',
  '.pub',
  '.rtf',
  '.svg',
  '.sxc',
  '.sxd',
  '.sxi',
  '.sxw',
  '.tar',
  '.tif',
  '.tiff',
  '.ts',
  '.txt',
  '.vcf',
  '.vsd',
  '.wav',
  '.wmv',
  '.xls',
  '.xlsx',
  '.xml',
  '.zip',
]

export const VALID_WHITELIST_FILE_EXTENSIONS = ['.csv']

/**
 * Extracts the file extension of a given filename.
 *
 * @param filename name of the file to check the extension for
 * @return the lowercase file extension if it exists, otherwise an empty string.
 */
export const getFileExtension = (filename: string): string => {
  const splits = filename.split('.')
  if (splits.length < 2) {
    return ''
  }
  return `.${splits[splits.length - 1].toLowerCase()}`
}

/**
 * Checks whether the given file extension is valid against the list of valid
 * extensions.
 *
 * @param ext the file extension to check
 * @return `true` if the file extension is invalid, otherwise `false`.
 */
export const isInvalidFileExtension = (ext: string): boolean =>
  !VALID_EXTENSIONS.includes(ext.toLowerCase())

export const allowsEveryFileType = (allowedFileTypes: string[] = []) =>
  allowedFileTypes.length === 0

export const validateAllowedFileTypes = (fileTypes: string[]): boolean =>
  new Set(fileTypes).size === fileTypes.length &&
  fileTypes.every((fileType) => VALID_EXTENSIONS.includes(fileType))

// Unzip tools and file systems end a name at NUL, so `run.exe\0.pdf` is saved as `run.exe`
export const hasControlCharacters = (name: string): boolean =>
  /\p{Cc}/u.test(name)

export const isAllowedFileType = (
  filename: string,
  allowedFileTypes: string[] = [],
): boolean =>
  allowsEveryFileType(allowedFileTypes) ||
  (!hasControlCharacters(filename) &&
    allowedFileTypes.includes(getFileExtension(filename)))

/**
 * Dives into a zip file and recursively checks if it contains
 * any invalid files. A file is deemed invalid if its file extension
 * is not valid as checked by isInvalidFileExtension.
 *
 * @param file the file to check
 * @return array of invalid file extensions in given zip file
 */
export const MAX_ZIP_NESTING_DEPTH = 3
export const MAX_ZIP_ENTRY_COUNT = 1000
// Rationale: every nesting level is held in memory at once and counts toward
// the total, so a real 20MB upload nested MAX_ZIP_NESTING_DEPTH levels deep
// counts as about 60MB. 70MB accepts that with headroom.
export const MAX_ZIP_UNZIPPED_BYTES = 70 * 1024 * 1024

type ChunkStream = {
  on(event: 'data', fn: (chunk: Uint8Array) => void): ChunkStream
  on(event: 'error', fn: (error: Error) => void): ChunkStream
  on(event: 'end', fn: () => void): ChunkStream
  pause(): ChunkStream
  resume(): ChunkStream
}

export type ZipBudget = { entryCount: number; unzippedBytes: number }

export const createZipBudget = (): ZipBudget => ({
  entryCount: 0,
  unzippedBytes: 0,
})

const EOCD_SIGNATURE = 0x06054b50
const EOCD_LENGTH = 22
const MAX_ZIP_COMMENT_LENGTH = 0xffff
const CENTRAL_FILE_HEADER_SIGNATURE = 0x02014b50
const CENTRAL_FILE_HEADER_LENGTH = 46

export type ZipDirectoryStats = {
  totalEntries: number
  cdSize: number
  cdOffset: number
  eocdOffset: number
}

export const readZipDirectoryStats = (bytes: Uint8Array): ZipDirectoryStats => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const scanEnd = Math.max(
    0,
    bytes.length - EOCD_LENGTH - MAX_ZIP_COMMENT_LENGTH,
  )
  for (
    let eocdOffset = bytes.length - EOCD_LENGTH;
    eocdOffset >= scanEnd;
    eocdOffset--
  ) {
    if (view.getUint32(eocdOffset, true) !== EOCD_SIGNATURE) continue
    const totalEntries = view.getUint16(eocdOffset + 10, true)
    const cdSize = view.getUint32(eocdOffset + 12, true)
    const cdOffset = view.getUint32(eocdOffset + 16, true)
    if (
      totalEntries === 0xffff ||
      cdSize === 0xffffffff ||
      cdOffset === 0xffffffff
    ) {
      throw new Error('Zip64 files are not supported')
    }
    if (cdOffset + cdSize !== eocdOffset) {
      throw new Error('Zip file central directory is malformed')
    }
    return { totalEntries, cdSize, cdOffset, eocdOffset }
  }
  throw new Error('Zip file has no end of central directory record')
}

export const countZipDirectoryRecords = (
  bytes: Uint8Array,
  limit: number,
): number => {
  const { totalEntries, cdOffset, eocdOffset } = readZipDirectoryStats(bytes)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let count = 0
  let offset = cdOffset
  while (
    count <= limit &&
    offset + CENTRAL_FILE_HEADER_LENGTH <= eocdOffset &&
    view.getUint32(offset, true) === CENTRAL_FILE_HEADER_SIGNATURE
  ) {
    count += 1
    offset +=
      CENTRAL_FILE_HEADER_LENGTH +
      view.getUint16(offset + 28, true) +
      view.getUint16(offset + 30, true) +
      view.getUint16(offset + 32, true)
  }
  return Math.max(totalEntries, count)
}

const toBytes = (file: Blob | Uint8Array): Promise<Uint8Array> =>
  file instanceof Uint8Array
    ? Promise.resolve(file)
    : new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () =>
          resolve(new Uint8Array(reader.result as ArrayBuffer))
        reader.onerror = () => reject(reader.error)
        reader.readAsArrayBuffer(file)
      })

export const getInvalidFileExtensionsInZip = (
  file: Blob | Buffer,
  budget: ZipBudget,
): Promise<string[]> => {
  const unzipWithinLimit = (
    fileEntry: JSZip.JSZipObject,
  ): Promise<Uint8Array> =>
    new Promise((resolve, reject) => {
      if (budget.unzippedBytes > MAX_ZIP_UNZIPPED_BYTES) {
        return reject(new Error('Zip file is too large when unzipped'))
      }
      const chunks: Uint8Array[] = []
      let entryBytes = 0
      const stream = (
        fileEntry as unknown as {
          internalStream(type: 'uint8array'): ChunkStream
        }
      ).internalStream('uint8array')
      stream
        .on('data', (chunk) => {
          budget.unzippedBytes += chunk.length
          if (budget.unzippedBytes > MAX_ZIP_UNZIPPED_BYTES) {
            stream.pause()
            chunks.length = 0
            return reject(new Error('Zip file is too large when unzipped'))
          }
          chunks.push(chunk)
          entryBytes += chunk.length
        })
        .on('error', reject)
        .on('end', () => {
          const unzipped = new Uint8Array(entryBytes)
          let offset = 0
          for (const chunk of chunks) {
            unzipped.set(chunk, offset)
            offset += chunk.length
          }
          resolve(unzipped)
        })
        .resume()
    })

  const checkZipForInvalidFiles = async (
    file: Blob | Buffer | Uint8Array,
    depth: number,
  ): Promise<string[]> => {
    if (depth > MAX_ZIP_NESTING_DEPTH) {
      throw new Error('Zip file nesting is too deep')
    }
    const bytes = await toBytes(file)
    budget.entryCount += countZipDirectoryRecords(
      bytes,
      MAX_ZIP_ENTRY_COUNT - budget.entryCount,
    )
    if (budget.entryCount > MAX_ZIP_ENTRY_COUNT) {
      throw new Error('Zip file has too many entries')
    }
    const zip = await JSZip.loadAsync(bytes)
    const fileEntries = zip.filter((_relativePath, fileEntry) => !fileEntry.dir)
    const invalidFileExtensions: string[] = []
    const nestedZips: JSZip.JSZipObject[] = []
    for (const fileEntry of fileEntries) {
      const fileExt = getFileExtension(fileEntry.name)
      if (isInvalidFileExtension(fileExt)) {
        invalidFileExtensions.push(fileExt)
      } else if (fileExt === '.zip') {
        nestedZips.push(fileEntry)
      }
    }
    for (const fileEntry of nestedZips) {
      const nested = await unzipWithinLimit(fileEntry)
      invalidFileExtensions.push(
        ...(await checkZipForInvalidFiles(nested, depth + 1)),
      )
    }
    return uniq(invalidFileExtensions)
  }
  return checkZipForInvalidFiles(file, 0)
}
