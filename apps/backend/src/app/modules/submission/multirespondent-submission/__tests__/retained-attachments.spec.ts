import expressHandler from '__tests__/unit/backend/helpers/jest-express'
import { ObjectId } from 'bson'
import { randomUUID } from 'crypto'
import { BasicField } from 'formsg-shared/types'
import { okAsync } from 'neverthrow'

import formsgSdk from 'src/app/config/formsg-sdk'
import * as AwsS3 from 'src/app/utils/aws-s3'
import { MultirespondentSubmissionDto } from 'src/types/api'

import { scanMultiAttachment } from '../../multi-attachment'
import * as SubmissionService from '../../submission.service'
import { getEncryptedAttachmentsMapFromAttachmentsMap } from '../../submission.utils'
import {
  encryptSubmission,
  scanAndRetrieveAttachments,
} from '../multirespondent-submission.middleware'
import { createRetainedAttachmentReader } from '../retained-attachments'
import * as stepToken from '../step-token'
import { FakeS3 } from '../webhook/__tests__/helpers/fake-s3'

const form = new ObjectId()
const id = new ObjectId().toHexString()
const token = stepToken.generate()
const { publicKey } = formsgSdk.crypto.generate()
const names = ['jan.pdf', 'feb.pdf']
const fieldType = BasicField.Attachment

const setup = async () => {
  new FakeS3().install()
  const { encryptedContent, submissionPublicKey, submissionSecretKey } =
    formsgSdk.cryptoV3.encrypt(
      {
        [id]: {
          fieldType,
          question: 'Documents',
          answer: { value: names.join(';'), filenames: names },
          provenance: {},
        },
      },
      publicKey,
    )
  const map = await getEncryptedAttachmentsMapFromAttachmentsMap(
    { [id + ':0']: Buffer.from(names[0]), [id + ':1']: Buffer.from(names[1]) },
    submissionPublicKey,
    4,
  )
  const attachmentMetadata = (
    await SubmissionService.uploadAttachments(String(form), map)
  )._unsafeUnwrap()
  const previous = {
    form,
    encryptedContent,
    attachmentMetadata,
    version: 4,
    stepTokenHash: stepToken.hash(token),
  }
  const read = createRetainedAttachmentReader({
    previous,
    formId: String(form),
    secretKey: submissionSecretKey,
  })
  return { previous, read, submissionSecretKey }
}

const keep = (
  manifest: unknown[],
  retained?: (index: number, name: string) => Promise<Buffer>,
) => {
  const scan = jest.fn(() => okAsync(Buffer.from('new')))
  const result = scanMultiAttachment({
    id,
    manifest: JSON.stringify(manifest),
    scan,
    retained,
  })
  return { result, scan }
}

afterEach(() => jest.restoreAllMocks())

it('reads kept files without scanning them, only on a later step', async () => {
  const { read } = await setup()
  const manifest = names.map((name, retainedIndex) => ({ name, retainedIndex }))

  expect((await keep(manifest).result).isErr()).toBe(true)
  const { result, scan } = keep(manifest, (index, name) =>
    read(id, index, name),
  )

  expect((await result)._unsafeUnwrap()).toEqual(
    names.map((name) => ({ filename: name, content: Buffer.from(name) })),
  )
  expect(scan).not.toHaveBeenCalled()
})

it.each([
  [
    'the same index twice',
    [0, 0].map((i) => ({ name: names[i], retainedIndex: i })),
  ],
  ['an index past the earlier answer', [{ name: names[0], retainedIndex: 5 }]],
  ['a name that is not at that index', [{ name: names[1], retainedIndex: 0 }]],
  [
    'a key and an index together',
    [{ name: names[0], retainedIndex: 0, key: randomUUID() }],
  ],
  ['a negative index', [{ name: names[0], retainedIndex: -1 }]],
])('rejects %s', async (_case, manifest) => {
  const { read } = await setup()

  const { result } = keep(manifest, (index, name) => read(id, index, name))

  expect((await result).isErr()).toBe(true)
})

