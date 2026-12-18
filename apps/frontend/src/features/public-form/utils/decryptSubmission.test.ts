import { expect, it } from 'vitest'

import { BasicField, StrippedFormFieldDto } from 'formsg-shared/types'

import formsgSdk from '~utils/formSdk'

import { getKeptAttachmentFileId } from './attachmentUploads'
import { decryptPreviousAttachments } from './decryptSubmission'

it('decrypts originals by file ID in answer order, keeps their IDs and isolates failures', async () => {
  const { secretKey, publicKey } = formsgSdk.crypto.generate()
  const file = (size: number) =>
    formsgSdk.crypto.encryptFile(new Uint8Array(size), publicKey)
  const form_fields = ['multi', 'missing'].map((_id) => ({
    _id,
    fieldType: BasicField.Attachment,
    allowMultiple: true,
  })) as StrippedFormFieldDto[]
  const field = {
    fieldType: 'attachment' as const,
    question: 'Evidence',
    answer: {
      fileB: { order: 1, value: { filename: 'b.pdf', hasBeenScanned: true } },
      fileA: { order: 0, value: { filename: 'a.pdf', hasBeenScanned: true } },
    },
    provenance: { stepNumber: 0 },
  }
  const { singles, multiple, errors } = await decryptPreviousAttachments(
    {
      form_fields,
      responses: { multi: field, missing: field },
      submissionSecretKey: secretKey,
    },
    {
      'multi:fileB': await file(2),
      'multi:fileA': await file(1),
      single: await file(3),
      'missing:other': await file(4),
    },
  )
  expect(Object.keys(singles)).toEqual(['single'])
  expect(multiple.multi.map(({ name, size }) => [name, size])).toEqual([
    ['a.pdf', 1],
    ['b.pdf', 2],
  ])
  expect(
    multiple.multi.map((file) => getKeptAttachmentFileId(multiple.multi, file)),
  ).toEqual(['fileA', 'fileB'])
  expect(multiple.missing).toBeUndefined()
  expect(errors.map(({ fieldId }) => fieldId)).toEqual(['missing'])
})
