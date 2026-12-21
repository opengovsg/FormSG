import expressHandler from '__tests__/unit/backend/helpers/jest-express'
import { ObjectId } from 'bson'
import { randomUUID } from 'crypto'
import { BasicField } from 'formsg-shared/types'
import { ATTACHMENT_FILE_ID_REGEX } from 'formsg-shared/utils/attachment'
import { okAsync, ResultAsync } from 'neverthrow'

import formsgSdk from 'src/app/config/formsg-sdk'
import * as AwsS3 from 'src/app/utils/aws-s3'
import { MultirespondentSubmissionDto } from 'src/types/api'

import { attachmentHash } from '../../attachment-content'
import {
  KeptFileError,
  nameMultiAttachmentAnswersV4,
  scanMultiAttachment,
} from '../../attachments'
import {
  AttachmentIdCollisionError,
  DownloadCleanFileFailedError,
  InvalidMultiAttachmentError,
} from '../../submission.errors'
import * as SubmissionService from '../../submission.service'
import {
  getEncryptedAttachmentsMapFromAttachmentsMap,
  mapRouteError,
} from '../../submission.utils'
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
const fileIds = names.map(() => String(new ObjectId()))
const storedFiles = Object.fromEntries(
  names.map((filename, order) => [
    fileIds[order],
    {
      order,
      value: {
        filename,
        hasBeenScanned: true,
        md5Hash: attachmentHash(Buffer.from(filename)),
      },
    },
  ]),
)
const fieldType = BasicField.Attachment

const setup = async () => {
  new FakeS3().install()
  const { encryptedContent, submissionPublicKey, submissionSecretKey } =
    formsgSdk.cryptoV3.encrypt(
      {
        [id]: {
          fieldType,
          question: 'Documents',
          answer: storedFiles,
          provenance: {},
        },
      },
      publicKey,
    )
  const map = await getEncryptedAttachmentsMapFromAttachmentsMap(
    Object.fromEntries(
      names.map((name, i) => [`${id}:${fileIds[i]}`, Buffer.from(name)]),
    ),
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
  retained?: (
    fileId: string,
    name: string,
  ) => ResultAsync<Buffer, KeptFileError>,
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
  const manifest = names.map((name, i) => ({ id: fileIds[i], name }))

  expect((await keep(manifest).result).isErr()).toBe(true)
  const { result, scan } = keep(manifest, (fileId, name) =>
    read(id, fileId, name),
  )

  const files = (await result)._unsafeUnwrap()
  expect(files).toEqual(
    names.map((name, i) => ({
      id: fileIds[i],
      filename: name,
      content: Buffer.from(name),
    })),
  )
  expect(scan).not.toHaveBeenCalled()
  const named = nameMultiAttachmentAnswersV4(
    { form_fields: [{ _id: id, fieldType, allowMultiple: true }] },
    [
      {
        id,
        answer: {
          value: '',
          hasBeenScanned: false,
          filename: '',
          content: files,
        },
      },
    ],
  )
  expect(named._unsafeUnwrap()[0].answer).toMatchObject(storedFiles)
})

it.each([
  [
    'the same file twice',
    [0, 0].map((i) => ({ id: fileIds[i], name: names[i] })),
  ],
  [
    'a file the earlier answer does not have',
    [{ id: String(new ObjectId()), name: names[0] }],
  ],
  ['a name that is not that file', [{ id: fileIds[0], name: names[1] }]],
  [
    'a position instead of a file ID',
    [{ id: fileIds[0], name: names[0], retainedIndex: 0 }],
  ],
])('rejects %s', async (_case, manifest) => {
  const { read } = await setup()

  const { result } = keep(manifest, (fileId, name) => read(id, fileId, name))

  expect((await result).isErr()).toBe(true)
})

