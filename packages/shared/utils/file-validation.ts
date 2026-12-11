import JSZip from 'jszip'
import flattenDeep from 'lodash/flattenDeep'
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
 * @return the file extension if it exists, otherwise an empty string.
 */
export const getFileExtension = (filename: string): string => {
  const splits = filename.split('.')
  if (splits.length < 2) {
    return ''
  }
  return `.${splits[splits.length - 1]}`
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

export const normaliseFileType = (fileType: string): string => {
  const lowerCased = fileType.trim().toLowerCase()
  return lowerCased.startsWith('.') ? lowerCased : `.${lowerCased}`
}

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
    allowedFileTypes.includes(getFileExtension(filename).toLowerCase()))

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
// Limits how much the nested zips in one upload can unzip to in total, so a
// small upload cannot expand into gigabytes in memory.
// Rationale: every nesting level is held in memory at once and counts toward
// the total, so a real 20MB upload nested MAX_ZIP_NESTING_DEPTH levels deep
// counts as about 60MB. 70MB accepts that with headroom.
export const MAX_ZIP_UNZIPPED_BYTES = 70 * 1024 * 1024

// JSZip's types omit internalStream, the only JSZip method that can stop
// unzipping partway through a file
type ChunkStream = {
  on(event: 'data', fn: (chunk: Uint8Array) => void): ChunkStream
  on(event: 'error', fn: (error: Error) => void): ChunkStream
  on(event: 'end', fn: () => void): ChunkStream
  pause(): ChunkStream
  resume(): ChunkStream
}

export const getInvalidFileExtensionsInZip = (
  file: Blob | Buffer,
): Promise<string[]> => {
  let entryCount = 0
  let unzippedBytes = 0

  const unzipWithinLimit = (
    fileEntry: JSZip.JSZipObject,
  ): Promise<Uint8Array> =>
    new Promise((resolve, reject) => {
      const chunks: Uint8Array[] = []
      let entryBytes = 0
      const stream = (
        fileEntry as unknown as {
          internalStream(type: 'uint8array'): ChunkStream
        }
      ).internalStream('uint8array')
      stream
        .on('data', (chunk) => {
          unzippedBytes += chunk.length
          if (unzippedBytes > MAX_ZIP_UNZIPPED_BYTES) {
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
    const zip = await JSZip.loadAsync(file)
    const fileEntries = zip.filter((_relativePath, fileEntry) => !fileEntry.dir)
    entryCount += fileEntries.length
    if (entryCount > MAX_ZIP_ENTRY_COUNT) {
      throw new Error('Zip file has too many entries')
    }
    const invalidFileExtensions: (string | string[] | Promise<string[]>)[] = []
    fileEntries.forEach((fileEntry) => {
      const fileExt = getFileExtension(fileEntry.name)
      if (isInvalidFileExtension(fileExt)) {
        return invalidFileExtensions.push(fileExt)
      }
      if (fileExt === '.zip') {
        return invalidFileExtensions.push(
          unzipWithinLimit(fileEntry).then((nested) =>
            checkZipForInvalidFiles(nested, depth + 1),
          ),
        )
      }
    })

    const results = await Promise.all(invalidFileExtensions)
    return uniq(flattenDeep(results))
  }
  return checkZipForInvalidFiles(file, 0)
}
