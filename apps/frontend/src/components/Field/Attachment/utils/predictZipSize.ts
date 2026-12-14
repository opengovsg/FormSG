import { utf8ByteLength } from 'formsg-shared/utils/filename'

const LOCAL_HEADER_BYTES = 30
const CENTRAL_HEADER_BYTES = 46
const UNICODE_PATH_FIELD_HEADER_BYTES = 9
const END_OF_CENTRAL_DIRECTORY_BYTES = 22

// JSZip writes the name in both headers and adds a Unicode path field for non-ASCII names.
export const predictZipSize = (files: File[]): number =>
  files.reduce((total, { name, size }) => {
    const bytes = utf8ByteLength(name)
    const unicodePath =
      bytes === name.length ? 0 : UNICODE_PATH_FIELD_HEADER_BYTES + bytes
    return (
      total +
      size +
      LOCAL_HEADER_BYTES +
      CENTRAL_HEADER_BYTES +
      2 * (bytes + unicodePath)
    )
  }, END_OF_CENTRAL_DIRECTORY_BYTES)
