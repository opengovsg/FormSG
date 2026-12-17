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

/** A multi-file V4 answer lists its files in `value`. Undefined for any other answer. */
export const getAttachmentFilenames = (answer: unknown) => {
  const value = answerValue(answer)
  return Array.isArray(value) && value.every(isAttachmentFile)
    ? value.map((file) => file.filename)
    : undefined
}

/** The `;`-joined names of a V4 attachment answer. */
export const formatAttachmentAnswerV4 = (answer: unknown) => {
  const value = answerValue(answer)
  return formatAttachmentAnswer({
    answer: typeof value === 'string' ? value : undefined,
    answerArray: getAttachmentFilenames(answer),
  })
}
