import { generateDefaultField } from '__tests__/unit/backend/helpers/generate-form-data'
import { ObjectId } from 'bson'
import { randomUUID } from 'crypto'
import { MAX_ATTACHMENTS_PER_FIELD } from 'formsg-shared/constants'
import { BasicField } from 'formsg-shared/types'
import { isAttachmentFileIdValid } from 'formsg-shared/utils/attachment'
import {
  createZipBudget,
  MAX_ZIP_NESTING_DEPTH,
  MAX_ZIP_UNZIPPED_BYTES,
  ZipBudget,
} from 'formsg-shared/utils/file-validation'
import JSZip from 'jszip'
import { okAsync } from 'neverthrow'

import { attachmentHash } from 'src/app/modules/submission/attachment-content'
import {
  ATTACHMENT_SCANS_AT_ONCE,
  getAttachmentFieldIds,
  getMultiAttachmentQuestionNumbers,
  nameMultiAttachmentAnswersV4,
  scanAttachments,
  scanMultiAttachment,
  toEmailAttachments,
} from 'src/app/modules/submission/attachments'
import { InvalidMultiAttachmentError } from 'src/app/modules/submission/submission.errors'
import { IPopulatedForm } from 'src/types'
import { ParsedClearAttachmentAnswerV4 } from 'src/types/api'

const fileId = () => new ObjectId().toHexString()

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

describe('attachments', () => {
  describe('getAttachmentFieldIds', () => {
    it('lists every attachment field, single or multi', () => {
      expect(getAttachmentFieldIds(form)).toEqual(
        new Set([String(multi._id), String(single._id)]),
      )
    })
  })

  describe('scanAttachments', () => {
    it('never has more than the batch size of scans in flight', async () => {
      let inFlight = 0
      let peak = 0
      const scan = jest.fn((item: number) => {
        inFlight += 1
        peak = Math.max(peak, inFlight)
        return okAsync(item).map(async (value) => {
          await new Promise((resolve) => setTimeout(resolve, 1))
          inFlight -= 1
          return value
        })
      })
      const items = Array.from(
        { length: 3 * ATTACHMENT_SCANS_AT_ONCE },
        (_, i) => i,
      )

      const result = await scanAttachments(items, scan)

      expect(result._unsafeUnwrap()).toEqual(items)
      expect(scan).toHaveBeenCalledTimes(items.length)
      expect(peak).toBeLessThanOrEqual(ATTACHMENT_SCANS_AT_ONCE)
      expect(peak).toBeGreaterThan(1)
    })
  })

  describe('scanMultiAttachment', () => {
    const scanFiles = (
      contents: Record<string, string | Buffer>,
      zipBudget: ZipBudget = createZipBudget(),
    ) => {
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
        zipBudget,
      })
      return { result, scan }
    }

    it('keeps each scanned file in order', async () => {
      const { result } = scanFiles({ 'b.jpg': 'b', 'a.pdf': 'a' })

      const files = (await result)._unsafeUnwrap()
      expect(files).toEqual([
        {
          id: expect.any(String),
          filename: 'b.jpg',
          content: Buffer.from('b'),
        },
        {
          id: expect.any(String),
          filename: 'a.pdf',
          content: Buffer.from('a'),
        },
      ])
      expect(files.every(({ id }) => isAttachmentFileIdValid(id))).toBe(true)
      expect(files[0].id).not.toBe(files[1].id)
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

    it('shares one unzipped size limit across questions given the same budget', async () => {
      const halfBomb = await zipFiles(
        {
          'zeros.zip': await zipFiles({
            'z.dat': Buffer.alloc(MAX_ZIP_UNZIPPED_BYTES * 0.6),
          }),
        },
        'DEFLATE',
      )
      const zipBudget = createZipBudget()

      expect(
        (await scanFiles({ 'a.zip': halfBomb }, zipBudget).result).isOk(),
      ).toBe(true)
      expect(
        (
          await scanFiles({ 'b.zip': halfBomb }, zipBudget).result
        )._unsafeUnwrapErr(),
      ).toBeInstanceOf(InvalidMultiAttachmentError)
    })

    it('accepts a file name with a backslash, which is not a folder', async () => {
      const { result } = scanFiles({ 'Invoice 1\\2.pdf': 'a' })
      expect((await result)._unsafeUnwrap()[0].filename).toBe(
        'Invoice 1\\2.pdf',
      )
    })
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
            { id: fileId(), filename: 'a.pdf', content: Buffer.from('a') },
            { id: fileId(), filename: 'b.pdf', content: Buffer.from('b') },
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
    const answer: ParsedClearAttachmentAnswerV4 = {
      value: 'manifest',
      filename: 'manifest',
      content: Buffer.from(''),
      hasBeenScanned: true,
    }
    const files = [
      { id: fileId(), filename: 'a.pdf', content: Buffer.from('a') },
    ]

    it('uses the scanned filenames even with only one file', () => {
      const result = nameMultiAttachmentAnswersV4(form, [
        {
          id: multi._id,
          answer: { ...answer, content: files },
        },
      ])

      const named = result._unsafeUnwrap()[0].answer
      expect(named).toMatchObject({
        [files[0].id]: {
          order: 0,
          value: {
            filename: 'a.pdf',
            hasBeenScanned: true,
            md5Hash: attachmentHash(Buffer.from('a')),
          },
        },
        filename: 'a.pdf',
      })
      expect(named).not.toHaveProperty('hasBeenScanned')
    })

    it('rejects a multi-file answer whose files were not scanned', () => {
      const result = nameMultiAttachmentAnswersV4(form, [
        { id: multi._id, answer },
      ])

      expect(result._unsafeUnwrapErr()).toBeInstanceOf(
        InvalidMultiAttachmentError,
      )
    })
  })
})