it('binds kept files to the previous form, field and key', async () => {
  const { read, previous, submissionSecretKey } = await setup()

  await expect(
    read(new ObjectId().toHexString(), 0, names[0]),
  ).rejects.toThrow()
  await expect(
    createRetainedAttachmentReader({
      previous,
      formId: 'other',
      secretKey: submissionSecretKey,
    })(id, 0, names[0]),
  ).rejects.toThrow()
  await expect(
    createRetainedAttachmentReader({
      previous,
      formId: String(form),
      secretKey: formsgSdk.crypto.generate().secretKey,
    })(id, 0, names[0]),
  ).rejects.toThrow()
})

it('rejects the answer when a kept file cannot be downloaded', async () => {
  const { read } = await setup()
  jest
    .spyOn(AwsS3, 'getS3Object')
    .mockRejectedValue(Object.assign(new Error('gone'), { name: 'NoSuchKey' }))

  const { result } = keep(
    [{ name: names[0], retainedIndex: 0 }],
    (index, name) => read(id, index, name),
  )

  expect((await result).isErr()).toBe(true)
})

it('rejects an expired token, then scans only a replacement and re-encrypts both files under the next key', async () => {
  const { previous, submissionSecretKey } = await setup()
  const scan = jest
    .spyOn(
      SubmissionService,
      'triggerGuardDutyScanThenDownloadCleanFileChainV4',
    )
    .mockImplementation((file) =>
      okAsync({
        ...file,
        answer: { ...file.answer, content: Buffer.from('replacement') },
      }),
    )
  const value = JSON.stringify([
    { name: names[1], retainedIndex: 1 },
    { name: names[0], key: randomUUID() },
  ])
  const req = {
    get: jest.fn(),
    headers: {},
    params: { formId: String(form) },
    body: {
      responses: {
        [id]: {
          fieldType,
          answer: {
            value,
            filename: id,
            content: Buffer.alloc(0),
          },
          provenance: {},
        },
      },
      submissionSecretKey,
      stepToken: 'expired',
      version: 4,
    },
    formsg: {
      formDef: {
        _id: form,
        publicKey,
        form_fields: [{ _id: id, fieldType, allowMultiple: true }],
        webhook: { url: 'https://example.gov.sg' },
      },
      mrfSubmission: previous,
      encryptedPayload: undefined as MultirespondentSubmissionDto | undefined,
    },
  }
  const res = expressHandler.mockResponse()
  const next = jest.fn()
  await scanAndRetrieveAttachments(req as never, res, next)
  expect(res.status).toHaveBeenCalledWith(403)
  expect(scan).not.toHaveBeenCalled()
  req.body.stepToken = token
  await scanAndRetrieveAttachments(req as never, res, next)
  expect(scan).toHaveBeenCalledTimes(1)
  expect(next).toHaveBeenCalledTimes(1)
  await encryptSubmission(req as never, res, next)
  expect(next).toHaveBeenCalledTimes(2)
  const payload = req.formsg.encryptedPayload
  if (!payload?.attachments) throw new Error('Missing encrypted files')
  expect(payload.submissionSecretKey).not.toBe(submissionSecretKey)
  expect(Object.keys(payload.attachments).sort()).toEqual([
    id + ':0',
    id + ':1',
  ])
  const attachmentMetadata = (
    await SubmissionService.uploadAttachments(String(form), payload.attachments)
  )._unsafeUnwrap()
  const read = createRetainedAttachmentReader({
    previous: {
      ...previous,
      encryptedContent: payload.encryptedContent,
      attachmentMetadata,
    },
    formId: String(form),
    secretKey: payload.submissionSecretKey,
  })
  await expect(read(id, 0, names[1])).resolves.toEqual(Buffer.from(names[1]))
  await expect(read(id, 1, names[0])).resolves.toEqual(
    Buffer.from('replacement'),
  )
})
