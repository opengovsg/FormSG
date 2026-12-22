import type {
  AttachmentAnswerV4,
  FieldResponseV4,
  TableAnswerV4,
} from '@opengovsg/formsg-sdk'
import { getOrderedAttachmentFiles } from 'formsg-shared/utils/attachment'
import _ from 'lodash'

const isMd5Equal = (lMd5?: string, rMd5?: string) => {
  if (!lMd5 || !rMd5 || lMd5 === rMd5) return true

  // Older submissions stored raw digest bytes decoded as UTF-8. That encoding
  // is lossy, so reproduce it from the hex side when comparing across formats.
  // Keep hex-to-hex comparisons exact to avoid introducing that loss again.
  const lIsHex = /^[0-9a-f]{32}$/.test(lMd5)
  const rIsHex = /^[0-9a-f]{32}$/.test(rMd5)
  if (lIsHex === rIsHex) return false
  return lIsHex
    ? Buffer.from(lMd5, 'hex').toString('utf8') === rMd5
    : Buffer.from(rMd5, 'hex').toString('utf8') === lMd5
}

const attachmentFiles = (
  answer: AttachmentAnswerV4,
): { filename?: string; md5Hash?: string }[] =>
  getOrderedAttachmentFiles(answer)?.map(({ file }) => file) ?? [
    {
      md5Hash: typeof answer.md5Hash === 'string' ? answer.md5Hash : undefined,
    },
  ]

export const isFieldResponseV4Equal = (
  l: FieldResponseV4,
  r: FieldResponseV4,
): boolean => {
  if (l.fieldType !== r.fieldType) return false

  if (l.fieldType === 'attachment') {
    const lFiles = attachmentFiles(l.answer as AttachmentAnswerV4)
    const rFiles = attachmentFiles(r.answer as AttachmentAnswerV4)
    return (
      lFiles.length === rFiles.length &&
      lFiles.every(
        (file, i) =>
          file.filename === rFiles[i].filename &&
          isMd5Equal(file.md5Hash, rFiles[i].md5Hash),
      )
    )
  }

  if (l.fieldType === 'table') {
    // Row keys are minted fresh on every V3→V4 adaptation, so the same table
    // content can carry different keys on each side. Compare rows by rowNum
    // order and content instead of by key.
    const sortRows = (answer: TableAnswerV4) =>
      Object.values(answer).sort((a, b) => a.rowNum - b.rowNum)
    return _.isEqual(
      sortRows(l.answer as TableAnswerV4),
      sortRows(r.answer as TableAnswerV4),
    )
  }

  return _.isEqual(l.answer, r.answer)
}
