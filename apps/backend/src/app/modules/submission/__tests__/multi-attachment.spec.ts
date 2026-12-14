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

import {
  getMultiAttachmentQuestionNumbers,
  nameMultiAttachmentAnswersV4,
  nameMultiAttachmentResponses,
  readMultiAttachmentResponses,
  scanMultiAttachment,
  toEmailAttachments,
} from 'src/app/modules/submission/multi-attachment'
import { InvalidMultiAttachmentError } from 'src/app/modules/submission/submission.errors'
import { IPopulatedForm } from 'src/types'
import {
  MultiAttachmentFiles,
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
      const files: MultiAttachmentFiles = new Map()
      const result = scanMultiAttachment({
        id: 'field',
        manifest: JSON.stringify(manifest),
        files,
        scan,
      })
      return { result, scan, files }
    }

    it('keeps each scanned file in order and zips them uncompressed', async () => {
      const { result, files } = scanFiles({ 'b.jpg': 'b', 'a.pdf': 'a' })

      const zip = await JSZip.loadAsync((await result)._unsafeUnwrap())

      expect(files.get('field')).toEqual([
        { filename: 'b.jpg', content: Buffer.from('b') },
        { filename: 'a.pdf', content: Buffer.from('a') },
      ])
      expect(Object.keys(zip.files)).toEqual(['b.jpg', 'a.pdf'])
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
      const { result, files } = scanFiles(contents)

      expect((await result)._unsafeUnwrapErr()).toBeInstanceOf(
        InvalidMultiAttachmentError,
      )
      expect(files.size).toBe(0)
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
      const { files, result } = scanFiles({ 'Invoice 1\\2.pdf': 'a' })
      await result

      expect(files.get('field')?.[0].filename).toBe('Invoice 1\\2.pdf')
    })
  })

  describe('readMultiAttachmentResponses', () => {
    const attachment = (_id: string, answerArray?: string[]) =>
      generateNewAttachmentResponse({
        _id,
        answer: 'attachments.zip',
        filename: 'attachments.zip',
        ...(answerArray && { answerArray }),
      }) as unknown as ParsedClearFormFieldResponse
    const files: MultiAttachmentFiles = new Map([
      [
        String(multi._id),
        [
          { filename: 'a.pdf', content: Buffer.from('a') },
          { filename: 'b.jpg', content: Buffer.from('b') },
        ],
      ],
    ])

    it('lists the scanned files of a multi-file answer', () => {
      const result = readMultiAttachmentResponses(
        form,
        [attachment(multi._id, ['claimed.pdf'])],
        files,
      )

      expect(result._unsafeUnwrap()[0]).toMatchObject({
        answer: 'attachments.zip',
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

  describe('nameMultiAttachmentResponses', () => {
    it('names the zip by its question number among the responses', () => {
      const responses = [
        { _id: section._id, fieldType: BasicField.Section, answer: '' },
        { _id: text._id, fieldType: BasicField.ShortText, answer: 'hi' },
        generateNewAttachmentResponse({
          _id: multi._id,
          answer: 'from the browser.zip',
          answerArray: ['a.pdf'],
        } as never),
        generateNewAttachmentResponse({ _id: single._id, answer: 'c.pdf' }),
      ] as unknown as ParsedClearFormFieldResponse[]

      const result = nameMultiAttachmentResponses(form, responses)

      expect(result[2]).toMatchObject({
        answer: 'Question 2 - test attachment field title.zip',
        filename: 'Question 2 - test attachment field title.zip',
        answerArray: ['a.pdf'],
      })
      expect(result[3]).toMatchObject({ answer: 'c.pdf' })
    })
  })

  describe('toEmailAttachments', () => {
    it('attaches each file named by its question number, else the zip', () => {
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
          attachment: zip,
          files: [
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
      expect(
        toEmailAttachments({ attachment: zip, questionNumber: 2 }),
      ).toEqual([zip])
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
    const files: MultiAttachmentFiles = new Map([
      [String(multi._id), [{ filename: 'a.pdf', content: Buffer.from('a') }]],
    ])

    it("names the zip by its field's question number and lists its files", () => {
      const result = nameMultiAttachmentAnswersV4(
        form,
        [{ id: multi._id, answer: answer(['claimed.pdf']) }],
        files,
      )

      expect(result._unsafeUnwrap()[0].answer).toMatchObject({
        value: 'Question 2 - test attachment field title.zip',
        filename: 'Question 2 - test attachment field title.zip',
        filenames: ['a.pdf'],
      })
    })

    it('rejects a multi-file answer whose files were not scanned', () => {
      const result = nameMultiAttachmentAnswersV4(
        form,
        [{ id: multi._id, answer: answer() }],
        new Map(),
      )

      expect(result._unsafeUnwrapErr()).toBeInstanceOf(
        InvalidMultiAttachmentError,
      )
    })

    it('drops filenames the client sent on a single-file attachment', () => {
      const result = nameMultiAttachmentAnswersV4(
        form,
        [{ id: single._id, answer: answer(['claimed.pdf']) }],
        files,
      )

      expect(result._unsafeUnwrap()[0].answer).not.toHaveProperty('filenames')
    })
  })
})
