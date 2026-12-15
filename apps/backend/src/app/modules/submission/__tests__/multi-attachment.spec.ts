import {
  generateDefaultField,
  generateNewAttachmentResponse,
} from '__tests__/unit/backend/helpers/generate-form-data'
import { randomUUID } from 'crypto'
import { MAX_ATTACHMENTS_PER_FIELD } from 'formsg-shared/constants'
import { BasicField } from 'formsg-shared/types'
import {
  MAX_ZIP_NESTING_DEPTH,
  MAX_ZIP_UNZIPPED_BYTES,
} from 'formsg-shared/utils/file-validation'
import JSZip from 'jszip'
import { okAsync } from 'neverthrow'

import { attachmentHash } from 'src/app/modules/submission/attachment-content'
import {
  getMultiAttachmentQuestionNumbers,
  nameMultiAttachmentAnswersV4,
  readMultiAttachmentResponses,
  scanMultiAttachment,
  toEmailAttachments,
} from 'src/app/modules/submission/multi-attachment'
import { InvalidMultiAttachmentError } from 'src/app/modules/submission/submission.errors'
import { IPopulatedForm } from 'src/types'
import {
  ParsedClearAttachmentAnswerV4,
  ParsedClearFormFieldResponse,
} from 'src/types/api'

const zipFiles = (
  files: Record<string, string | Buffer>,
  compression: 'STORE' | 'DEFLATE' = 'STORE',
) => {
  const zip = new JSZip()
  Object.entries(files).forEach(([name, content]) => zip.file(name, content))
  return zip.generateAsync({ type: 'nodebuffer', compression })
}

const nestedZip = async (depth: number): Promise<Buffer> =>
  depth === 0
    ? zipFiles({ 'a.pdf': 'a' })
    : zipFiles({ [`level${depth}.zip`]: await nestedZip(depth - 1) })

const [section, text, statement, multi, single] = [
  generateDefaultField(BasicField.Section),
  generateDefaultField(BasicField.ShortText),
  generateDefaultField(BasicField.Statement),
  generateDefaultField(BasicField.Attachment, { allowMultiple: true }),
  generateDefaultField(BasicField.Attachment),
]
const form = {
  form_fields: [section, text, statement, multi, single],
} as unknown as Pick<IPopulatedForm, 'form_fields'>

