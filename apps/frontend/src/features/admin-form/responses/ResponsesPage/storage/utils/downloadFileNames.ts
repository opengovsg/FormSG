// Download file names, spelt out once. The download passes real values and
// FileNamePreview passes {placeholders}, so the preview always matches.

export const getCsvFileName = (title: string, formId: string) =>
  `${title}-${formId}.csv`

const getOneZipBaseName = (title: string, formId: string) =>
  `${title} - ${formId}`

export const getOneZipFileName = (title: string, formId: string) =>
  `${getOneZipBaseName(title, formId)}.zip`

export const getOneZipCsvFileName = (title: string, formId: string) =>
  `${getOneZipBaseName(title, formId)}.csv`

export const getAttachmentFileName = (
  questionNumber: number | string,
  fileName?: string,
) => `Question ${questionNumber} - ${fileName}`
