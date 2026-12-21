import { AttachmentAnswerV4, SingleAttachmentAnswerV4 } from '../types-v4'

export const isSingleAttachmentAnswerV4 = (
  answer: AttachmentAnswerV4
): answer is SingleAttachmentAnswerV4 => typeof answer.value === 'string'