describe('multi-attachment', () => {
  describe('scanMultiAttachment', () => {
    const scanFiles = (contents: Record<string, string | Buffer>) => {
      const byKey = new Map<string, Buffer>()
      const manifest = Object.entries(contents).map(([name, content]) => {
        const key = randomUUID()
        byKey.set(key, Buffer.from(content))
        return { name, key }
      })
      const scan = jest.fn(({ key }: { key: string }) =>
        okAsync(byKey.get(key)!),
      )
      const result = scanMultiAttachment({
        id: 'field',
        manifest: JSON.stringify(manifest),
        scan,
      })
      return { result, scan }
    }

    it('keeps each scanned file in order', async () => {
      const { result } = scanFiles({ 'b.jpg': 'b', 'a.pdf': 'a' })

      expect((await result)._unsafeUnwrap()).toEqual([
        { filename: 'b.jpg', content: Buffer.from('b') },
        { filename: 'a.pdf', content: Buffer.from('a') },
      ])
    })

    it.each([
      ['a name with a folder', { 'docs/a.pdf': 'a' }],
      ['a NUL in a name', { 'a.pdf': 'a', 'run.exe\u0000.pdf': 'b' }],
      ['a name over 200 bytes', { [`${'a'.repeat(197)}.pdf`]: 'a' }],
      ['names that clash once saved', { 'A:b.pdf': 'a', 'ab.pdf': 'b' }],
      [
        'more than 20 files',
        Object.fromEntries(
          Array.from({ length: MAX_ATTACHMENTS_PER_FIELD + 1 }, (_, i) => [
            `${i}.pdf`,
            'x',
          ]),
        ),
      ],
      ['an empty file', { 'a.pdf': '' }],
      ['a file type that is not allowed', { 'run.exe': 'x' }],
    ])('rejects %s', async (_rule, contents) => {
      const { result } = scanFiles(contents)

      expect((await result)._unsafeUnwrapErr()).toBeInstanceOf(
        InvalidMultiAttachmentError,
      )
    })

    it('stops scanning once the files pass the total size limit', async () => {
      const { result, scan } = scanFiles(
        Object.fromEntries(
          Array.from({ length: 12 }, (_, i) => [
            `${i}.pdf`,
            Buffer.alloc(3 * 1024 * 1024),
          ]),
        ),
      )

      expect((await result)._unsafeUnwrapErr()).toBeInstanceOf(
        InvalidMultiAttachmentError,
      )
      expect(scan.mock.calls.length).toBeLessThan(12)
    })

    it('accepts a zip nested as deep as a single upload allows', async () => {
      const { result } = scanFiles({
        'nested.zip': await nestedZip(MAX_ZIP_NESTING_DEPTH),
        'b.pdf': 'b',
      })

      expect((await result).isOk()).toBe(true)
    })

    it("shares one unzipped size limit across the question's zips", async () => {
      const halfBomb = await zipFiles(
        {
          'zeros.zip': await zipFiles({
            'z.dat': Buffer.alloc(MAX_ZIP_UNZIPPED_BYTES * 0.6),
          }),
        },
        'DEFLATE',
      )

      const { result } = scanFiles({ 'a.zip': halfBomb, 'b.zip': halfBomb })

      expect((await result)._unsafeUnwrapErr()).toBeInstanceOf(
        InvalidMultiAttachmentError,
      )
    })

    it('accepts a file name with a backslash, which is not a folder', async () => {
      const { result } = scanFiles({ 'Invoice 1\\2.pdf': 'a' })
      expect((await result)._unsafeUnwrap()[0].filename).toBe(
        'Invoice 1\\2.pdf',
      )
    })
  })

  describe('readMultiAttachmentResponses', () => {
    const attachment = (_id: string, answerArray?: string[]) =>
      generateNewAttachmentResponse({
        _id,
        answer: 'upload',
        filename: 'upload',
        ...(answerArray && { answerArray }),
      })
    const files = [
      { filename: 'a.pdf', content: Buffer.from('a') },
      { filename: 'b.jpg', content: Buffer.from('b') },
    ]

    it('lists the scanned files of a multi-file answer', () => {
      const result = readMultiAttachmentResponses(form, [
        { ...attachment(multi._id, ['claimed.pdf']), content: files },
      ])

      expect(result._unsafeUnwrap()[0]).toMatchObject({
        answer: 'a.pdf;b.jpg',
        answerArray: ['a.pdf', 'b.jpg'],
      })
    })

    it('rejects a multi-file answer whose files were not scanned', () => {
      const result = readMultiAttachmentResponses(form, [attachment(multi._id)])

      expect(result._unsafeUnwrapErr()).toBeInstanceOf(
        InvalidMultiAttachmentError,
      )
    })

    it('drops an answerArray the client sent on a single-file attachment', () => {
      const result = readMultiAttachmentResponses(form, [
        attachment(single._id, ['claimed.pdf']),
      ])

      expect(result._unsafeUnwrap()[0]).not.toHaveProperty('answerArray')
    })

    it('leaves an unanswered multi-file field without files', () => {
      const unanswered = {
        _id: multi._id,
        fieldType: BasicField.Attachment,
        answer: '',
      } as unknown as ParsedClearFormFieldResponse

      const result = readMultiAttachmentResponses(form, [unanswered])

      expect(result._unsafeUnwrap()).toEqual([unanswered])
    })
  })

  it('compares all filenames, order and bytes for locked MRF fields', () => {
    const a = { filename: 'a.pdf', content: Buffer.from('a') }
    const b = { filename: 'b.pdf', content: Buffer.from('b') }
    const original = attachmentHash([a, b])
    expect(attachmentHash([a, b])).toBe(original)
    expect(attachmentHash([b, a])).not.toBe(original)
    expect(attachmentHash([a, { ...b, filename: 'c.pdf' }])).not.toBe(original)
    expect(attachmentHash([a, { ...b, content: a.content }])).not.toBe(original)
  })

  describe('toEmailAttachments', () => {
    it('prefixes the question number only on multi-file answers', () => {
      const zip = {
        filename: 'q.zip',
        content: Buffer.from('zip'),
        fieldId: 'f',
      }
      const questionNumber = getMultiAttachmentQuestionNumbers(form, [
        section,
        text,
        multi,
        single,
      ]).get(String(multi._id))

      expect(
        toEmailAttachments({
          ...zip,
          content: [
            { filename: 'a.pdf', content: Buffer.from('a') },
            { filename: 'b.pdf', content: Buffer.from('b') },
          ],
          questionNumber,
        }),
      ).toEqual([
        {
          filename: 'Question 2 - a.pdf',
          content: Buffer.from('a'),
          fieldId: 'f',
        },
        {
          filename: 'Question 2 - b.pdf',
          content: Buffer.from('b'),
          fieldId: 'f',
        },
      ])
      expect(toEmailAttachments({ ...zip, questionNumber: 2 })).toEqual([zip])
    })
  })

  describe('nameMultiAttachmentAnswersV4', () => {
    const answer = (filenames?: string[]): ParsedClearAttachmentAnswerV4 => ({
      value: 'manifest',
      filename: 'manifest',
      content: Buffer.from(''),
      hasBeenScanned: true,
      ...(filenames && { filenames }),
    })
    const files = [{ filename: 'a.pdf', content: Buffer.from('a') }]

    it('uses the scanned filenames even with only one file', () => {
      const result = nameMultiAttachmentAnswersV4(form, [
        {
          id: multi._id,
          answer: { ...answer(['claimed.pdf']), content: files },
        },
      ])

      expect(result._unsafeUnwrap()[0].answer).toMatchObject({
        value: 'a.pdf',
        filename: 'a.pdf',
        filenames: ['a.pdf'],
      })
    })

    it('rejects a multi-file answer whose files were not scanned', () => {
      const result = nameMultiAttachmentAnswersV4(form, [
        { id: multi._id, answer: answer() },
      ])

      expect(result._unsafeUnwrapErr()).toBeInstanceOf(
        InvalidMultiAttachmentError,
      )
    })

    it('drops filenames the client sent on a single-file attachment', () => {
      const result = nameMultiAttachmentAnswersV4(form, [
        { id: single._id, answer: answer(['claimed.pdf']) },
      ])

      expect(result._unsafeUnwrap()[0].answer).not.toHaveProperty('filenames')
    })
  })
})
