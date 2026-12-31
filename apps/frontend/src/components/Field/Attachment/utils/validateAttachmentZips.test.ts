import JSZip from 'jszip'
import { expect, it } from 'vitest'

import { MAX_ZIP_ENTRY_COUNT } from 'formsg-shared/utils/file-validation'

import { validateAttachmentZips } from './validateAttachmentZips'

const archive = async (name: string, count: number) => {
  const zip = new JSZip()
  for (let i = 0; i < count; i++) zip.file(i + '.pdf', 'x')
  return new File([await zip.generateAsync({ type: 'arraybuffer' })], name)
}

it('counts ZIP entries across drops and releases the budget after removal', async () => {
  const first = await archive('first.zip', MAX_ZIP_ENTRY_COUNT)
  const second = await archive('next.ZIP', 1)
  expect(await validateAttachmentZips([first])).toBeUndefined()
  expect(await validateAttachmentZips([first, second])).toEqual({
    error: 'zipLimitExceeded',
  })
  expect(await validateAttachmentZips([second])).toBeUndefined()
})

it('distinguishes malformed ZIPs from unsupported entries', async () => {
  const zip = new JSZip().file('bad.exe', 'x')
  const file = new File(
    [await zip.generateAsync({ type: 'arraybuffer' })],
    'bad.zip',
  )
  expect(await validateAttachmentZips([file])).toMatchObject({
    error: 'zipFileInvalidType',
  })
  expect(
    await validateAttachmentZips([new File(['broken'], 'bad.zip')]),
  ).toEqual({ error: 'zipParsing' })
})
