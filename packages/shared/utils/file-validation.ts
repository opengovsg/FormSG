import JSZip from 'jszip'
import flattenDeep from 'lodash/flattenDeep'
import uniq from 'lodash/uniq'

import { MB } from '../constants/file'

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

export const MAX_ZIP_NESTING_DEPTH = 3
export const MAX_ZIP_ENTRY_COUNT = 1000
export const MAX_ZIP_INFLATED_BYTES = 200 * MB

type StreamableZipObject = JSZip.JSZipObject & {
  internalStream: (type: 'uint8array') => JSZip.JSZipStreamHelper<Uint8Array>
}

/** Returns a reader that unpacks nested zips against one shared byte budget, counting streamed bytes as a zip's declared sizes can be forged */
export const createNestedZipReader = () => {
  let inflatedBytes = 0
  return (entry: JSZip.JSZipObject): Promise<Uint8Array> =>
    new Promise((resolve, reject) => {
      const chunks: Uint8Array[] = []
      let length = 0
      const stream = (entry as StreamableZipObject).internalStream('uint8array')
      stream
        .on('data', (chunk) => {
          inflatedBytes += chunk.length
          if (inflatedBytes > MAX_ZIP_INFLATED_BYTES) {
            stream.pause()
            reject(new Error('Zip file is too large when unpacked'))
            return
          }
          chunks.push(chunk)
          length += chunk.length
        })
        .on('error', reject)
        .on('end', () => {
          const nested = new Uint8Array(length)
          let offset = 0
          for (const chunk of chunks) {
            nested.set(chunk, offset)
            offset += chunk.length
          }
          resolve(nested)
        })
        .resume()
    })
}

/**
 * Dives into a zip file and recursively checks if it contains
 * any invalid files. A file is deemed invalid if its file extension
 * is not valid as checked by isInvalidFileExtension.
 *
 * @param file the file to check
 * @return array of invalid file extensions in given zip file
 * @throws when nesting exceeds MAX_ZIP_NESTING_DEPTH, entries exceed MAX_ZIP_ENTRY_COUNT, or nested zips unpack past MAX_ZIP_INFLATED_BYTES
 */
export const getInvalidFileExtensionsInZip = (
  file: Blob | Buffer,
): Promise<string[]> => {
  let entryCount = 0
  const readNestedZip = createNestedZipReader()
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
          readNestedZip(fileEntry).then((nested) =>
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
