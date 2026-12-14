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