it('reserves later retained IDs before assigning new IDs and retries without rescanning', async () => {
  jest
    .spyOn(ObjectId.prototype, 'toHexString')
    .mockReturnValueOnce(fileIds[0])
    .mockReturnValueOnce(fileIds[0])
    .mockReturnValueOnce(fileIds[0])
    .mockReturnValueOnce(fileIds[1])
  const { result, scan } = keep(
    [
      { key: randomUUID(), name: names[1] },
      { id: fileIds[0], name: names[0] },
    ],
    () => okAsync(Buffer.from('kept')),
  )

  expect((await result)._unsafeUnwrap()).toEqual([
    { id: fileIds[1], filename: names[1], content: Buffer.from('new') },
    { id: fileIds[0], filename: names[0], content: Buffer.from('kept') },
  ])
  expect(scan).toHaveBeenCalledTimes(1)
})

it('retries only the second new file when generated IDs collide', async () => {
  jest
    .spyOn(ObjectId.prototype, 'toHexString')
    .mockReturnValueOnce(fileIds[0])
    .mockReturnValueOnce(fileIds[0])
    .mockReturnValueOnce(fileIds[1])
  const { result } = keep(names.map((name) => ({ name, key: randomUUID() })))

  expect((await result)._unsafeUnwrap().map((file) => file.id)).toEqual(fileIds)
})

it('returns a server error after the initial ID and three retries collide', async () => {
  const generate = jest
    .spyOn(ObjectId.prototype, 'toHexString')
    .mockReturnValue(fileIds[0])
  const { result } = keep(
    [
      { id: fileIds[0], name: names[0] },
      { key: randomUUID(), name: names[1] },
    ],
    () => okAsync(Buffer.from('kept')),
  )

  const error = (await result)._unsafeUnwrapErr()
  expect(generate).toHaveBeenCalledTimes(4)
  expect(error).toBeInstanceOf(AttachmentIdCollisionError)
  expect(mapRouteError(error).statusCode).toBe(500)
})

it('binds kept files to the previous form, field and key', async () => {
  const { read, previous, submissionSecretKey } = await setup()

  const results = await Promise.all([
    read(new ObjectId().toHexString(), fileIds[0], names[0]),
    createRetainedAttachmentReader({
      previous,
      formId: 'other',
      secretKey: submissionSecretKey,
    })(id, fileIds[0], names[0]),
    createRetainedAttachmentReader({
      previous,
      formId: String(form),
      secretKey: formsgSdk.crypto.generate().secretKey,
    })(id, fileIds[0], names[0]),
  ])
  for (const result of results) {
    expect(result._unsafeUnwrapErr()).toBeInstanceOf(
      InvalidMultiAttachmentError,
    )
  }
})

it('fails with a server error when a kept file cannot be downloaded', async () => {
  const { read } = await setup()
  jest
    .spyOn(AwsS3, 'getS3Object')
    .mockRejectedValue(Object.assign(new Error('gone'), { name: 'NoSuchKey' }))

  const { result } = keep(
    [{ id: fileIds[0], name: names[0] }],
    (fileId, name) => read(id, fileId, name),
  )

  expect((await result)._unsafeUnwrapErr()).toBeInstanceOf(
    DownloadCleanFileFailedError,
  )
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
    { id: fileIds[1], name: names[1] },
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
  const attachmentMetadata = (
    await SubmissionService.uploadAttachments(String(form), payload.attachments)
  )._unsafeUnwrap()
  const [keptKey, newKey] = [...attachmentMetadata.keys()]
  expect(keptKey).toBe(`${id}:${fileIds[1]}`)
  const newId = newKey.slice(`${id}:`.length)
  expect(newId).toMatch(ATTACHMENT_FILE_ID_REGEX)
  const read = createRetainedAttachmentReader({
    previous: {
      ...previous,
      encryptedContent: payload.encryptedContent,
      attachmentMetadata,
    },
    formId: String(form),
    secretKey: payload.submissionSecretKey,
  })
  expect((await read(id, fileIds[1], names[1]))._unsafeUnwrap()).toEqual(
    Buffer.from(names[1]),
  )
  expect((await read(id, newId, names[0]))._unsafeUnwrap()).toEqual(
    Buffer.from('replacement'),
  )
})
