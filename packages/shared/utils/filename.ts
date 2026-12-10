// RATIONALE: bytes, not characters, because Linux/Android cap names at 255
// UTF-8 bytes; 100 leaves room in Windows' 260-character extracted path.
export const MAX_GENERATED_NAME_BYTES = 100

const utf8Encoder = new TextEncoder()

export const utf8ByteLength = (value: string): number =>
  utf8Encoder.encode(value).length

export const truncateToUtf8Bytes = (value: string, maxBytes: number): string =>
  value.slice(
    0,
    utf8Encoder.encodeInto(value, new Uint8Array(Math.max(maxBytes, 0))).read,
  )

// Filename rules reference: https://www.npmjs.com/package/sanitize-filename
export const replaceUnsafeFilenameCharacters = (
  value: string,
  replacement: '' | '_' = '',
): string => value.replace(/[/\\:*?"<>|\p{Cc}]/gu, replacement)

const WINDOWS_DEVICE_NAME =
  /^(?:con|prn|aux|nul|conin\$|conout\$|(?:com|lpt)[0-9¹²³]) *(?:\.|$)/i

/** Sanitizes one file or directory name. Callers own their length policy. */
export const sanitizeFilename = (name: string): string => {
  const clean = replaceUnsafeFilenameCharacters(name)
  let end = clean.length
  while (end > 0 && (clean[end - 1] === '.' || clean[end - 1] === ' ')) end--
  const component = clean.slice(0, end) || '_'
  return WINDOWS_DEVICE_NAME.test(component) ? `_${component}` : component
}

/** Turns free text into part of a file name, cut to whole characters within `maxBytes`. */
export const toFilenamePart = (text: string, maxBytes: number): string =>
  truncateToUtf8Bytes(
    replaceUnsafeFilenameCharacters(text, '_').trim().replace(/\s+/g, ' '),
    maxBytes,
  ).trimEnd()
