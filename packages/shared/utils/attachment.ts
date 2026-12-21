export const formatAttachmentAnswer = ({
  answer,
  answerArray,
}: {
  answer?: string
  answerArray?: unknown[]
}): string => answerArray?.join(';') ?? answer ?? ''

const answerValue = (answer: unknown) =>
  typeof answer === 'object' && answer !== null && 'value' in answer
    ? answer.value
    : undefined

const isAttachmentFile = (file: unknown): file is { filename: string } =>
  typeof file === 'object' &&
  file !== null &&
  'filename' in file &&
  typeof file.filename === 'string'

const isAttachmentFileEntry = (
  entry: unknown,
): entry is { order: number; value: { filename: string } } =>
  typeof entry === 'object' &&
  entry !== null &&
  'order' in entry &&
  typeof entry.order === 'number' &&
  'value' in entry &&
  isAttachmentFile(entry.value)

export const getOrderedAttachmentFiles = (answer: unknown) => {
  if (typeof answer !== 'object' || answer === null || Array.isArray(answer))
    return undefined
  const files = []
  for (const [id, entry] of Object.entries(answer)) {
    if (!isAttachmentFileEntry(entry)) return undefined
    files.push({ id, order: entry.order, file: entry.value })
  }
  return files.sort((a, b) => a.order - b.order)
}

export const getAttachmentFilenames = (answer: unknown) =>
  getOrderedAttachmentFiles(answer)?.map(({ file }) => file.filename)

/** The `;`-joined names of a V4 attachment answer. */
export const formatAttachmentAnswerV4 = (answer: unknown) => {
  const value = answerValue(answer)
  return formatAttachmentAnswer({
    answer: typeof value === 'string' ? value : undefined,
    answerArray: getAttachmentFilenames(answer),
  })
}
