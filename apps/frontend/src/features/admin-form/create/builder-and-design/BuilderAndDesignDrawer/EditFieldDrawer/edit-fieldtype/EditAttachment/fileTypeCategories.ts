import { VALID_EXTENSIONS } from 'formsg-shared/utils/file-validation'

/** In the order shown. Every extension here must also be in VALID_EXTENSIONS. */
export const CATEGORY_EXTENSIONS = {
  audio: ['.m4a', '.mp3', '.wav'],
  document: ['.doc', '.docx', '.dot', '.odt', '.rtf', '.sxw', '.txt'],
  image: [
    '.bmp',
    '.eps',
    '.gif',
    '.heif',
    '.jfif',
    '.jpeg',
    '.jpg',
    '.pcx',
    '.png',
    '.psd',
    '.svg',
    '.tif',
    '.tiff',
  ],
  pdf: ['.pdf'],
  presentation: ['.odp', '.pot', '.pps', '.ppsx', '.ppt', '.pptx', '.sxi'],
  spreadsheet: ['.csv', '.ods', '.sxc', '.xls', '.xlsx'],
  video: ['.264', '.avi', '.hevc', '.mov', '.mp4', '.mpeg', '.mpg', '.wmv'],
} satisfies Record<string, string[]>

export const FILE_TYPE_CATEGORIES = Object.keys(
  CATEGORY_EXTENSIONS,
) as (keyof typeof CATEGORY_EXTENSIONS)[]

/** Turns `extensions` on or off in `selected`, in VALID_EXTENSIONS order. */
export const toggleExtensions = (
  selected: string[],
  extensions: string[],
  isOn: boolean,
): string[] =>
  VALID_EXTENSIONS.filter((ext) =>
    extensions.includes(ext) ? isOn : selected.includes(ext),
  )
